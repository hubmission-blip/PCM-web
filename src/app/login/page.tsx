"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { AuthProviderButton } from "@/components/AuthProviderButton";
import { signInWithGoogle, signInWithApple, signInWithEmail, kakaoAuthorizeUrl } from "@/lib/auth";
import { APP } from "@/config/app.config";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [busy, setBusy] = useState(false);

  async function withProvider(fn: () => Promise<any>) {
    setBusy(true);
    try {
      await fn();
      router.push("/");
    } catch (e: any) {
      toast.error(e.message || "로그인 실패");
    } finally {
      setBusy(false);
    }
  }

  async function emailLogin() {
    if (!email || !pw) return toast.error("이메일과 비밀번호를 입력하세요");
    await withProvider(() => signInWithEmail(email, pw));
  }

  return (
    <main className="flex min-h-screen flex-col px-6 pt-16">
      <div className="text-center">
        <h1 className="font-serif text-4xl font-bold">{APP.name}</h1>
        <p className="mt-3 text-sm text-ink-500">{APP.tagline}</p>
      </div>

      <div className="mt-12 space-y-3">
        <AuthProviderButton provider="google" loading={busy} onClick={() => withProvider(signInWithGoogle)} />
        <AuthProviderButton provider="apple" loading={busy} onClick={() => withProvider(signInWithApple)} />
        <AuthProviderButton
          provider="kakao"
          loading={busy}
          onClick={() => {
            window.location.href = kakaoAuthorizeUrl();
          }}
        />
      </div>

      <div className="my-6 flex items-center gap-3 text-xs text-ink-500">
        <div className="h-px flex-1 bg-ink-300" />
        <span>또는 이메일</span>
        <div className="h-px flex-1 bg-ink-300" />
      </div>

      <div className="space-y-2">
        <input
          className="input"
          type="email"
          placeholder="이메일"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <input
          className="input"
          type="password"
          placeholder="비밀번호"
          value={pw}
          onChange={(e) => setPw(e.target.value)}
        />
        <button onClick={emailLogin} disabled={busy} className="btn-primary w-full">
          로그인
        </button>
      </div>

      <p className="mt-6 text-center text-sm text-ink-500">
        아직 계정이 없으신가요?{" "}
        <Link href="/signup" className="font-semibold text-brand-600">
          회원가입
        </Link>
      </p>
    </main>
  );
}
