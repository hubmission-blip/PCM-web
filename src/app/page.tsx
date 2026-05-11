"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { collection, getDocs, limit, orderBy, query, where } from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { Post, Category } from "@/lib/types";
import { TopBar } from "@/components/TopBar";
import { ImageCard } from "@/components/ImageCard";
import { CategoryChips } from "@/components/CategoryChips";
import { DEFAULT_CATEGORIES } from "@/config/app.config";

export default function HomePage() {
  const [latest, setLatest] = useState<Post[]>([]);
  const [best, setBest] = useState<Post[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCat, setSelectedCat] = useState<string | undefined>(undefined);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      if (!db) return;
      try {
        // 카테고리: Firestore에 있으면 그것을, 없으면 디폴트 사용
        const cSnap = await getDocs(query(collection(db, "categories"), orderBy("order")));
        const cats: Category[] = cSnap.empty
          ? DEFAULT_CATEGORIES.map((c, i) => ({ ...c, order: i, active: true } as Category))
          : (cSnap.docs.map((d) => ({ id: d.id, ...d.data() })) as Category[]);
        setCategories(cats);

        const latestQ = query(
          collection(db, "posts"),
          where("status", "==", "published"),
          orderBy("createdAt", "desc"),
          limit(8)
        );
        const bestQ = query(
          collection(db, "posts"),
          where("status", "==", "published"),
          orderBy("scoreAvg", "desc"),
          limit(6)
        );
        const [lSnap, bSnap] = await Promise.all([getDocs(latestQ), getDocs(bestQ)]);
        setLatest(lSnap.docs.map((d) => ({ id: d.id, ...d.data() }) as Post));
        setBest(bSnap.docs.map((d) => ({ id: d.id, ...d.data() }) as Post));
      } catch (e) {
        console.warn("Firestore 인덱스 또는 데이터 부재 — 빈 화면 표시", e);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const filteredLatest = selectedCat ? latest.filter((p) => p.categoryId === selectedCat) : latest;

  return (
    <main>
      <TopBar />

      {/* 히어로 */}
      <section className="px-4 py-6">
        <h1 className="font-serif text-3xl font-bold leading-tight">오늘의 한 컷</h1>
        <p className="mt-1 text-sm text-ink-500">
          휴대폰으로 담은 진심을 공유하고, 서로의 시선에 점수를 매겨봐요.
        </p>
      </section>

      {/* 카테고리 */}
      <CategoryChips categories={categories} selectedId={selectedCat} onSelect={setSelectedCat} />

      {/* 베스트 */}
      <section className="mt-4 px-4">
        <div className="mb-2 flex items-end justify-between">
          <h2 className="text-lg font-bold">⭐ 베스트</h2>
          <Link href="/gallery?sort=best" className="text-xs font-medium text-brand-600">
            전체 보기
          </Link>
        </div>
        <div className="no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4 pb-2">
          {best.map((p) => (
            <div key={p.id} className="w-[60%] flex-shrink-0">
              <ImageCard post={p} />
            </div>
          ))}
          {!loading && best.length === 0 && (
            <EmptyState label="아직 베스트 작품이 없어요" />
          )}
        </div>
      </section>

      {/* 최신 */}
      <section className="mt-6 px-4">
        <div className="mb-3 flex items-end justify-between">
          <h2 className="text-lg font-bold">🆕 최신 작품</h2>
          <Link href="/gallery" className="text-xs font-medium text-brand-600">
            전체 보기
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {filteredLatest.map((p) => (
            <ImageCard key={p.id} post={p} />
          ))}
        </div>
        {!loading && filteredLatest.length === 0 && (
          <EmptyState label="아직 게시된 작품이 없어요. 첫 작품을 올려보세요!" />
        )}
      </section>
    </main>
  );
}

function EmptyState({ label }: { label: string }) {
  return (
    <div className="my-6 rounded-2xl border border-dashed border-ink-300 px-4 py-10 text-center text-sm text-ink-500">
      {label}
    </div>
  );
}
