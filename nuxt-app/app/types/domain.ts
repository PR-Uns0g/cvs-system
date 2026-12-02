import type { Models } from "../../prisma/contract";

export type Contractor = Models.public_Contractor;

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
