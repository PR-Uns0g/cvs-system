// import { db } from "../../prisma/db";

// type RecordTax = {
//   name: string;
//   rate: number | null;
//   amount: number;
// };

// function toNumber(value: unknown, field: string): number {
//   const parsed =
//     typeof value === "number"
//       ? value
//       : typeof value === "string" && value.trim()
//         ? Number(value)
//         : Number.NaN;

//   if (!Number.isFinite(parsed)) {
//     throw createError({
//       status: 500,
//       statusText: "Internal Server Error",
//       message: `Stored ${field} is not a valid number.`,
//     });
//   }

//   return parsed;
// }

// function readTax(taxes: unknown, path: string[]): Record<string, unknown> | null {
//   let current: unknown = taxes;
//   for (const key of path) {
//     if (
//       typeof current !== "object" ||
//       current === null ||
//       !(key in current)
//     ) {
//       return null;
//     }
//     current = (current as Record<string, unknown>)[key];
//   }
//   return typeof current === "object" && current !== null
//     ? (current as Record<string, unknown>)
//     : null;
// }

// export default defineEventHandler(async (event) => {
//   const user = await requireAuthenticatedUser(event);

//   const records = await db.orm.public.FinancialRecord.where({
//     ownerId: user.id,
//   })
//     .include("contractor")
//     .include("invoice")
//     .orderBy((record) => record.createdAt.desc())
//     .all();

//   setResponseHeader(event, "cache-control", "no-store");

//   return records.map((record) => {
//     const invoice = record.type === "INVOICE" ? record.invoice : null;
//     const taxes: RecordTax[] | null = invoice
//       ? [
//           {
//             name: "ISS",
//             rate: toNumber(invoice.issRate, "invoice tax rate"),
//             amount: toNumber(invoice.issAmount, "invoice tax amount"),
//           },
//         ]
//       : null;

//     if (invoice && taxes) {
//       const taxItems = [
//         {
//           name: "IBS Municipal",
//           path: ["ibs", "mun"],
//         },
//         {
//           name: "IBS Estadual",
//           path: ["ibs", "uf"],
//         },
//         {
//           name: "CBS Federal",
//           path: ["ibs", "fed"],
//         },
//       ];

//       for (const item of taxItems) {
//         const tax = readTax(invoice.taxes, item.path);
//         if (!tax) continue;

//         taxes.push({
//           name: item.name,
//           rate:
//             tax.rate === null || tax.rate === undefined
//               ? null
//               : toNumber(tax.rate, `${item.name} tax rate`),
//           amount: toNumber(tax.amount, `${item.name} tax amount`),
//         });
//       }
//     }

//     const date = invoice?.issuedAt ?? record.occuredAt;

//     return {
//       id: record.id,
//       type: record.type,
//       date: date.toISOString(),
//       direction: record.direction,
//       source: record.contractor?.legalName ?? record.source,
//       description: record.description,
//       amount: toNumber(record.amount, "record amount"),
//       ...(taxes
//         ? {
//             taxesTotal: taxes.reduce((total, tax) => total + tax.amount, 0),
//             taxes,
//           }
//         : {}),
//       hasInvoiceFile: Boolean(invoice?.sourceFileKey),
//     };
//   });
// });
