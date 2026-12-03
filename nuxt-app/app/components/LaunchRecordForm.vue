<script setup lang="ts">
import type { LaunchEntry } from "~/types/domain";
import { maskBrazilianCurrency } from "~/utils/masks";

const props = defineProps<{
  visible: boolean;
  entries: LaunchEntry[];
}>();

const todayDate = () => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const emit = defineEmits<{
  submitted: [];
}>();

const activeInputMode = ref<"invoice" | "manual">("invoice");
const selectedFile = shallowRef<File | null>(null);
const manualForm = reactive({
  amount: "",
  occuredAt: todayDate(),
  source: "",
  description: "",
  direction: "GAIN" as "GAIN" | "LOSS",
});
const directionOptions: { label: string; value: "GAIN" | "LOSS" }[] = [
  { label: "Ganho", value: "GAIN" },
  { label: "Perda", value: "LOSS" },
];
const directionLabel = (value: unknown) =>
  directionOptions.find((option) => option.value === value)?.label ?? "";
const directionTone = (value: unknown) => (value === "LOSS" ? "loss" : "gain");
const invoiceFileInput = ref<HTMLInputElement | null>(null);
const submitting = ref(false);
const submissionError = ref("");
const submissionMessage = ref("");
const sourceInputFocused = ref(false);
const activeSourceSuggestionIndex = ref(-1);
const fileName = computed(() => selectedFile.value?.name || "Selecione o XML da nota");
const sourceSuggestions = computed(() => {
  const query = manualForm.source.trim().toLocaleLowerCase("pt-BR");
  if (!query) return [];

  const sources = new Map<string, string>();
  for (const entry of props.entries) {
    if (entry.type !== "MANUAL" || !entry.source.trim()) continue;
    const source = entry.source.trim();
    const key = source.toLocaleLowerCase("pt-BR");
    if (key.includes(query) && !sources.has(key)) {
      sources.set(key, source);
    }
    if (sources.size === 5) break;
  }
  return [...sources.values()];
});
const showSourceSuggestions = computed(
  () => sourceInputFocused.value && sourceSuggestions.value.length > 0,
);

const resetManualForm = () => {
  manualForm.amount = "";
  manualForm.occuredAt = todayDate();
  manualForm.source = "";
  manualForm.description = "";
  manualForm.direction = "GAIN";
  activeSourceSuggestionIndex.value = -1;
};

const resetInvoiceFile = () => {
  selectedFile.value = null;
  if (invoiceFileInput.value) {
    invoiceFileInput.value.value = "";
  }
};

const setActiveInputMode = (mode: "invoice" | "manual") => {
  activeInputMode.value = mode;
  submissionError.value = "";
  submissionMessage.value = "";
};

const handleCreateFileChange = (event: Event) => {
  selectedFile.value = (event.target as HTMLInputElement).files?.[0] || null;
};

const submitRecord = async (
  body: Record<string, string | number> | Blob,
  mode: "invoice" | "manual",
) => {
  submitting.value = true;
  submissionError.value = "";
  submissionMessage.value = "";

  try {
    await $fetch("/api/records", {
      method: "POST",
      body,
    });
    submissionMessage.value = "Lançamento criado com sucesso.";
    if (mode === "manual") {
      resetManualForm();
    }
    emit("submitted");
  } catch {
    submissionError.value =
      mode === "invoice"
        ? "Não foi possível enviar o XML ou criar o lançamento. Verifique o arquivo e tente novamente."
        : "Não foi possível criar o lançamento. Verifique os dados e tente novamente.";
  } finally {
    if (mode === "invoice") {
      resetInvoiceFile();
    }
    submitting.value = false;
  }
};

const parseManualAmount = (value: string): number | null => {
  const trimmed = value.trim();
  const hasComma = trimmed.includes(",");
  const normalized = hasComma
    ? trimmed.replace(/\./g, "").replace(",", ".")
    : trimmed.replace(/\./g, "");
  const isValid = hasComma
    ? /^(?:\d+|\d{1,3}(?:\.\d{3})+),\d{1,2}$/.test(trimmed)
    : /^(?:\d+|\d{1,3}(?:\.\d{3})+)$/.test(trimmed);
  if (!isValid) return null;

  const amount = Number(normalized);
  return Number.isFinite(amount) ? amount : null;
};

