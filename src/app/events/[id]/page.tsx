"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useParams } from "next/navigation";
import { collection, doc, getDoc, getDocs, query, where } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { TopBar } from "@/components/TopBar";
import { ImageCard } from "@/components/ImageCard";
import type { Event, Post } from "@/lib/types";

export default function EventDetailPage() {
  const params = useParams();
  const id = params?.id as string;
  const [event, setEvent] = useState<Event | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    (async () => {
      const evSnap = await getDoc(doc(db, "events", id));
      if (evSnap.exists()) setEvent({ id: evSnap.id, ...evSnap.data() } as Event);
      try {
        const pSnap = await getDocs(query(collection(db, "posts"), where("eventId", "==", id)));
        setPosts(pSnap.docs.map((d) => ({ id: d.id, ...d.data() }) as Post));
      } catch (e) {
        console.warn(e);
      }
      setLoading(false);
    })();
  }, [id]);

  if (loading) return <main className="p-10 text-center text-ink-500">불러오는 중...</main>;
  if (!event) return <main className="p-10 text-center text-ink-500">이벤트를 찾을 수 없습니다</main>;

  return (
    <main>
      <TopBar title={event.title} />
      <div className="relative aspect-[16/9] w-full bg-ink-100">
        {event.coverImage && (
          <Image src={event.coverImage} alt={event.title} fill className="object-cover" sizes="480px" />
        )}
      </div>
      <section className="px-4 py-5">
        <h1 className="font-serif text-2xl font-bold">{event.title}</h1>
        {event.subtitle && <p className="mt-1 text-sm text-ink-500">{event.subtitle}</p>}
        <p className="mt-4 whitespace-pre-wrap text-sm leading-relaxed text-ink-700">
          {event.description}
        </p>
      </section>
      <section className="px-4 pb-12">
        <h2 className="mb-3 text-sm font-bold">출품작</h2>
        <div className="grid grid-cols-2 gap-3">
          {posts.map((p) => (
            <ImageCard key={p.id} post={p} />
          ))}
        </div>
        {posts.length === 0 && (
          <p className="py-8 text-center text-sm text-ink-500">아직 출품작이 없습니다.</p>
        )}
      </section>
    </main>
  );
}
