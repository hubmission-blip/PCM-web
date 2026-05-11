"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { addDoc, collection, getDocs, orderBy, query, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/hooks/useAuth";
import { TopBar } from "@/components/TopBar";
import { UploadDropzone, type UploadedImage } from "@/components/UploadDropzone";
import { DEFAULT_CATEGORIES } from "@/config/app.config";
import type { Category } from "@/lib/types";

export default function UploadPage() {
  const router = useRouter();
  const { user, profile, loading } = useAuth();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [tags, setTags] = useState("");
  const [categoryId, setCategoryId] = useState<string>("");
  const [images, setImages] = useState<UploadedImage[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [user, loading, router]);

  useEffect(() => {
    (async () => {
      const snap = await getDocs(query(collection(db, "categories"), orderBy("order")));
      const cats = snap.empty
        ? DEFAULT_CATEGORIES.map((c, i) => ({ ...c, order: i, active: true } as Category))
        : (snap.docs.map((d) => ({ id: d.id, ...d.data() })) as Category[]);
      setCategories(cats);
      if (cats.length > 0 && !categoryId) setCategoryId(cats[0].id);
    })();
  }, []);

  async function submit() {
    if (!user || !profile) return;
    if (!title || images.length === 0 || !categoryId)
      return toast.error("제목, 이미지, 카테고리는 필수입니다");
    setSubmitting(true);
    try {
      const docRef = await addDoc(collection(db, "posts"), {
        title,
        description,
        authorId: user.uid,
        authorName: profile.displayName,
        authorTier: profile.tier,
        categoryId,
        images,
        tags: tags.split(",").map((s) => s.trim()).filter(Boolean),
        status: "published",
        archivedExempt: false,
        scoreSum: 0,
        scoreCount: 0,
        scoreAvg: 0,
        awarded: false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      toast.success("작품이 게시되었습니다");
      router.push(`/gallery/${docRef.id}`);
    } catch (e: any) {
      toast.error(e.message || "업로드 실패");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main>
      <TopBar title="작품 업로드" />
      <div className="px-4 py-6">
        <UploadDropzone max={4} onChange={setImages} />

        <div className="mt-6 space-y-3">
          <input
            className="input"
            placeholder="작품 제목"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <textarea
            className="input min-h-[100px]"
            placeholder="작품 설명 / 스토리 (선택)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <input
            className="input"
            placeholder="태그 (쉼표로 구분, 예: 노을, 부산, 모노톤)"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
          />

          <div>
            <label className="mb-1 block text-xs font-semibold text-ink-700">카테고리</label>
            <select className="input" value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.emoji} {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <button onClick={submit} disabled={submitting} className="btn-primary mt-8 w-full">
          {submitting ? "게시 중..." : "작품 게시하기"}
        </button>
      </div>
    </main>
  );
}
