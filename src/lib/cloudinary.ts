/**
 * Cloudinary 헬퍼.
 * - 클라이언트: unsigned upload preset 사용
 * - 서버: API signature 발급
 */

export const CLD = {
  cloudName: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME!,
  uploadPreset: process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET!,
};

/** 모바일 감상용 적정 사이즈 URL 빌드 */
export function cldUrl(
  publicId: string,
  opts: { w?: number; h?: number; q?: "auto" | number; crop?: "fill" | "fit" | "limit" } = {}
) {
  const { w = 800, h, q = "auto", crop = "limit" } = opts;
  const parts = [`f_auto`, `q_${q}`, `c_${crop}`, w ? `w_${w}` : "", h ? `h_${h}` : ""]
    .filter(Boolean)
    .join(",");
  return `https://res.cloudinary.com/${CLD.cloudName}/image/upload/${parts}/${publicId}`;
}

/** Cloudinary 클라이언트 직접 업로드 */
export async function uploadToCloudinary(file: File): Promise<{
  publicId: string;
  secureUrl: string;
  width: number;
  height: number;
  bytes: number;
}> {
  const form = new FormData();
  form.append("file", file);
  form.append("upload_preset", CLD.uploadPreset);
  form.append("folder", "pcm");
  const res = await fetch(`https://api.cloudinary.com/v1_1/${CLD.cloudName}/image/upload`, {
    method: "POST",
    body: form,
  });
  if (!res.ok) throw new Error(`Cloudinary 업로드 실패: ${res.status}`);
  const data = await res.json();
  return {
    publicId: data.public_id,
    secureUrl: data.secure_url,
    width: data.width,
    height: data.height,
    bytes: data.bytes,
  };
}
