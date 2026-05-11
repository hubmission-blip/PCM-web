import { NextResponse } from "next/server";
import { v2 as cloudinary } from "cloudinary";

/**
 * (선택) signed upload가 필요한 경우 사용.
 * 기본 흐름은 unsigned upload preset이지만, 일부 변환을 강제하고 싶을 때
 * 이 엔드포인트에서 서명을 발급해 사용합니다.
 */

cloudinary.config({
  cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const timestamp = Math.round(Date.now() / 1000);
  const folder = body.folder || "pcm";
  const signature = cloudinary.utils.api_sign_request(
    { timestamp, folder },
    process.env.CLOUDINARY_API_SECRET!
  );
  return NextResponse.json({
    signature,
    timestamp,
    folder,
    apiKey: process.env.CLOUDINARY_API_KEY,
    cloudName: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
  });
}
