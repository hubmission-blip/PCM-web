"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { signUpWithEmail } from "@/lib/auth";
import { db } from "@/lib/firebase";
import { TIERS, type Tier } from "@/config/app.config";

const TIER_OPTIONS: { id: Tier; desc: string }[] = [
  { id: "general", desc: "감상하고 점수만 매기는 일반 회원" },
  { id: "amateur", desc: "월 30장 업로드, 일반전 참여 (관리자 심사)" },
  { id: "pro", desc: "무제한 업로드, 초대작가전 참여 (관리자 심사)" },
];

export default function SignupPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [tier, setTier] = useState<Tier>("general");
  const [reason, setReason] = useState("");
  const [portfolio, setPortfolio] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit() {
    if (!name || !email || !pw) return toast.error("필수 항목을 모두 입력하세요");
    if (pw.length < 6) return toast.error("비밀번호는 6자 이상이어야 합니다");
    setBusy(true);
    try {
      const u = await signUpWithEmail(email, pw, name);

      // 아마추어/프로 신청은 tier_requests 레코드 생성 후 관리자 승인 대기
      if (tier !== "general") {
        await addDoc(collection(db, "tier_requests"), {
          userId: u.uid,
          userName: name,
          requestedTier: tier,
          reason,
          portfolioUrls: portfolio
            .split("\n")
            .map((s) => s.trim())
            .filter(Boolean),
          status: "pending",
          createdAt: serverTimestamp(),
        });
        toast.success("가입 완료! 등급 심사를 신청했습니다.");
      } else {
        toast.success("가입 완료!");
      }
      router.push("/");
    } catch (e: any) {
      toast.error(e.message || "가입 실패");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="px-6 pb-20 pt-10">
      <Link href="/login" className="text-sm text-ink-500">
        ← 로그인으로
      </Link>
      <h1 className="mt-4 font-serif text-2xl font-bold">회원가입</h1>
      <p className="mt-1 text-sm text-ink-500">감상자도 작가도, 모두 환영해요.</p>

      <div className="mt-6 space-y-2">
        <input className="input" placeholder="닉네임" value={name} onChange={(e) => setName(e.target.value)} />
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
          placeholder="비밀번호 (6자 이상)"
          value={pw}
          onChange={(e) => setPw(e.target.value)}
        />
      </div>

      <h2 className="mt-8 text-sm font-bold">신청 등급</h2>
      <div className="mt-2 space-y-2">
        {TIER_OPTIONS.map((opt) => {
          const active = tier === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => setTier(opt.id)}
              className={`flex w-full flex-col items-start gap-1 rounded-2xl border p-4 text-left transition ${
                active ? "border-brand-600 bg-brand-50" : "border-ink-300 bg-white"
              }`}
            >
              <span className="font-bold">{TIERS[opt.id].label}</span>
              <span className="text-xs text-ink-500">{opt.desc}</span>
            </button>
          );
        })}
      </div>

      {tier !== "general" && (
        <div className="mt-4 space-y-2">
          <textarea
            className="input min-h-[80px]"
            placeholder="신청 사유 / 자기소개"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
          />
          <textarea
            className="input min-h-[80px]"
            placeholder={`포트폴리오 URL (줄바꿈으로 구분)\n예: https://instagram.com/yourid\nhttps://yoursite.com`}
            value={portfolio}
            onChange={(e) => setPortfolio(e.target.value)}
          />
          <p className="text-xs text-ink-500">
            관리자가 검토 후 승인되면 등급이 변경됩니다. 그 전까지는 일반 권한으로 이용 가능합니다.
          </p>
        </div>
      )}

      <button onClick={submit} disabled={busy} className="btn-primary mt-8 w-full">
        {busy ? "처리 중..." : "가입하기"}
      </button>
    </main>
  );
}
