"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";
import { LayoutDashboard, Users, FolderTree, Calendar, Image as ImageIcon, ArrowLeft } from "lucide-react";

const NAV = [
  { href: "/admin", label: "대시보드", icon: LayoutDashboard, exact: true },
  { href: "/admin/users", label: "사용자 / 등급심사", icon: Users },
  { href: "/admin/categories", label: "카테고리", icon: FolderTree },
  { href: "/admin/events", label: "이벤트", icon: Calendar },
  { href: "/admin/posts", label: "작품 관리", icon: ImageIcon },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { isAdmin, loading, profile } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading && !isAdmin) router.replace("/");
  }, [isAdmin, loading, router]);

  if (loading) return <main className="p-10 text-center text-ink-500">불러오는 중...</main>;
  if (!isAdmin) return null;

  return (
    <div className="wide-shell flex min-h-screen flex-col py-6 md:flex-row md:gap-6">
      <aside className="md:w-64 md:flex-shrink-0">
        <div className="mb-4 flex items-center justify-between md:mb-6">
          <h1 className="font-serif text-xl font-bold">관리자</h1>
          <Link href="/" className="text-xs text-ink-500 hover:text-ink-900">
            <ArrowLeft size={14} className="inline" /> 앱으로
          </Link>
        </div>
        <p className="mb-4 text-xs text-ink-500">접속자: {profile?.displayName}</p>
        <nav className="grid grid-cols-2 gap-2 md:flex md:flex-col">
          {NAV.map((n) => {
            const Icon = n.icon;
            const active = n.exact ? pathname === n.href : pathname.startsWith(n.href);
            return (
              <Link
                key={n.href}
                href={n.href}
                className={cn(
                  "flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium transition",
                  active ? "bg-brand-600 text-white" : "bg-ink-100 text-ink-700 hover:bg-ink-100/70"
                )}
              >
                <Icon size={16} />
                <span>{n.label}</span>
              </Link>
            );
          })}
        </nav>
      </aside>
      <section className="mt-6 flex-1 md:mt-0">{children}</section>
    </div>
  );
}
