
import { Client } from "minio";

// =========================================================
// MINIO CONFIGURATION
// =========================================================

const MINIO_ENDPOINT =
  process.env.MINIO_ENDPOINT || "s3.floora.my.id";

const MINIO_PORT =
  Number(process.env.MINIO_PORT || 443);

const MINIO_USE_SSL =
  process.env.MINIO_USE_SSL === "true";

const MINIO_ACCESS_KEY =
  process.env.MINIO_ACCESS_KEY;

const MINIO_SECRET_KEY =
  process.env.MINIO_SECRET_KEY;

const MINIO_REGION =
  process.env.MINIO_REGION || "us-east-1";

// Validasi konfigurasi
if (!MINIO_ACCESS_KEY || !MINIO_SECRET_KEY) {
  throw new Error(
    "MINIO_ACCESS_KEY or MINIO_SECRET_KEY is missing"
  );
}

// =========================================================
// MINIO CLIENT
// =========================================================

export const minioClient = new Client({
  endPoint: MINIO_ENDPOINT,
  port: MINIO_PORT,
  useSSL: MINIO_USE_SSL,

  accessKey: MINIO_ACCESS_KEY,
  secretKey: MINIO_SECRET_KEY,

  // Penting: region ditentukan secara eksplisit
  region: MINIO_REGION,

  // Gunakan format URL /bucket/object
  pathStyle: true,
});

// =========================================================
// UPLOAD URL
// =========================================================

export async function getUploadUrl(
  bucket: string,
  objectName: string,
  expiresInSec = 300
): Promise<string> {
  try {
    const url = await minioClient.presignedPutObject(
      bucket,
      objectName,
      expiresInSec
    );

    return url;

  } catch (err) {
    console.error("MinIO upload URL error:", err);

    throw new Error("Failed to generate upload URL");
  }
}

// =========================================================
// DOWNLOAD URL
// =========================================================

export async function getDownloadUrl(
  bucket: string,
  objectName: string,
  expiresInSec = 300
): Promise<string> {
  try {
    const url = await minioClient.presignedGetObject(
      bucket,
      objectName,
      expiresInSec
    );

    return url;

  } catch (err) {
    console.error("MinIO download URL error:", err);

    throw new Error("Failed to generate download URL");
  }
}
