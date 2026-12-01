export type Contractor = {
  id: number | string;
  legalName: string;
  document: string;
  email: string;
  phone: string;
};

export type TaxDetail = {
  name: string;
  rate: number | null;
  amount: number;
};

export type LaunchEntry = {
  id: number | string;
  type: "MANUAL" | "INVOICE";
  date: string;
  direction: "GAIN" | "LOSS";
  source: string;
  description: string | null;
  amount: number;
  taxesTotal?: number;
  taxes?: TaxDetail[];
  hasInvoiceFile: boolean;
};
