"use client";

import {
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut as fbSignOut,
  updateProfile,
  type User,
} from "firebase/auth";
import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import { auth, db, googleProvider, appleProvider } from "./firebase";
import { SIGNUP_DEFAULT } from "@/config/app.config";

/** 가입 직후 users/{uid} 문서가 없으면 생성 */
async function ensureUserDoc(u: User, provider: "google" | "apple" | "email" | "kakao") {
  const ref = doc(db, "users", u.uid);
  const snap = await getDoc(ref);
  if (snap.exists()) return;
  await setDoc(ref, {
    uid: u.uid,
    email: u.email,
    displayName: u.displayName || (u.email ? u.email.split("@")[0] : "Photographer"),
    photoURL: u.photoURL || "",
    provider,
    role: "user",
    tier: SIGNUP_DEFAULT.tier,
    tierApproved: SIGNUP_DEFAULT.tierApproved,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

export async function signInWithGoogle() {
  const cred = await signInWithPopup(auth, googleProvider);
  await ensureUserDoc(cred.user, "google");
  return cred.user;
}

export async function signInWithApple() {
  const cred = await signInWithPopup(auth, appleProvider);
  await ensureUserDoc(cred.user, "apple");
  return cred.user;
}

export async function signUpWithEmail(email: string, password: string, name: string) {
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  await updateProfile(cred.user, { displayName: name });
  await ensureUserDoc(cred.user, "email");
  return cred.user;
}

export async function signInWithEmail(email: string, password: string) {
  const cred = await signInWithEmailAndPassword(auth, email, password);
  await ensureUserDoc(cred.user, "email");
  return cred.user;
}

export async function signOut() {
  await fbSignOut(auth);
}

/** 카카오 로그인은 별도 OAuth 흐름: /api/auth/kakao 콜백에서 firebase custom token 발급 */
export function kakaoAuthorizeUrl() {
  const restKey = process.env.NEXT_PUBLIC_KAKAO_REST_API_KEY;
  const redirect = `${process.env.NEXT_PUBLIC_APP_URL}/api/auth/kakao`;
  return `https://kauth.kakao.com/oauth/authorize?client_id=${restKey}&redirect_uri=${redirect}&response_type=code`;
}
