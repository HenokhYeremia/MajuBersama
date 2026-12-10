import { apiRequest } from "../lib/api";

export async function uploadImage(file: File) {
  const data = await readDataUrl(file);
  return apiRequest<{ url: string }>("upload", {
    method: "POST",
    body: { name: file.name, contentType: file.type, data },
  });
}

function readDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("File gambar gagal dibaca."));
    reader.onload = () => resolve(String(reader.result));
    reader.readAsDataURL(file);
  });
}
