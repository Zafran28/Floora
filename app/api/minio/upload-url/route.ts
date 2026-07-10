import { NextResponse } from "next/server";
import { getUploadUrl } from "@/libs/minio";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);

  const filename = searchParams.get("filename");
  const bucket = searchParams.get("bucket") || "images";

  if (!filename) {
    return NextResponse.json(
      { error: "Filename required" },
      { status: 400 }
    );
  }

  const ALLOWED_BUCKETS = ["images", "songs", "movies"];

  if (!ALLOWED_BUCKETS.includes(bucket)) {
    return NextResponse.json(
      { error: "Bucket not allowed" },
      { status: 403 }
    );
  }

  try {
    console.log("📦 Generating upload URL:", { bucket, filename });

    const url = await getUploadUrl(bucket, filename, 300);

    if (!url) {
      throw new Error("Empty upload URL returned from MinIO");
    }

    return NextResponse.json({
      url,
      filename,
      bucket,
    });
  } catch (err: any) {
    console.error("❌ upload-url error:", err);

    return NextResponse.json(
      {
        error: err?.message || "Failed to generate upload URL",
      },
      { status: 500 }
    );
  }
}