const handleManualAmountInput = (event: Event) => {
  const inputEvent = event as InputEvent;
  const input = inputEvent.target as HTMLInputElement;
  const result = maskBrazilianCurrency(input.value, {
    caretPosition: input.selectionStart ?? input.value.length,
    previousValue: manualForm.amount,
    inputType: inputEvent.inputType,
    inputData: inputEvent.data,
  });

  manualForm.amount = result.value;
  input.value = result.value;
  nextTick(() => input.setSelectionRange(result.caretPosition, result.caretPosition));
};

const selectSourceSuggestion = (source: string) => {
  manualForm.source = source;
  sourceInputFocused.value = false;
  activeSourceSuggestionIndex.value = -1;
};

const handleSourceEnter = (event: KeyboardEvent) => {
  if (!showSourceSuggestions.value || activeSourceSuggestionIndex.value < 0) return;
  const source = sourceSuggestions.value[activeSourceSuggestionIndex.value];
  if (!source) return;

  event.preventDefault();
  selectSourceSuggestion(source);
};

const moveSourceSuggestion = (direction: -1 | 1) => {
  if (!showSourceSuggestions.value) return;
  const lastIndex = sourceSuggestions.value.length - 1;
  activeSourceSuggestionIndex.value = Math.max(
    0,
    Math.min(lastIndex, activeSourceSuggestionIndex.value + direction),
  );
};

const submitManualRecord = () => {
  const amount = parseManualAmount(manualForm.amount);
  if (amount === null || amount < 0.01 || amount > 99_999_999.99) {
    submissionMessage.value = "";
    submissionError.value = "Informe um valor válido entre R$ 0,01 e R$ 99.999.999,99.";
    return;
  }

  return submitRecord(
    {
      type: "MANUAL",
      amount,
      occuredAt: manualForm.occuredAt,
      direction: manualForm.direction,
      source: manualForm.source,
      description: manualForm.description,
    },
    "manual",
  );
};

const submitInvoiceRecord = async () => {
  if (!selectedFile.value) {
    submissionError.value = "Selecione um arquivo XML antes de enviar.";
    return;
  }

  if (selectedFile.value.size > 5_000_000) {
    submissionError.value = "O arquivo XML deve ter no máximo 5 MB.";
    return;
  }

  await submitRecord(
    new Blob([selectedFile.value], { type: "application/xml" }),
    "invoice",
  );
};

const submitActiveRecord = () =>
  activeInputMode.value === "invoice" ? submitInvoiceRecord() : submitManualRecord();
</script>

