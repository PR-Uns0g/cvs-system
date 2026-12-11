import {
  checkReceivableImportConfiguration,
  prepareReceivableImport,
} from "~~/server/services/receivable-import";
import {
  readBoundedMultipartForm,
  validateReceivableImportFields,
} from "~~/server/utils/receivable-import-request";

export default defineEventHandler(async (event) => {
  await requireAuthenticatedUser(event);

  const contentTypeHeader = getRequestHeader(event, "content-type");
  const contentType = contentTypeHeader?.split(";", 1)[0]?.trim().toLowerCase();
  if (!contentTypeHeader || contentType !== "multipart/form-data") {
    throw createError({
      statusCode: 415,
      statusMessage: "Unsupported Media Type",
      message: `Expected Content-Type 'multipart/form-data'; received '${contentType ?? "none"}'.`,
    });
  }
  if (
    !/(?:^|;)\s*boundary=(?:"[^"]+"|[^;\s]+)(?:;|$)/i.test(contentTypeHeader)
  ) {
    throw createError({
      statusCode: 400,
      statusMessage: "Bad Request",
      message: "The multipart Content-Type must include a boundary.",
    });
  }

  const { maxFileUpload, fileEncryptionKey } =
    checkReceivableImportConfiguration(event);
  const formData = await readBoundedMultipartForm(
    event,
    contentTypeHeader,
    maxFileUpload,
  );
  const fieldInputs = await validateReceivableImportFields(
    formData,
    maxFileUpload,
  );
  const { invoiceData, sourceFileKey, encryptedXml } = prepareReceivableImport(
    fieldInputs,
    fileEncryptionKey,
  );

  // TODO: Upload the encrypted document and persist the receivable after validation.
  throw createError({
    statusCode: 501,
    statusMessage: "Not Implemented",
    message:
      "Receivable persistence and document upload are not implemented yet.",
  });
});
