export const uploadFile = async (
file: File, p0: string, uniqueFileName: string, bucket: "songs" | "images" = "songs"): Promise<string | null> => {
  try {
    // 1. Minta presigned URL dari backend
    const res = await fetch(
      `/api/minio/upload-url?bucket=${bucket}&filename=${encodeURIComponent(file.name)}`
    );

    if (!res.ok) {
      const text = await res.text();
      console.error("❌ Failed to get presigned URL. Server response:", text);
      throw new Error(`Failed to get presigned URL, status ${res.status}`);
    }

    // 2. Backend kasih { url, filename }
    const data = await res.json();
    if (!data.url || !data.filename) {
      console.error("❌ Invalid response from backend:", data);
      throw new Error("No URL/filename returned from backend");
    }

    // 3. Upload file ke MinIO via presigned URL
    const uploadRes = await fetch(data.url, {
      method: "PUT",
      body: file,
      headers: {
        "Content-Type": file.type || "application/octet-stream",
      },
    });

    if (!uploadRes.ok) {
      console.error("❌ Upload to MinIO failed:", uploadRes.status, uploadRes.statusText);
      throw new Error(`Upload failed with status ${uploadRes.status}`);
    }

    // 4. ✅ Pakai nama file dari backend (supaya konsisten dengan bucket)
    return data.filename;
  } catch (err: any) {
    console.error("❌ Upload error:", err?.message || err);
    console.error("Full error object:", err);
    return null;
  }
};
