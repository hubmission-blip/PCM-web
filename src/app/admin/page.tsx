"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { collection, getCountFromServer, getDocs, query, where } from "firebase/firestore";
import { db } from "@/lib/firebase";

export default function AdminDashboard() {
  const [stats, setStats] = useState<{ users: number; posts: number; pending: number; events: number }>({
    users: 0,
    posts: 0,
    pending: 0,
    events: 0,
  });

  useEffect(() => {
    (async () => {
      try {
        const [u, p, t, e] = await Promise.all([
          getCountFromServer(collection(db, "users")),
          getCountFromServer(collection(db, "posts")),
          getDocs(query(collection(db, "tier_requests"), where("status", "==", "pending"))),
          getCountFromServer(collection(db, "events")),
        ]);
        setStats({
          users: u.data().count,
          posts: p.data().count,
          pending: t.size,
          events: e.data().count,
        });
      } catch (err) {
        console.warn(err);
      }
    })();
  }, []);

  return (
    <div>
      <h2 className="font-serif text-2xl font-bold">대시보드</h2>
      <p className="mt-1 text-sm text-ink-500">PCM 운영 현황을 한눈에 확인하세요.</p>

      <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatCard label="총 회원수" value={stats.users} href="/admin/users" />
        <StatCard label="총 작품수" value={stats.posts} href="/admin/posts" />
        <StatCard label="등급 심사 대기" value={stats.pending} href="/admin/users" highlight={stats.pending > 0} />
        <StatCard label="이벤트" value={stats.events} href="/admin/events" />
      </div>

      <div className="mt-8 rounded-2xl border border-ink-300 p-5">
        <h3 className="text-sm font-bold">빠른 작업</h3>
        <div className="mt-3 flex flex-wrap gap-2">
          <Link href="/admin/events" className="btn-primary">새 이벤트 만들기</Link>
          <Link href="/admin/categories" className="btn-outline">카테고리 관리</Link>
          <Link href="/admin/users" className="btn-outline">등급 심사 처리</Link>
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, href, highlight }: { label: string; value: number; href: string; highlight?: boolean }) {
  return (
    <Link
      href={href}
      className={`block rounded-2xl p-4 ${highlight ? "bg-amber-100" : "bg-ink-100"} transition hover:opacity-80`}
    >
      <p className="text-xs text-ink-500">{label}</p>
      <p className="mt-1 text-2xl font-bold">{value}</p>
    </Link>
  );
}
