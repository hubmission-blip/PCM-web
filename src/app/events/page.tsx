"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { collection, getDocs, orderBy, query } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { TopBar } from "@/components/TopBar";
import type { Event } from "@/lib/types";

export default function EventsPage() {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const snap = await getDocs(query(collection(db, "events"), orderBy("startAt", "desc")));
        setEvents(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Event));
      } catch (e) {
        console.warn(e);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <main>
      <TopBar title="이벤트" />
      <section className="px-4 pt-6">
        <h1 className="font-serif text-2xl font-bold">기획 전시</h1>
        <p className="mt-1 text-xs text-ink-500">초대작가전과 테마 전시를 즐겨보세요.</p>
      </section>

      <section className="space-y-4 px-4 py-6">
        {events.map((ev) => (
          <Link
            key={ev.id}
            href={`/events/${ev.id}`}
            className="block overflow-hidden rounded-2xl bg-white shadow-card"
          >
            <div className="relative aspect-[16/9] w-full bg-ink-100">
              {ev.coverImage && (
                <Image src={ev.coverImage} alt={ev.title} fill className="object-cover" sizes="480px" />
              )}
              <span
                className={`absolute left-3 top-3 rounded-full px-2.5 py-1 text-[10px] font-bold ${
                  ev.type === "invite_only"
                    ? "bg-amber-500 text-white"
                    : "bg-brand-600 text-white"
                }`}
              >
                {ev.type === "invite_only" ? "초대작가전" : "공개전"}
              </span>
              <span
                className={`absolute right-3 top-3 rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                  ev.status === "ongoing"
                    ? "bg-emerald-500 text-white"
                    : ev.status === "upcoming"
                    ? "bg-ink-700 text-white"
                    : "bg-ink-300 text-ink-700"
                }`}
              >
                {ev.status === "ongoing" ? "진행중" : ev.status === "upcoming" ? "예정" : "종료"}
              </span>
            </div>
            <div className="p-4">
              <h3 className="font-serif text-lg font-bold">{ev.title}</h3>
              {ev.subtitle && <p className="mt-1 text-sm text-ink-500">{ev.subtitle}</p>}
            </div>
          </Link>
        ))}
        {!loading && events.length === 0 && (
          <div className="rounded-2xl border border-dashed border-ink-300 px-4 py-10 text-center text-sm text-ink-500">
            아직 등록된 이벤트가 없어요.
          </div>
        )}
      </section>
    </main>
  );
}
