"use client";

import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { signInWithCustomToken } from "firebase/auth";
import { auth } from "@/lib/firebase";

export default function KakaoCompletePage() {
  const params = useSearchParams();
  const router = useRouter();

  useEffect(() => {
    const token = params.get("token");
    if (!token) {
      router.replace("/login");
      return;
    }
    signInWithCustomToken(auth, token)
      .then(() => router.replace("/"))
      .catch(() => router.replace("/login"));
  }, [params, router]);

  return <main className="p-10 text-center text-ink-500">카카오 로그인 처리 중...</main>;
}
