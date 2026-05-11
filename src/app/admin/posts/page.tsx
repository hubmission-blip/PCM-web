"use client";

import { useEffect, useState } from "react";
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from "firebase/firestore";
import toast from "react-hot-toast";
import { db } from "@/lib/firebase";
import { cldUrl } from "@/lib/cloudinary";
import { formatScore } from "@/lib/utils";
import type { Post } from "@/lib/types";

export default function AdminPostsPage() {
  const [posts, setPosts] = useState<Post[]>([]);

  async function refresh() {
    const snap = await getDocs(query(collection(db, "posts"), orderBy("createdAt", "desc"), limit(100)));
    setPosts(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Post));
  }
  useEffect(() => {
    refresh();
  }, []);

  async function toggleArchiveExempt(p: Post) {
    await updateDoc(doc(db, "posts", p.id), {
      archivedExempt: !p.archivedExempt,
      updatedAt: serverTimestamp(),
    });
    toast.success(p.archivedExempt ? "원본 보존 해제" : "원본 영구 보존 표시");
    refresh();
  }

  async function toggleAward(p: Post) {
    await updateDoc(doc(db, "posts", p.id), {
      awarded: !p.awarded,
      updatedAt: serverTimestamp(),
    });
    toast.success(p.awarded ? "어워드 취소" : "어워드 지정");
    refresh();
  }

  async function setStatus(p: Post, status: Post["status"]) {
    await updateDoc(doc(db, "posts", p.id), { status, updatedAt: serverTimestamp() });
    refresh();
  }

  async function remove(p: Post) {
    if (!confirm(`'${p.title}' 작품을 삭제합니까?`)) return;
    await deleteDoc(doc(db, "posts", p.id));
    refresh();
  }

  return (
    <div>
      <h2 className="font-serif text-2xl font-bold">작품 관리</h2>
      <p className="mt-1 text-sm text-ink-500">어워드 지정, 원본 영구보존, 숨김/공개 처리.</p>

      <div className="mt-6 overflow-x-auto">
        <table className="w-full min-w-[800px] text-sm">
          <thead className="border-b border-ink-300 text-left text-xs text-ink-500">
            <tr>
              <th className="py-2">미리보기</th>
              <th>제목 / 작가</th>
              <th>점수</th>
              <th>상태</th>
              <th>옵션</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {posts.map((p) => {
              const im = p.images?.[0];
              return (
                <tr key={p.id} className="border-b border-ink-100">
                  <td className="py-2">
                    {im && (
                      <img
                        src={cldUrl(im.cloudinaryPublicId, { w: 80, h: 80, crop: "fill" })}
                        alt=""
                        className="h-12 w-12 rounded-lg object-cover"
                      />
                    )}
                  </td>
                  <td>
                    <p className="font-medium">{p.title}</p>
                    <p className="text-xs text-ink-500">{p.authorName}</p>
                  </td>
                  <td>
                    {formatScore(p.scoreAvg || 0)} ({p.scoreCount})
                  </td>
                  <td>
                    <select
                      value={p.status}
                      onChange={(e) => setStatus(p, e.target.value as Post["status"])}
                      className="rounded-md border border-ink-300 px-2 py-1 text-xs"
                    >
                      <option value="published">공개</option>
                      <option value="draft">초안</option>
                      <option value="hidden">숨김</option>
                    </select>
                  </td>
                  <td className="space-x-2 text-xs">
                    <button onClick={() => toggleAward(p)} className="text-amber-600 underline">
                      {p.awarded ? "어워드해제" : "어워드"}
                    </button>
                    <button onClick={() => toggleArchiveExempt(p)} className="text-emerald-600 underline">
                      {p.archivedExempt ? "보존해제" : "영구보존"}
                    </button>
                  </td>
                  <td>
                    <button onClick={() => remove(p)} className="text-xs text-red-600 underline">
                      삭제
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {posts.length === 0 && (
          <p className="my-10 text-center text-sm text-ink-500">작품이 없습니다.</p>
        )}
      </div>
    </div>
  );
}
