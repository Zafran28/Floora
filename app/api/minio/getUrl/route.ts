// app/api/minio/getUrl/route.ts
import { NextResponse } from "next/server";
import { getDownloadUrl } from "@/libs/minio";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const bucket = searchParams.get("bucket");
    const object = searchParams.get("object");
    const expiresIn = Number(searchParams.get("expiresIn") || 300);

    // validasi
    const ALLOWED_BUCKETS = ["images", "songs", "movies"]; // ✅ tambahkan "movies"
    if (!bucket || !object) {
      return NextResponse.json({ error: "Missing params" }, { status: 400 });
    }
    if (!ALLOWED_BUCKETS.includes(bucket)) {
      return NextResponse.json({ error: "Bucket not allowed" }, { status: 403 });
    }

    // encode nama file untuk aman di URL
    const safeObjectName = decodeURIComponent(object);

    // generate presigned URL dengan try-catch
    let url: string;
    try {
      url = await getDownloadUrl(bucket, safeObjectName, expiresIn);
    } catch (err: any) {
      console.error("MinIO presigned error:", err);
      return NextResponse.json(
        { error: "File not found or access denied" },
        { status: 404 }
      );
    }

    return NextResponse.json({ url });
  } catch (err: any) {
    console.error("getUrl error:", err);
    return NextResponse.json(
      { error: err.message || "Failed to generate URL" },
      { status: 500 }
    );
  }
}
