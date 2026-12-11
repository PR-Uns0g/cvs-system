import { Buffer } from "node:buffer";
import type { H3Event } from "h3";
import type { ReceivableImportInput } from "~~/server/services/receivable-import";

const MULTIPART_OVERHEAD_LIMIT_BYTES = 64 * 1024;

export async function readBoundedMultipartForm(
  event: H3Event,
  contentType: string,
  maxFileUpload: number,
): Promise<FormData> {
  const maxRequestSize = maxFileUpload + MULTIPART_OVERHEAD_LIMIT_BYTES;
  if (!Number.isSafeInteger(maxRequestSize)) {
    throw createError({
      statusCode: 503,
      statusMessage: "Service Unavailable",
      message: "MAX_FILE_UPLOAD is too large to safely process.",
    });
  }

  const contentLength = getRequestHeader(event, "content-length");
  if (contentLength !== undefined) {
    const declaredLength = Number(contentLength);
    if (!/^\d+$/.test(contentLength) || !Number.isSafeInteger(declaredLength)) {
      throw createError({
        statusCode: 400,
        statusMessage: "Bad Request",
        message: "Content-Length must be a valid non-negative integer.",
      });
    }

    if (declaredLength > maxRequestSize) {
      throw createError({
        statusCode: 413,
        statusMessage: "Payload Too Large",
        message: `The invoice upload request exceeds the ${maxFileUpload}-byte file limit.`,
      });
    }
  }

  const chunks: Buffer[] = [];
  let requestSize = 0;
  for await (const chunk of event.node.req) {
    const bytes = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    requestSize += bytes.byteLength;
    if (requestSize > maxRequestSize) {
      throw createError({
        statusCode: 413,
        statusMessage: "Payload Too Large",
        message: `The invoice upload request exceeds the ${maxFileUpload}-byte file limit.`,
      });
    }
    chunks.push(bytes);
  }

  if (requestSize === 0) {
    throw createError({
      statusCode: 400,
      statusMessage: "Bad Request",
      message: "The multipart request body is empty.",
    });
  }

  const request = new Request("http://localhost", {
    method: "POST",
    headers: { "content-type": contentType },
    body: Buffer.concat(chunks),
  });

  try {
    return await request.formData();
  } catch (cause) {
    throw createError({
      statusCode: 400,
      statusMessage: "Bad Request",
      message: "The multipart request body is malformed.",
      cause,
    });
  }
}

export async function validateReceivableImportFields(
  formData: FormData,
  maxFileUpload: number,
): Promise<ReceivableImportInput> {
  for (const name of formData.keys()) {
    if (!["file", "expectedDate", "receivedDate"].includes(name)) {
      throw createError({
        statusCode: 400,
        statusMessage: "Bad Request",
        message: `Unexpected multipart field: ${name}.`,
      });
    }
  }

  const fileEntries = formData.getAll("file");
  const file = fileEntries[0];
  if (
    fileEntries.length !== 1 ||
    file === undefined ||
    typeof file === "string"
  ) {
    throw createError({
      statusCode: 400,
      statusMessage: "Bad Request",
      message: "Exactly one file field named 'file' is required.",
    });
  }

  if (!file.name.trim()) {
    throw createError({
      statusCode: 400,
      statusMessage: "Bad Request",
      message: "The uploaded invoice must have a filename.",
    });
  }
  if (file.size === 0) {
    throw createError({
      statusCode: 400,
      statusMessage: "Bad Request",
      message: "The uploaded invoice file is empty.",
    });
  }
  if (file.size > maxFileUpload) {
    throw createError({
      statusCode: 413,
      statusMessage: "Payload Too Large",
      message: `The invoice file is ${file.size} bytes; the configured maximum is ${maxFileUpload} bytes.`,
    });
  }

  const expectedDate = parseDateField(
    getSingleTextField(formData, "expectedDate", true),
    "expectedDate",
  );
  const receivedDateValue = getSingleTextField(
    formData,
    "receivedDate",
    false,
  );
  const receivedDate =
    receivedDateValue === null || receivedDateValue.trim() === ""
      ? null
      : parseDateField(receivedDateValue, "receivedDate");

  let xml: string;
  try {
    xml = new TextDecoder("utf-8", { fatal: true }).decode(
      Buffer.from(await file.arrayBuffer()),
    );
  } catch (cause) {
    if (!(cause instanceof TypeError)) {
      throw cause;
    }

    throw createError({
      statusCode: 400,
      statusMessage: "Invalid Invoice XML",
      message: "The invoice file must contain valid UTF-8 encoded XML.",
      cause,
    });
  }

  return { xml, expectedDate, receivedDate };
}

function getSingleTextField(
  formData: FormData,
  name: string,
  required: true,
): string;
function getSingleTextField(
  formData: FormData,
  name: string,
  required: false,
): string | null;
function getSingleTextField(
  formData: FormData,
  name: string,
  required: boolean,
): string | null {
  const entries = formData.getAll(name);
  if (!required && entries.length === 0) {
    return null;
  }
  if (
    entries.length !== 1 ||
    typeof entries[0] !== "string" ||
    (required && entries[0].trim() === "")
  ) {
    throw createError({
      statusCode: 400,
      statusMessage: "Bad Request",
      message: required
        ? `Exactly one non-empty '${name}' field is required.`
        : `The '${name}' field must be provided at most once as text.`,
    });
  }

  return entries[0];
}

function parseDateField(value: string, field: string): Date {
  const dateOnly = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (dateOnly) {
    const date = new Date(`${value}T00:00:00.000Z`);
    if (
      Number.isNaN(date.getTime()) ||
      date.toISOString().slice(0, 10) !== value
    ) {
      throw invalidDateError(field);
    }
    return date;
  }

  const dateTime =
    /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?(?:Z|[+-]\d{2}:\d{2})$/.test(
      value,
    );
  if (!dateTime) {
    throw invalidDateError(field);
  }

  const date = new Date(value);
  if (
    Number.isNaN(date.getTime()) ||
    !isValidCalendarDate(value.slice(0, 10))
  ) {
    throw invalidDateError(field);
  }
  return date;
}

function isValidCalendarDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(`${value}T00:00:00.000Z`);
  return (
    !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
  );
}

function invalidDateError(field: string) {
  return createError({
    statusCode: 400,
    statusMessage: "Bad Request",
    message: `'${field}' must be a valid date (YYYY-MM-DD) or ISO 8601 date-time with a timezone.`,
  });
}
