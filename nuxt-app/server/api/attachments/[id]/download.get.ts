// import { GetObjectCommand, S3Client } from "@aws-sdk/client-s3";
// import { createError, getRouterParam, send, setResponseHeader } from "h3";
// import { db } from "../../../../prisma/db";
// import { decrypt } from "../../../utils/invoice-encryption";

// export default defineEventHandler(async (event) => {
//   const user = await requireAuthenticatedUser(event);
//   const recordId = getRouterParam(event, "id");

//   if (!recordId || !/^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(recordId)) {
//     throw createError({
//       status: 400,
//       statusText: "Bad Request",
//       message: "A valid financial record ID is required.",
//     });
//   }

//   const record = await db.orm.public.FinancialRecord.where({
//     id: recordId,
//     ownerId: user.id,
//   })
//     .include("invoice")
//     .first();
//   const sourceFileKey =
//     record?.type === "INVOICE" ? record.invoice?.sourceFileKey : undefined;

//   if (!sourceFileKey) {
//     throw createError({
//       status: 404,
//       statusText: "Not Found",
//       message: "Invoice XML not found.",
//     });
//   }

//   const config = useRuntimeConfig(event);
//   if (
//     !config.s3.endpoint ||
//     !config.s3.bucket ||
//     !config.s3.accessKey ||
//     !config.s3.secretKey
//   ) {
//     throw createError({
//       status: 503,
//       statusText: "Service Unavailable",
//       message: "Invoice storage is not configured.",
//     });
//   }
//   if (!/^[\da-f]{64}$/i.test(config.fileEncryptionKey)) {
//     throw createError({
//       status: 503,
//       statusText: "Service Unavailable",
//       message: "Invoice encryption is not configured correctly.",
//     });
//   }

//   const storage = new S3Client({
//     endpoint: config.s3.endpoint,
//     region: "us-east-1",
//     forcePathStyle: true,
//     credentials: {
//       accessKeyId: config.s3.accessKey,
//       secretAccessKey: config.s3.secretKey,
//     },
//   });

//   let encryptedXml: Uint8Array;
//   try {
//     const response = await storage.send(
//       new GetObjectCommand({
//         Bucket: config.s3.bucket,
//         Key: sourceFileKey,
//       }),
//     );
//     if (!response.Body) {
//       throw new Error("Invoice XML object has no body.");
//     }
//     encryptedXml = await response.Body.transformToByteArray();
//   } catch (error) {
//     if (
//       error instanceof Error &&
//       (error.name === "NoSuchKey" || error.name === "NotFound")
//     ) {
//       throw createError({
//         status: 404,
//         statusText: "Not Found",
//         message: "Invoice XML not found.",
//       });
//     }

//     console.error("Invoice XML storage download failed.", safeErrorName(error));
//     throw createError({
//       status: 502,
//       statusText: "Bad Gateway",
//       message: "The invoice file could not be retrieved.",
//     });
//   } finally {
//     storage.destroy();
//   }

//   let xml: ReturnType<typeof decrypt>;
//   try {
//     xml = decrypt(encryptedXml, config.fileEncryptionKey, sourceFileKey);
//   } catch (error) {
//     console.error("Invoice XML decryption failed.", safeErrorName(error));
//     throw createError({
//       status: 500,
//       statusText: "Internal Server Error",
//       message: "The invoice file could not be decrypted.",
//     });
//   }

//   setResponseHeader(event, "cache-control", "private, no-store");
//   setResponseHeader(
//     event,
//     "content-disposition",
//     `attachment; filename="invoice-${recordId}.xml"`,
//   );
//   setResponseHeader(event, "x-content-type-options", "nosniff");

//   return send(event, xml, "application/xml");
// });

// function safeErrorName(error: unknown): string {
//   return error instanceof Error ? error.name : "UnknownError";
// }