<template>
  <div>
    <Transition name="expand-fade">
      <form v-if="props.visible" class="panel-card launch-form-card" @submit.prevent="submitActiveRecord">
        <div class="record-mode-tabs" role="group" aria-label="Modo de cadastro">
          <button type="button" class="record-mode-tabs__tab"
            :class="{ 'record-mode-tabs__tab--active': activeInputMode === 'invoice' }"
            :aria-pressed="activeInputMode === 'invoice'" @click="setActiveInputMode('invoice')">
            <i class="pi pi-upload" />
            <span>Enviar XML</span>
          </button>
          <button type="button" class="record-mode-tabs__tab"
            :class="{ 'record-mode-tabs__tab--active': activeInputMode === 'manual' }"
            :aria-pressed="activeInputMode === 'manual'" @click="setActiveInputMode('manual')">
            <i class="pi pi-pencil" />
            <span>Registro manual</span>
          </button>
        </div>

        <div class="section-header">
          <div>
            <p class="section-header__eyebrow">Novo lançamento</p>
            <h2>{{ activeInputMode === "invoice" ? "Escanear nota fiscal" : "Cadastro manual" }}</h2>
          </div>
        </div>

        <div v-if="activeInputMode === 'invoice'" class="record-mode-panel">
          <p class="launch-form-hint">
            Envie o XML da sua nota fiscal para criar um novo registro de lançamento no sistema</p>
          <div class="launch-form-layout">
            <label class="upload-dropzone upload-dropzone--input"
              :class="{ 'upload-dropzone--selected': selectedFile }">
              <input ref="invoiceFileInput" type="file" accept=".xml,application/xml,text/xml" required hidden
                @change="handleCreateFileChange" />
              <i :class="selectedFile ? 'pi pi-check-circle' : 'pi pi-file-arrow-up'" aria-hidden="true" />
              <strong>{{ fileName }}</strong>
              <p>Clique para selecionar o XML da nota.</p>
            </label>
          </div>
        </div>

        <div v-else class="record-mode-panel">
          <p class="launch-form-hint">
            Informe os dados do registro manual. Não há contratante associado nesse tipo de transação.
          </p>
          <div class="manual-form-grid">
            <label class="mock-field">
              <span>Data da transação*</span>
              <input v-model="manualForm.occuredAt" class="mock-input" type="date" required />
            </label>

            <label class="mock-field">
              <span>Tipo*</span>
              <Select v-model="manualForm.direction" :options="directionOptions" option-label="label"
                option-value="value" class="app-select manual-type-select" panel-class="app-select-panel" required>
                <template #value="{ value }">
                  <span class="manual-type-select__choice"
                    :class="`manual-type-select__choice--${directionTone(value)}`">
                    <span class="manual-type-select__indicator" aria-hidden="true">
                      <i class="pi"
                        :class="directionTone(value) === 'gain'
                          ? 'pi-plus manual-type-select__icon--gain'
                          : 'pi-minus manual-type-select__icon--loss'"></i>
                    </span>
                    {{ directionLabel(value) }}
                  </span>
                </template>
                <template #option="{ option }">
                  <span class="manual-type-select__choice"
                    :class="`manual-type-select__choice--${directionTone(option.value)}`">
                    <span class="manual-type-select__indicator" aria-hidden="true">
                      <i class="pi"
                        :class="directionTone(option.value) === 'gain'
                          ? 'pi-plus manual-type-select__icon--gain'
                          : 'pi-minus manual-type-select__icon--loss'"></i>
                    </span>
                    {{ option.label }}
                  </span>
                </template>
              </Select>
            </label>

            <label class="mock-field">
              <span>Valor*</span>
              <div class="currency-input" :class="{ 'currency-input--loss': manualForm.direction === 'LOSS' }">
                <span v-if="manualForm.direction === 'LOSS'" class="currency-input__minus" aria-hidden="true">
                  <i class="pi pi-minus"></i>
                </span>
                <span class="currency-input__prefix" aria-hidden="true">R$</span>
                <input :value="manualForm.amount" class="mock-input currency-input__control" type="text"
                  inputmode="decimal" autocomplete="off" required @input="handleManualAmountInput" />
              </div>
            </label>

            <div class="mock-field">
              <label class="manual-field-label" for="manual-source">Origem*</label>
              <div class="source-autocomplete">
                <input id="manual-source" v-model.trim="manualForm.source" class="mock-input" type="text" required
                  placeholder="Ex: dívida com fulano, pagamento de ciclano..." role="combobox" aria-autocomplete="list"
                  aria-controls="manual-source-suggestions" :aria-expanded="showSourceSuggestions"
                  :aria-activedescendant="activeSourceSuggestionIndex >= 0
                    ? `manual-source-suggestion-${activeSourceSuggestionIndex}`
                    : undefined" @focus="sourceInputFocused = true" @blur="sourceInputFocused = false"
                  @input="sourceInputFocused = true; activeSourceSuggestionIndex = -1"
                  @keydown.down.prevent="moveSourceSuggestion(1)" @keydown.up.prevent="moveSourceSuggestion(-1)"
                  @keydown.esc.prevent="sourceInputFocused = false; activeSourceSuggestionIndex = -1"
                  @keydown.enter="handleSourceEnter" />
                <div v-if="showSourceSuggestions" id="manual-source-suggestions" class="source-autocomplete__list"
                  role="listbox">
                  <button v-for="(source, index) in sourceSuggestions" :id="`manual-source-suggestion-${index}`"
                    :key="source" type="button" class="source-autocomplete__option" role="option"
                    :aria-selected="index === activeSourceSuggestionIndex"
                    :class="{ 'source-autocomplete__option--active': index === activeSourceSuggestionIndex }"
                    @pointerdown.prevent="selectSourceSuggestion(source)"
                    @mouseenter="activeSourceSuggestionIndex = index">
                    {{ source }}
                  </button>
                </div>
              </div>
            </div>

            <label class="mock-field manual-form-grid__description">
              <span>Descrição</span>
              <textarea v-model.trim="manualForm.description" class="mock-input"
                placeholder="Ex: Estava em aberto, mas foi pago recentemente. Pagamento feito via PIX." />
            </label>
          </div>
        </div>

        <div class="form-actions">
          <button type="submit" class="page-shell__cta page-shell__cta--finance"
            :disabled="submitting || (activeInputMode === 'invoice' && !selectedFile)">
            <i class="pi pi-check" />
            <span>
              {{
                submitting
                  ? "Enviando..."
                  : activeInputMode === "invoice"
                    ? "Enviar XML"
                    : "Enviar lançamento manual"
              }}
            </span>
          </button>
        </div>
      </form>
    </Transition>

    <p v-if="submissionError || submissionMessage" class="launch-form-message"
      :class="{ 'launch-form-message--error': submissionError, 'launch-form-message--success': submissionMessage }"
      :role="submissionError ? 'alert' : 'status'">
      <i class="pi" :class="{ 'pi-exclamation-circle': submissionError, 'pi-check-circle': submissionMessage }"
        aria-hidden="true" />
      {{ submissionError || submissionMessage }}
    </p>
  </div>
