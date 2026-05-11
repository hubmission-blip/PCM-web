import { NextResponse } from "next/server";
import { adminAuth, adminDb } from "@/lib/firebaseAdmin";

/**
 * 카카오 OAuth 콜백 → Firebase Custom Token 발급.
 * 흐름:
 *  1) 사용자가 /api/auth/kakao?code=... 로 리다이렉트됨
 *  2) 카카오 토큰 발급 → 사용자 정보 조회
 *  3) firebase-admin이 customToken 생성 → /login/kakao-complete?token=... 으로 리다이렉트
 *  4) 프론트엔드가 signInWithCustomToken으로 로그인 완료
 */

export async function GET(req: Request) {
  const url = new URL(req.url);
  const code = url.searchParams.get("code");
  if (!code) return NextResponse.json({ error: "code missing" }, { status: 400 });

  // 1) 카카오 토큰 요청
  const tokenRes = await fetch("https://kauth.kakao.com/oauth/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "authorization_code",
      client_id: process.env.KAKAO_REST_API_KEY!,
      redirect_uri: process.env.KAKAO_REDIRECT_URI!,
      code,
    }),
  });
  const tokenJson = await tokenRes.json();
  if (!tokenJson.access_token) {
    return NextResponse.json({ error: "kakao token fail", detail: tokenJson }, { status: 400 });
  }

  // 2) 카카오 사용자 정보
  const userRes = await fetch("https://kapi.kakao.com/v2/user/me", {
    headers: { Authorization: `Bearer ${tokenJson.access_token}` },
  });
  const userJson = await userRes.json();
  const kakaoId = String(userJson.id);
  const account = userJson.kakao_account || {};
  const email = account.email || `${kakaoId}@kakao.local`;
  const nickname = account.profile?.nickname || `Kakao_${kakaoId}`;
  const photoURL = account.profile?.profile_image_url || "";

  // 3) Firebase 사용자 생성 또는 조회
  const auth = adminAuth();
  const uid = `kakao_${kakaoId}`;
  try {
    await auth.getUser(uid);
  } catch {
    await auth.createUser({ uid, email, displayName: nickname, photoURL });
  }

  // 4) Firestore users 문서 보장
  const db = adminDb();
  const ref = db.collection("users").doc(uid);
  const snap = await ref.get();
  if (!snap.exists) {
    await ref.set({
      uid,
      email,
      displayName: nickname,
      photoURL,
      provider: "kakao",
      role: "user",
      tier: "general",
      tierApproved: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  }

  // 5) Custom token 생성 후 리다이렉트
  const customToken = await auth.createCustomToken(uid);
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  return NextResponse.redirect(`${appUrl}/login/kakao-complete?token=${customToken}`);
}
