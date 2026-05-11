"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Search, PlusCircle, Award, User } from "lucide-react";
import { cn } from "@/lib/utils";

const TABS = [
  { href: "/", label: "홈", icon: Home },
  { href: "/gallery", label: "갤러리", icon: Search },
  { href: "/upload", label: "업로드", icon: PlusCircle, primary: true },
  { href: "/events", label: "이벤트", icon: Award },
  { href: "/profile", label: "프로필", icon: User },
];

export function MobileTabBar() {
  const pathname = usePathname();
  if (pathname.startsWith("/admin") || pathname.startsWith("/login") || pathname.startsWith("/signup")) {
    return null;
  }
  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 mx-auto w-full max-w-[480px] border-t border-ink-100 bg-white/95 backdrop-blur">
      <div className="grid grid-cols-5">
        {TABS.map((t) => {
          const active = pathname === t.href || (t.href !== "/" && pathname.startsWith(t.href));
          const Icon = t.icon;
          return (
            <Link
              key={t.href}
              href={t.href}
              className={cn(
                "flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium transition",
                t.primary
                  ? "relative -mt-4"
                  : active
                  ? "text-brand-600"
                  : "text-ink-500 hover:text-ink-900"
              )}
            >
              {t.primary ? (
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-600 text-white shadow-card">
                  <Icon size={26} strokeWidth={2} />
                </span>
              ) : (
                <Icon size={22} strokeWidth={active ? 2.4 : 1.8} />
              )}
              <span>{t.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
