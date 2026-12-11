import { randomUUID } from "node:crypto";
import { Buffer } from "node:buffer";
import type { H3Event } from "h3";
import { extractNfseData, NfseExtractionError } from "~~/server/utils/nfse";
import { encrypt, validateEncryptionKey } from "~~/server/utils/invoice-encryption";
import { checkStorageSettings } from "~~/server/utils/storage-preflight";

export interface ReceivableImportInput {
  xml: string;
  expectedDate: Date;
  receivedDate: Date | null;
}

export function checkReceivableImportConfiguration(event: H3Event) {
  checkStorageSettings(event);

  const config = useRuntimeConfig(event);
  try {
    validateEncryptionKey(config.fileEncryptionKey);
  } catch (error) {
    if (!(error instanceof TypeError)) {
      throw error;
    }

    throw createError({
      statusCode: 503,
      statusText: "Service Unavailable",
      message: `Invoice encryption is not configured correctly: ${error.message}`,
      cause: error,
    });
  }

  const maxFileUpload = Number(config.maxFileUpload);
  if (!Number.isSafeInteger(maxFileUpload) || maxFileUpload <= 0) {
    throw createError({
      statusCode: 503,
      statusText: "Service Unavailable",
      message: "MAX_FILE_UPLOAD must be configured as a positive integer.",
    });
  }

  return {
    maxFileUpload,
    fileEncryptionKey: config.fileEncryptionKey,
  };
}

export function prepareReceivableImport(
  input: ReceivableImportInput,
  fileEncryptionKey: string,
) {
  let invoiceData: ReturnType<typeof extractNfseData>;
  try {
    invoiceData = extractNfseData(input.xml);
  } catch (error) {
    if (!(error instanceof NfseExtractionError)) {
      throw error;
    }

    throw createError({
      statusCode: 400,
      statusText: "Bad Request",
      statusMessage: "Invalid invoice XML",
      message: error.message,
      cause: error,
    });
  }

  const sourceFileKey = `invoices/${randomUUID()}.enc`;
  let encryptedXml: Buffer;
  try {
    encryptedXml = encrypt(
      Buffer.from(input.xml, "utf8"),
      fileEncryptionKey,
      sourceFileKey,
    );
  } catch (error) {
    const reason =
      error instanceof Error ? error.message : "Unknown encryption error.";
    console.error("Invoice XML encryption failed.", reason);
    throw createError({
      statusCode: 500,
      statusText: "Internal Server Error",
      message: `Invoice XML encryption failed: ${reason}`,
      cause: error,
    });
  }

  return {
    invoiceData,
    sourceFileKey,
    encryptedXml,
  };
}
