"use client";

import { useEffect, useState } from "react";
import { collection, getDocs, limit, orderBy, query, where } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { TopBar } from "@/components/TopBar";
import { CategoryChips } from "@/components/CategoryChips";
import { ImageCard } from "@/components/ImageCard";
import { DEFAULT_CATEGORIES } from "@/config/app.config";
import type { Category, Post } from "@/lib/types";

export default function GalleryPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [selected, setSelected] = useState<string | undefined>();
  const [sort, setSort] = useState<"latest" | "best">("latest");
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const snap = await getDocs(query(collection(db, "categories"), orderBy("order")));
      const cats = snap.empty
        ? DEFAULT_CATEGORIES.map((c, i) => ({ ...c, order: i, active: true } as Category))
        : (snap.docs.map((d) => ({ id: d.id, ...d.data() })) as Category[]);
      setCategories(cats);
    })();
  }, []);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        let q;
        const orderField = sort === "best" ? "scoreAvg" : "createdAt";
        if (selected) {
          q = query(
            collection(db, "posts"),
            where("status", "==", "published"),
            where("categoryId", "==", selected),
            orderBy(orderField, "desc"),
            limit(40)
          );
        } else {
          q = query(
            collection(db, "posts"),
            where("status", "==", "published"),
            orderBy(orderField, "desc"),
            limit(40)
          );
        }
        const snap = await getDocs(q);
        setPosts(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Post));
      } catch (e) {
        console.warn(e);
        setPosts([]);
      } finally {
        setLoading(false);
      }
    })();
  }, [selected, sort]);

  return (
    <main>
      <TopBar title="갤러리" />

      <div className="px-4 pt-4">
        <h1 className="font-serif text-2xl font-bold">매거진 갤러리</h1>
        <p className="mt-1 text-xs text-ink-500">카테고리와 정렬을 선택해 작품을 감상해보세요.</p>
      </div>

      <CategoryChips categories={categories} selectedId={selected} onSelect={setSelected} />

      <div className="px-4 pb-2 pt-1">
        <div className="inline-flex rounded-full bg-ink-100 p-1 text-xs">
          {(["latest", "best"] as const).map((s) => (
            <button
              key={s}
              onClick={() => setSort(s)}
              className={`rounded-full px-3 py-1 font-semibold transition ${
                sort === s ? "bg-white text-ink-900 shadow" : "text-ink-500"
              }`}
            >
              {s === "latest" ? "최신순" : "베스트순"}
            </button>
          ))}
        </div>
      </div>

      <section className="px-4 pb-10">
        <div className="grid grid-cols-2 gap-3">
          {posts.map((p) => (
            <ImageCard key={p.id} post={p} />
          ))}
        </div>
        {!loading && posts.length === 0 && (
          <div className="my-10 rounded-2xl border border-dashed border-ink-300 px-4 py-10 text-center text-sm text-ink-500">
            해당 조건의 작품이 아직 없어요.
          </div>
        )}
      </section>
    </main>
  );
}
