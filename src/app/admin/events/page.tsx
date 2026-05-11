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
  Timestamp,
  updateDoc,
} from "firebase/firestore";
import toast from "react-hot-toast";
import { db } from "@/lib/firebase";
import { uploadToCloudinary } from "@/lib/cloudinary";
import type { Event } from "@/lib/types";

export default function AdminEventsPage() {
  const [events, setEvents] = useState<Event[]>([]);
  const [editing, setEditing] = useState<Event | null>(null);
  const [creating, setCreating] = useState(false);

  async function refresh() {
    const snap = await getDocs(query(collection(db, "events"), orderBy("startAt", "desc")));
    setEvents(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Event));
  }
  useEffect(() => {
    refresh();
  }, []);

  return (
    <div>
      <div className="flex items-center justify-between">
        <h2 className="font-serif text-2xl font-bold">이벤트 / 전시</h2>
        <button
          onClick={() => {
            setEditing(null);
            setCreating(true);
          }}
          className="btn-primary text-sm"
        >
          + 새 이벤트
        </button>
      </div>

      <div className="mt-6 space-y-2">
        {events.map((ev) => (
          <div
            key={ev.id}
            className="flex items-center justify-between rounded-2xl border border-ink-100 p-4"
          >
            <div className="min-w-0">
              <p className="truncate font-semibold">{ev.title}</p>
              <p className="text-xs text-ink-500">
                {ev.type === "invite_only" ? "초대작가전" : "공개전"} · {ev.status}
              </p>
            </div>
            <div className="flex gap-2 text-xs">
              <button onClick={() => setEditing(ev)} className="text-brand-600 underline">
                수정
              </button>
              <button
                onClick={async () => {
                  if (!confirm("삭제하시겠습니까?")) return;
                  await deleteDoc(doc(db, "events", ev.id));
                  refresh();
                }}
                className="text-red-600 underline"
              >
                삭제
              </button>
            </div>
          </div>
        ))}
        {events.length === 0 && (
          <p className="rounded-2xl border border-dashed border-ink-300 p-8 text-center text-sm text-ink-500">
            아직 이벤트가 없어요.
          </p>
        )}
      </div>

      {(creating || editing) && (
        <EventForm
          initial={editing}
          onClose={() => {
            setCreating(false);
            setEditing(null);
          }}
          onSaved={() => {
            setCreating(false);
            setEditing(null);
            refresh();
          }}
        />
      )}
    </div>
  );
}

function EventForm({
  initial,
  onClose,
  onSaved,
}: {
  initial: Event | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [title, setTitle] = useState(initial?.title || "");
  const [subtitle, setSubtitle] = useState(initial?.subtitle || "");
  const [description, setDescription] = useState(initial?.description || "");
  const [type, setType] = useState<Event["type"]>(initial?.type || "open");
  const [coverImage, setCoverImage] = useState(initial?.coverImage || "");
  const [startAt, setStartAt] = useState(
    initial?.startAt && "toDate" in (initial.startAt as any)
      ? (initial.startAt as any).toDate().toISOString().slice(0, 16)
      : ""
  );
  const [endAt, setEndAt] = useState(
    initial?.endAt && "toDate" in (initial.endAt as any)
      ? (initial.endAt as any).toDate().toISOString().slice(0, 16)
      : ""
  );
  const [busy, setBusy] = useState(false);

  async function pickCover(file: File) {
    setBusy(true);
    try {
      const r = await uploadToCloudinary(file);
      setCoverImage(r.secureUrl);
    } finally {
      setBusy(false);
    }
  }

  async function save() {
    if (!title || !startAt || !endAt) return toast.error("제목/기간은 필수");
    const now = Date.now();
    const start = new Date(startAt).getTime();
    const end = new Date(endAt).getTime();
    const status: Event["status"] = now < start ? "upcoming" : now > end ? "ended" : "ongoing";
    const data = {
      title,
      subtitle,
      description,
      type,
      coverImage,
      startAt: Timestamp.fromMillis(start),
      endAt: Timestamp.fromMillis(end),
      status,
      updatedAt: serverTimestamp(),
    };
    if (initial) {
      await updateDoc(doc(db, "events", initial.id), data);
    } else {
      await addDoc(collection(db, "events"), { ...data, createdAt: serverTimestamp() });
    }
    toast.success("저장되었습니다");
    onSaved();
  }

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-card">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold">{initial ? "이벤트 수정" : "새 이벤트"}</h3>
          <button onClick={onClose} className="text-xs text-ink-500">닫기</button>
        </div>
        <div className="mt-4 space-y-2">
          <input className="input" placeholder="이벤트 제목" value={title} onChange={(e) => setTitle(e.target.value)} />
          <input className="input" placeholder="부제 (선택)" value={subtitle} onChange={(e) => setSubtitle(e.target.value)} />
          <textarea
            className="input min-h-[100px]"
            placeholder="설명"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-xs text-ink-500">시작</label>
              <input
                type="datetime-local"
                className="input"
                value={startAt}
                onChange={(e) => setStartAt(e.target.value)}
              />
            </div>
            <div>
              <label className="text-xs text-ink-500">종료</label>
              <input
                type="datetime-local"
                className="input"
                value={endAt}
                onChange={(e) => setEndAt(e.target.value)}
              />
            </div>
          </div>
          <div>
            <label className="text-xs text-ink-500">유형</label>
            <select
              className="input"
              value={type}
              onChange={(e) => setType(e.target.value as Event["type"])}
            >
              <option value="open">공개전 (누구나 참여)</option>
              <option value="invite_only">초대작가전 (지정 작가)</option>
            </select>
          </div>
          <div>
            <label className="text-xs text-ink-500">커버 이미지</label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) pickCover(f);
              }}
              className="input"
            />
            {coverImage && (
              <img src={coverImage} alt="" className="mt-2 h-32 w-full rounded-xl object-cover" />
            )}
          </div>
        </div>
        <button onClick={save} disabled={busy} className="btn-primary mt-6 w-full">
          {busy ? "저장 중..." : "저장"}
        </button>
      </div>
    </div>
  );
}
