import { Client } from "minio";

const MINIO_ENDPOINT = process.env.MINIO_ENDPOINT || "localhost";
const MINIO_PORT = Number(process.env.MINIO_PORT) || 9000;
const MINIO_USE_SSL = process.env.MINIO_USE_SSL === "true";
const MINIO_ACCESS_KEY = process.env.MINIO_ACCESS_KEY || "adminfloora";
const MINIO_SECRET_KEY = process.env.MINIO_SECRET_KEY || "Floora@2026";

export const minioClient = new Client({
  endPoint: MINIO_ENDPOINT,
  port: MINIO_PORT,
  useSSL: MINIO_USE_SSL,
  accessKey: MINIO_ACCESS_KEY,
  secretKey: MINIO_SECRET_KEY,
});

// 🔥 PRESIGNED UPLOAD URL (SAFE VERSION)
export async function getUploadUrl(
  bucket: string,
  objectName: string,
  expiresInSec = 60 * 5
) {
  try {
    const exists = await minioClient.bucketExists(bucket);

    if (!exists) {
      throw new Error(`Bucket "${bucket}" does not exist`);
    }

    const url = await minioClient.presignedPutObject(
      bucket,
      objectName,
      expiresInSec
    );

    return url;
  } catch (err) {
    console.error("❌ MinIO getUploadUrl error:", err);
    throw new Error("Failed to generate upload URL");
  }
}

// 🔥 DOWNLOAD URL (SAFE VERSION)
export async function getDownloadUrl(
  bucket: string,
  objectName: string,
  expiresInSec = 60 * 5
) {
  try {
    const url = await minioClient.presignedGetObject(
      bucket,
      objectName,
      expiresInSec
    );

    return url;
  } catch (err) {
    console.error("❌ MinIO getDownloadUrl error:", err);
    throw new Error("Failed to generate download URL");
  }
}