</template>

<style scoped>
.upload-dropzone {
  display: grid;
  min-height: 14rem;
  place-items: center;
  text-align: center;
  gap: 0.85rem;
  border: 1.5px dashed rgba(15, 45, 82, 0.24);
  border-radius: var(--radius-card);
  background: var(--color-bg);
  padding: var(--space-8);
}

.upload-dropzone--input {
  cursor: pointer;
  transition:
    background-color 0.18s ease,
    border-color 0.18s ease;
}

.upload-dropzone--input:hover {
  border-color: var(--color-brand);
}

.upload-dropzone--selected {
  border-color: var(--color-success);
  background: rgba(16, 185, 129, 0.08);
}

.upload-dropzone i {
  font-size: 2rem;
  color: var(--color-brand);
}

.upload-dropzone--selected i {
  color: var(--color-success);
}

.upload-dropzone strong,
.upload-dropzone p {
  margin: 0;
}

.upload-dropzone p {
  max-width: 26rem;
  color: var(--color-muted);
  line-height: 1.5;
}

.launch-form-card {
  display: grid;
  gap: 1.25rem;
}

.record-mode-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  border-bottom: 1px solid var(--color-border);
}

.record-mode-tabs__tab {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  border: 0;
  border-bottom: 2px solid transparent;
  background: transparent;
  color: var(--color-muted);
  cursor: pointer;
  font: inherit;
  font-weight: 700;
  padding: 0.75rem 1rem;
}

.record-mode-tabs__tab--active {
  border-bottom-color: var(--color-brand-strong);
  color: var(--color-brand-strong);
}

.record-mode-tabs__tab:focus-visible {
  outline: 2px solid var(--color-brand-strong);
  outline-offset: -2px;
}

.record-mode-panel {
  display: grid;
  gap: 1rem;
}

.launch-form-hint {
  margin: 0;
  color: var(--color-muted);
  font-size: 0.95rem;
  line-height: 1.55;
}

.launch-form-layout {
  display: grid;
  gap: 1rem;
}

