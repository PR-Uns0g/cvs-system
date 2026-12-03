type CurrencyMaskOptions = {
  caretPosition: number;
  previousValue: string;
  inputType: string;
  inputData: string | null;
};

type CurrencyMaskResult = {
  value: string;
  caretPosition: number;
};

const isGroupedInteger = (value: string) => /^\d{1,3}(?:\.\d{3})+$/.test(value);

const countDigits = (value: string) => (value.match(/\d/g) ?? []).length;

const positionAfterDigits = (value: string, digits: number) => {
  let position = 0;
  let found = 0;

  while (position < value.length && found < digits) {
    if (/\d/.test(value[position])) found++;
    position++;
  }

  return position;
};

export const maskBrazilianCurrency = (
  value: string,
  { caretPosition, previousValue, inputType, inputData }: CurrencyMaskOptions,
): CurrencyMaskResult => {
  const caret = Math.max(0, Math.min(caretPosition, value.length));
  const commaIndex = value.lastIndexOf(",");
  let decimalIndex = commaIndex;

  if (decimalIndex < 0) {
    const insertedDecimalPoint =
      inputType.startsWith("insert") &&
      inputData === "." &&
      value[caret - 1] === ".";
    const continuingGroupedInteger =
      isGroupedInteger(previousValue) &&
      ((inputType.startsWith("insert") && /^\d+$/.test(inputData ?? "")) ||
        inputType.startsWith("delete"));

    if (insertedDecimalPoint) {
      decimalIndex = caret - 1;
    } else if (value.endsWith(".") && !continuingGroupedInteger) {
      decimalIndex = value.length - 1;
    } else if (!continuingGroupedInteger && !isGroupedInteger(value)) {
      decimalIndex = value.lastIndexOf(".");
    }
  }

  const wholeSource =
    decimalIndex < 0 ? value : value.slice(0, decimalIndex);
  const fractionSource = decimalIndex < 0 ? "" : value.slice(decimalIndex + 1);
  const wholeDigits = wholeSource.replace(/\D/g, "").slice(0, 8);
  const fractionDigits = fractionSource.replace(/\D/g, "").slice(0, 2);
  const displayWholeDigits =
    decimalIndex >= 0 && !wholeDigits ? "0" : wholeDigits;
  const formattedWhole = displayWholeDigits.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  const maskedValue =
    formattedWhole + (decimalIndex >= 0 ? `,${fractionDigits}` : "");

  const wholeCursor =
    decimalIndex >= 0 && !wholeDigits && caret > decimalIndex
      ? formattedWhole.length
      : positionAfterDigits(
          formattedWhole,
          Math.min(8, countDigits(
            value.slice(0, decimalIndex < 0 ? caret : Math.min(caret, decimalIndex)),
          )),
        );
  const fractionCursor =
    decimalIndex >= 0 && caret > decimalIndex
      ? Math.min(2, countDigits(value.slice(decimalIndex + 1, caret)))
      : 0;

  return {
    value: maskedValue,
    caretPosition:
      wholeCursor +
      (decimalIndex >= 0 && caret > decimalIndex ? 1 + fractionCursor : 0),
  };
};
