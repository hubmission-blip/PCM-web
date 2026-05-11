"use client";

import { useEffect, useState } from "react";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from "firebase/firestore";
import toast from "react-hot-toast";
import { db } from "@/lib/firebase";
import { DEFAULT_CATEGORIES } from "@/config/app.config";
import type { Category } from "@/lib/types";

export default function AdminCategoriesPage() {
  const [cats, setCats] = useState<Category[]>([]);
  const [name, setName] = useState("");
  const [emoji, setEmoji] = useState("📷");
  const [color, setColor] = useState("#5b6bff");

  async function refresh() {
    const snap = await getDocs(query(collection(db, "categories"), orderBy("order")));
    setCats(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Category));
  }
  useEffect(() => {
    refresh();
  }, []);

  async function seed() {
    if (!confirm("기본 카테고리 8개를 추가합니다")) return;
    for (let i = 0; i < DEFAULT_CATEGORIES.length; i++) {
      const c = DEFAULT_CATEGORIES[i];
      await setDoc(doc(db, "categories", c.id), { ...c, order: i, active: true });
    }
    toast.success("기본 카테고리 등록 완료");
    refresh();
  }

  async function add() {
    if (!name) return;
    await addDoc(collection(db, "categories"), {
      name,
      emoji,
      color,
      order: cats.length,
      active: true,
      createdAt: serverTimestamp(),
    });
    setName("");
    toast.success("카테고리 추가됨");
    refresh();
  }

  async function toggle(c: Category) {
    await updateDoc(doc(db, "categories", c.id), { active: !c.active });
    refresh();
  }

  async function remove(c: Category) {
    if (!confirm(`'${c.name}' 카테고리를 삭제합니까?`)) return;
    await deleteDoc(doc(db, "categories", c.id));
    refresh();
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <h2 className="font-serif text-2xl font-bold">카테고리</h2>
        {cats.length === 0 && (
          <button onClick={seed} className="btn-outline text-xs">
            기본 카테고리 8개 추가
          </button>
        )}
      </div>

      <div className="mt-4 rounded-2xl border border-ink-300 p-4">
        <h3 className="text-sm font-bold">새 카테고리 추가</h3>
        <div className="mt-3 flex flex-wrap gap-2">
          <input className="input flex-1" placeholder="이름" value={name} onChange={(e) => setName(e.target.value)} />
          <input className="input w-20" placeholder="이모지" value={emoji} onChange={(e) => setEmoji(e.target.value)} />
          <input className="input w-28" type="color" value={color} onChange={(e) => setColor(e.target.value)} />
          <button onClick={add} className="btn-primary">추가</button>
        </div>
      </div>

      <div className="mt-6 space-y-2">
        {cats.map((c) => (
          <div key={c.id} className="flex items-center justify-between rounded-2xl border border-ink-100 px-4 py-3">
            <div className="flex items-center gap-3">
              <span className="text-xl">{c.emoji}</span>
              <span className="font-medium">{c.name}</span>
              <span className={`text-xs ${c.active ? "text-emerald-600" : "text-ink-500"}`}>
                {c.active ? "활성" : "숨김"}
              </span>
            </div>
            <div className="flex gap-2 text-xs">
              <button onClick={() => toggle(c)} className="text-brand-600 underline">
                {c.active ? "숨김" : "활성화"}
              </button>
              <button onClick={() => remove(c)} className="text-red-600 underline">
                삭제
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
