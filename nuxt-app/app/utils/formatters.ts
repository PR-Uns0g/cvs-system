const currencyFormatters = new Map<number, Intl.NumberFormat>();
const percentageFormatters = new Map<number, Intl.NumberFormat>();
const dateFormatter = new Intl.DateTimeFormat("pt-BR", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  timeZone: "UTC",
});

export const formatCurrency = (amount: number, maximumFractionDigits = 2): string => {
  let formatter = currencyFormatters.get(maximumFractionDigits);
  if (!formatter) {
    formatter = new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
      minimumFractionDigits: maximumFractionDigits,
      maximumFractionDigits,
    });
    currencyFormatters.set(maximumFractionDigits, formatter);
  }
  return formatter.format(amount);
};

export const formatDate = (date: string): string => {
  const parsed = new Date(date);
  return Number.isNaN(parsed.getTime()) ? "—" : dateFormatter.format(parsed);
};

export const formatPercentage = (value: number, fractionDigits = 2): string => {
  let formatter = percentageFormatters.get(fractionDigits);
  if (!formatter) {
    formatter = new Intl.NumberFormat("pt-BR", {
      minimumFractionDigits: fractionDigits,
      maximumFractionDigits: fractionDigits,
    });
    percentageFormatters.set(fractionDigits, formatter);
  }
  return `${formatter.format(value)}%`;
};

export const digitsOnly = (value: string) => value.replace(/\D/g, "");

export const formatCnpjInput = (value: string): string => {
  const digits = digitsOnly(value).slice(0, 14);

  if (digits.length <= 2) {
    return digits;
  }
  if (digits.length <= 5) {
    return `${digits.slice(0, 2)}.${digits.slice(2)}`;
  }
  if (digits.length <= 8) {
    return `${digits.slice(0, 2)}.${digits.slice(2, 5)}.${digits.slice(5)}`;
  }
  if (digits.length <= 12) {
    return `${digits.slice(0, 2)}.${digits.slice(2, 5)}.${digits.slice(5, 8)}/${digits.slice(8)}`;
  }
  return `${digits.slice(0, 2)}.${digits.slice(2, 5)}.${digits.slice(5, 8)}/${digits.slice(8, 12)}-${digits.slice(12)}`;
};

export const formatCellphoneInput = (value: string): string => {
  const digits = digitsOnly(value).slice(0, 11);

  if (!digits.length) {
    return "";
  }
  if (digits.length <= 2) {
    return `(${digits}`;
  }
  if (digits.length <= 6) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  }
  if (digits.length <= 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  }
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
};
