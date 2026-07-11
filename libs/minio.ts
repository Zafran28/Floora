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

const PUBLIC_MINIO_URL =
  process.env.NEXT_PUBLIC_MINIO_PUBLIC_URL;


// ==============================
// MINIO CLIENT LOCAL
// ==============================

export const minioClient = new Client({
  endPoint: MINIO_ENDPOINT,
  port: MINIO_PORT,
  useSSL: MINIO_USE_SSL,
  accessKey: MINIO_ACCESS_KEY,
  secretKey: MINIO_SECRET_KEY,
});


// ==============================
// UPLOAD URL
// ==============================

export async function getUploadUrl(
  bucket: string,
  objectName: string,
  expiresInSec = 300
) {
  try {

    const url = await minioClient.presignedPutObject(
      bucket,
      objectName,
      expiresInSec
    );


    return url.replace(
      `http://${MINIO_ENDPOINT}:${MINIO_PORT}`,
      PUBLIC_MINIO_URL!
    );


  } catch (err) {

    console.error(
      "❌ MinIO upload URL error:",
      err
    );

    throw new Error(
      "Failed to generate upload URL"
    );
  }
}



// ==============================
// DOWNLOAD URL
// ==============================

export async function getDownloadUrl(
  bucket: string,
  objectName: string,
  expiresInSec = 300
) {
  try {

    const publicClient = new Client({

      endPoint: new URL(
        PUBLIC_MINIO_URL!
      ).hostname,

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