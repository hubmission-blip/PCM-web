"use client";

import Link from "next/link";
import { Bell, Settings } from "lucide-react";
import { APP } from "@/config/app.config";
import { useAuth } from "@/hooks/useAuth";

export function TopBar({ title }: { title?: string }) {
  const { isAdmin } = useAuth();
  return (
    <header className="sticky top-0 z-20 flex items-center justify-between border-b border-ink-100 bg-white/95 px-4 py-3 backdrop-blur">
      <Link href="/" className="font-serif text-xl font-bold tracking-tight">
        {title || APP.name}
      </Link>
      <div className="flex items-center gap-3 text-ink-700">
        <button className="rounded-full p-1.5 hover:bg-ink-100" aria-label="알림">
          <Bell size={20} />
        </button>
        {isAdmin && (
          <Link href="/admin" className="rounded-full p-1.5 hover:bg-ink-100" aria-label="관리">
            <Settings size={20} />
          </Link>
        )}
      </div>
    </header>
  );
}
