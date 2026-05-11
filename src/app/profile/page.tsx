"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { collection, getDocs, orderBy, query, where } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/hooks/useAuth";
import { signOut } from "@/lib/auth";
import { TopBar } from "@/components/TopBar";
import { ImageCard } from "@/components/ImageCard";
import { UserBadge } from "@/components/UserBadge";
import { TIERS } from "@/config/app.config";
import type { Post } from "@/lib/types";

export default function ProfilePage() {
  const router = useRouter();
  const { user, profile, loading, isAdmin } = useAuth();
  const [myPosts, setMyPosts] = useState<Post[]>([]);

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [loading, user, router]);

  useEffect(() => {
    if (!user) return;
    (async () => {
      try {
        const snap = await getDocs(
          query(collection(db, "posts"), where("authorId", "==", user.uid), orderBy("createdAt", "desc"))
        );
        setMyPosts(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Post));
      } catch (e) {
        console.warn(e);
      }
    })();
  }, [user]);

  if (!profile) return <main className="p-10 text-center text-ink-500">불러오는 중...</main>;

  return (
    <main>
      <TopBar title="프로필" />
      <section className="px-4 pt-6">
        <div className="flex items-center gap-4">
          <div className="h-16 w-16 overflow-hidden rounded-full bg-ink-100">
            {profile.photoURL && (
              <img src={profile.photoURL} alt="" className="h-full w-full object-cover" />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <h1 className="truncate text-lg font-bold">{profile.displayName}</h1>
              <UserBadge tier={profile.tier} />
            </div>
            <p className="truncate text-xs text-ink-500">{profile.email}</p>
            {!profile.tierApproved && (
              <p className="mt-1 text-[11px] text-amber-600">
                등급 심사 대기중 (현재 일반 권한)
              </p>
            )}
          </div>
        </div>

        <div className="mt-6 grid grid-cols-3 gap-2 text-center">
          <Stat label="작품" value={myPosts.length} />
          <Stat label="이번 달 업로드 한도" value={TIERS[profile.tier].monthlyUploadLimit === 9999 ? "∞" : TIERS[profile.tier].monthlyUploadLimit} />
          <Stat label="역할" value={profile.role === "admin" ? "관리자" : "회원"} />
        </div>

        <div className="mt-6 flex gap-2">
          <Link href="/upload" className="btn-primary flex-1">
            새 작품 업로드
          </Link>
          {isAdmin && (
            <Link href="/admin" className="btn-outline">
              관리자
            </Link>
          )}
          <button onClick={() => signOut().then(() => router.push("/login"))} className="btn-ghost">
            로그아웃
          </button>
        </div>
      </section>

      <section className="px-4 py-8">
        <h2 className="mb-3 text-sm font-bold">내 작품</h2>
        <div className="grid grid-cols-2 gap-3">
          {myPosts.map((p) => (
            <ImageCard key={p.id} post={p} />
          ))}
        </div>
        {myPosts.length === 0 && (
          <p className="py-8 text-center text-sm text-ink-500">아직 업로드한 작품이 없어요</p>
        )}
      </section>
    </main>
  );
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-2xl bg-ink-100/60 px-2 py-3">
      <p className="text-lg font-bold">{value}</p>
      <p className="text-[11px] text-ink-500">{label}</p>
    </div>
  );
}
