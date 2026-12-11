import type { H3Event } from "h3";

export function checkStorageSettings(
  event: H3Event<globalThis.EventHandlerRequest>,
) {
  const config = useRuntimeConfig(event);
  const missingSettings = [
    ["S3_ENDPOINT", config.s3.endpoint],
    ["S3_BUCKET", config.s3.bucket],
    ["S3_ACCESS_KEY", config.s3.accessKey],
    ["S3_SECRET_KEY", config.s3.secretKey],
  ]
    .filter(([, value]) => typeof value !== "string" || !value.trim())
    .map(([name]) => name);

  if (missingSettings.length > 0) {
    throw createError({
      statusCode: 503,
      statusMessage: "Service Unavailable",
      message: `Invoice storage is missing required settings: ${missingSettings.join(", ")}.`,
    });
  }

  let endpoint: URL;
  try {
    endpoint = new URL(config.s3.endpoint);
  } catch (cause) {
    throw createError({
      statusCode: 503,
      statusMessage: "Service Unavailable",
      message: "S3_ENDPOINT must be a valid HTTP or HTTPS URL.",
      cause,
    });
  }

  if (endpoint.protocol !== "http:" && endpoint.protocol !== "https:") {
    throw createError({
      statusCode: 503,
      statusMessage: "Service Unavailable",
      message: "S3_ENDPOINT must use HTTP or HTTPS.",
    });
  }
}
