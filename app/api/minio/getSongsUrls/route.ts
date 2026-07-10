// app/api/minio/getSongUrl/route.ts
import { NextResponse } from "next/server";
import { getDownloadUrl } from "@/libs/minio";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const bucket = searchParams.get("bucket");
    const object = searchParams.get("object");
    const expiresIn = Number(searchParams.get("expiresIn") || 300);

    // validasi
    const ALLOWED_BUCKETS = ["songs"];
    if (!bucket || !object) {
      return NextResponse.json({ error: "Missing params" }, { status: 400 });
    }
    if (!ALLOWED_BUCKETS.includes(bucket)) {
      return NextResponse.json({ error: "Bucket not allowed" }, { status: 403 });
    }

    // generate presigned URL
    const url = await getDownloadUrl(bucket, object, expiresIn);

    return NextResponse.json({ url });
  } catch (err: any) {
    console.error("getSongUrl error:", err);
    return NextResponse.json({ error: err.message || "Failed to generate URL" }, { status: 500 });
  }
}
