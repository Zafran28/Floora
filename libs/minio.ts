import { Client } from "minio";

const MINIO_ENDPOINT =
  process.env.MINIO_ENDPOINT || "127.0.0.1";

const MINIO_PORT =
  Number(process.env.MINIO_PORT) || 9000;

const MINIO_USE_SSL =
  process.env.MINIO_USE_SSL === "true";

const MINIO_ACCESS_KEY =
  process.env.MINIO_ACCESS_KEY || "adminfloora";

const MINIO_SECRET_KEY =
  process.env.MINIO_SECRET_KEY || "Floora@2026";


export const minioClient = new Client({
  endPoint: MINIO_ENDPOINT,
  port: MINIO_PORT,
  useSSL: MINIO_USE_SSL,
  accessKey: MINIO_ACCESS_KEY,
  secretKey: MINIO_SECRET_KEY,
});


// ==============================
// PUBLIC URL
// ==============================

const PUBLIC_MINIO_URL =
  process.env.NEXT_PUBLIC_MINIO_PUBLIC_URL;


// ==============================
// DOWNLOAD URL
// ==============================

export async function getDownloadUrl(
  bucket: string,
  objectName: string,
  expiresInSec = 300
) {
  try {

    // buat URL langsung dari public endpoint
    const publicClient = new Client({
      endPoint: new URL(PUBLIC_MINIO_URL!).hostname,
      port: 443,
      useSSL: true,
      accessKey: MINIO_ACCESS_KEY,
      secretKey: MINIO_SECRET_KEY,
    });


    const url = await publicClient.presignedGetObject(
      bucket,
      objectName,
      expiresInSec
    );


    return url;


  } catch (err) {

    console.error(
      "❌ MinIO download URL error:",
      err
    );

    throw new Error(
      "Failed to generate download URL"
    );
  }
}