.manual-form-grid {
  display: grid;
  gap: 1rem;
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.manual-form-grid__description {
  grid-column: 1 / -1;
}

.manual-type-select {
  width: 100%;
}

.manual-type-select__choice {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  font-weight: 700;
}

.manual-type-select__choice--gain {
  color: var(--color-growth-strong);
}

.manual-type-select__choice--loss {
  color: var(--color-error);
}

.manual-type-select__icon--gain {
  color: var(--color-growth-strong);
}

.manual-type-select__icon--loss {
  color: var(--color-error);
}

.manual-type-select__indicator {
  display: grid;
  place-items: center;
  width: 1.5rem;
  height: 1.5rem;
  border-radius: 50%;
  font-weight: 800;
}

.manual-type-select__choice--gain .manual-type-select__indicator {
  background: rgba(22, 163, 74, 0.1);
}

.manual-type-select__choice--loss .manual-type-select__indicator {
  background: rgba(220, 38, 38, 0.08);
}

.currency-input {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  min-width: 0;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  background: var(--color-surface);
  padding: 0 1rem;
  transition:
    border-color 0.18s ease,
    box-shadow 0.18s ease;
}

.currency-input:focus-within {
  border-color: var(--color-brand);
  box-shadow: 0 0 0 3px rgba(15, 45, 82, 0.12);
}

.currency-input__prefix,
.currency-input__minus {
  flex: 0 0 auto;
  color: var(--color-muted);
  font-size: 0.95rem !important;
  font-weight: 700 !important;
  letter-spacing: normal !important;
  text-transform: none !important;
}

.currency-input__minus {
  color: var(--color-error);
}

.currency-input__control {
  min-width: 0;
  border: 0;
  background: transparent;
  padding: 0.85rem 0;
  text-align: right;
}

.currency-input__control:focus {
  outline: none;
}

.manual-field-label {
  color: var(--color-muted);
  font-size: var(--text-micro);
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.source-autocomplete {
  position: relative;
}

.source-autocomplete__list {
  position: absolute;
  z-index: 2;
  top: calc(100% + 0.35rem);
  right: 0;
  left: 0;
  display: grid;
  overflow: hidden;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  background: var(--color-surface);
  box-shadow: 0 8px 20px rgba(15, 23, 42, 0.12);
}

.source-autocomplete__option {
  border: 0;
  background: transparent;
  color: var(--color-text);
  cursor: pointer;
  font: inherit;
  padding: 0.75rem 1rem;
  text-align: left;
}

.source-autocomplete__option:hover,
.source-autocomplete__option--active {
  background: var(--color-bg);
  color: var(--color-brand-strong);
}

.source-autocomplete__option:focus-visible {
  outline: 2px solid var(--color-brand-strong);
  outline-offset: -2px;
}

.launch-form-message {
  display: flex;
  align-items: flex-start;
  gap: var(--space-2);
  margin: 0;
  margin-top: var(--space-4);
  font-size: 0.95rem;
  border-radius: var(--radius-sm);
  padding: var(--space-3) var(--space-4);
  color: var(--color-brand-strong);
}

.launch-form-message i {
  flex: 0 0 auto;
  margin-top: 0.15rem;
}

.launch-form-message--error {
  color: var(--color-error);
  background: rgba(220, 38, 38, 0.08);
}

.launch-form-message--success {
  background: rgba(16, 185, 129, 0.1);
}

.expand-fade-enter-active,
.expand-fade-leave-active {
  overflow: hidden;
  transition:
    max-height 0.28s ease,
    opacity 0.22s ease,
    transform 0.22s ease;
}

.expand-fade-enter-from,
.expand-fade-leave-to {
  max-height: 0;
  opacity: 0;
  transform: translateY(-8px);
}

.expand-fade-enter-to,
.expand-fade-leave-from {
  max-height: 60rem;
  opacity: 1;
  transform: translateY(0);
}

@media (max-width: 1100px) {

  .launch-form-layout,
  .manual-form-grid {
    grid-template-columns: 1fr;
  }
}
</style>
