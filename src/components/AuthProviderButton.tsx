"use client";

import { Mail } from "lucide-react";
import { cn } from "@/lib/utils";

type Provider = "google" | "apple" | "kakao" | "email";

interface Props {
  provider: Provider;
  onClick: () => void;
  loading?: boolean;
}

const STYLES: Record<Provider, { bg: string; text: string; label: string; icon: React.ReactNode }> = {
  google: {
    bg: "bg-white border border-ink-300 hover:bg-ink-100",
    text: "text-ink-900",
    label: "Google로 계속하기",
    icon: (
      <svg viewBox="0 0 24 24" width="20" height="20">
        <path fill="#EA4335" d="M12 11.07v2.94h5.07c-.22 1.18-.86 2.18-1.83 2.85v2.36h2.95c1.72-1.59 2.72-3.93 2.72-6.7 0-.66-.06-1.3-.18-1.91H12z"/>
        <path fill="#4285F4" d="M12 22c2.43 0 4.47-.8 5.96-2.18l-2.95-2.36c-.82.55-1.87.88-3.01.88-2.31 0-4.27-1.56-4.97-3.66H3.94v2.3C5.43 19.98 8.46 22 12 22z"/>
        <path fill="#FBBC05" d="M7.03 14.68c-.18-.55-.28-1.13-.28-1.74s.1-1.19.28-1.74V8.9H3.94C3.34 10.1 3 11.5 3 13s.34 2.9.94 4.1l3.09-2.42z"/>
        <path fill="#34A853" d="M12 6.6c1.32 0 2.51.46 3.44 1.34l2.58-2.58C16.46 3.97 14.43 3 12 3 8.46 3 5.43 5.02 3.94 8.9l3.09 2.3C7.73 9.16 9.69 6.6 12 6.6z"/>
      </svg>
    ),
  },
  apple: {
    bg: "bg-black hover:bg-ink-900",
    text: "text-white",
    label: "Apple로 계속하기",
    icon: (
      <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
        <path d="M16.365 1.43c.043 1.16-.396 2.32-1.108 3.16-.776.886-2.034 1.56-3.27 1.46-.084-1.12.45-2.275 1.166-3.06.78-.84 2.072-1.47 3.212-1.56zM20.06 17.5c-.59 1.36-.87 1.96-1.63 3.16-1.06 1.66-2.56 3.74-4.42 3.76-1.66.02-2.08-1.08-4.33-1.07-2.25.02-2.72 1.09-4.38 1.07-1.86-.02-3.28-1.9-4.34-3.56-2.96-4.65-3.27-10.12-1.45-13.03 1.3-2.06 3.35-3.26 5.28-3.26 1.97 0 3.2 1.08 4.83 1.08 1.58 0 2.55-1.08 4.82-1.08 1.72 0 3.55.94 4.85 2.55-4.27 2.33-3.58 8.43.77 10.38z"/>
      </svg>
    ),
  },
  kakao: {
    bg: "bg-[#FEE500] hover:bg-[#fbd900]",
    text: "text-[#3C1E1E]",
    label: "카카오로 계속하기",
    icon: (
      <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
        <path d="M12 3C6.48 3 2 6.61 2 11.07c0 2.86 1.82 5.36 4.55 6.77l-.96 3.52c-.08.31.24.55.51.39l4.16-2.74c.57.05 1.15.08 1.74.08 5.52 0 10-3.61 10-8.02C22 6.61 17.52 3 12 3z"/>
      </svg>
    ),
  },
  email: {
    bg: "bg-ink-900 hover:bg-ink-700",
    text: "text-white",
    label: "이메일로 계속하기",
    icon: <Mail size={18} />,
  },
};

export function AuthProviderButton({ provider, onClick, loading }: Props) {
  const s = STYLES[provider];
  return (
    <button
      onClick={onClick}
      disabled={loading}
      className={cn(
        "flex w-full items-center justify-center gap-3 rounded-2xl px-4 py-3.5 text-sm font-semibold transition active:scale-[0.98] disabled:opacity-50",
        s.bg,
        s.text
      )}
    >
      {s.icon}
      <span>{s.label}</span>
    </button>
  );
}
