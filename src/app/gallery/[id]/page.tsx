"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { collection, doc, getDoc, getDocs, limit, query, where } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { TopBar } from "@/components/TopBar";
import { ScoreStars } from "@/components/ScoreStars";
import { UserBadge } from "@/components/UserBadge";
import { cldUrl } from "@/lib/cloudinary";
import { formatScore, timeAgo } from "@/lib/utils";
import type { Post } from "@/lib/types";

export default function PostDetailPage() {
  const params = useParams();
  const id = params?.id as string;
  const [post, setPost] = useState<Post | null>(null);
  const [related, setRelated] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    (async () => {
      const snap = await getDoc(doc(db, "posts", id));
      if (snap.exists()) {
        const p = { id: snap.id, ...snap.data() } as Post;
        setPost(p);
        // 같은 카테고리의 최근 작품 3개
        try {
          const rSnap = await getDocs(
            query(
              collection(db, "posts"),
              where("categoryId", "==", p.categoryId),
              where("status", "==", "published"),
              limit(6)
            )
          );
          const rs = rSnap.docs
            .map((d) => ({ id: d.id, ...d.data() }) as Post)
            .filter((x) => x.id !== p.id)
            .slice(0, 3);
          setRelated(rs);
        } catch (e) {
          console.warn(e);
        }
      }
      setLoading(false);
    })();
  }, [id]);

  if (loading) return <main className="p-10 text-center text-ink-500">불러오는 중...</main>;
  if (!post) return <main className="p-10 text-center text-ink-500">작품을 찾을 수 없습니다</main>;

  const main = post.images[0];
  const subImages = post.images.slice(1, 4); // 연관 이미지 최대 3장
  const mainSrc = main ? cldUrl(main.cloudinaryPublicId, { w: 1600 }) : "";

  return (
    <main className="pb-12">
      <TopBar title="작품" />

      {/* 메인 이미지 */}
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-ink-100">
        {mainSrc && (
          <Image src={mainSrc} alt={post.title} fill priority className="object-contain" sizes="100vw" />
        )}
        {post.awarded && (
          <span className="absolute left-3 top-3 rounded-full bg-amber-500 px-3 py-1 text-xs font-bold text-white shadow">
            🏆 AWARD
          </span>
        )}
      </div>

      {/* 정보 */}
      <section className="px-4 pt-5">
        <h1 className="font-serif text-2xl font-bold leading-tight">{post.title}</h1>
        <div className="mt-2 flex items-center gap-2 text-sm text-ink-500">
          <span>{post.authorName}</span>
          <UserBadge tier={post.authorTier} />
          <span>·</span>
          <span>
            {post.createdAt && "toDate" in (post.createdAt as any)
              ? timeAgo((post.createdAt as any).toDate())
              : ""}
          </span>
        </div>
        {post.description && (
          <p className="mt-4 whitespace-pre-wrap text-sm leading-relaxed text-ink-700">
            {post.description}
          </p>
        )}
        {post.tags?.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {post.tags.map((t) => (
              <span key={t} className="chip">#{t}</span>
            ))}
          </div>
        )}
      </section>

      {/* 점수 */}
      <section className="mx-4 mt-6 rounded-2xl bg-ink-100/60 p-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-ink-500">현재 평점</p>
            <p className="text-2xl font-bold">
              ⭐ {formatScore(post.scoreAvg || 0)}{" "}
              <span className="text-xs font-normal text-ink-500">({post.scoreCount}명)</span>
            </p>
          </div>
        </div>
        <div className="mt-3">
          <p className="mb-1 text-xs text-ink-500">이 작품에 점수를 매겨보세요</p>
          <ScoreStars postId={post.id} />
        </div>
      </section>

      {/* 연관 이미지 (같은 작가의 다른 작품 or 같은 카테고리) */}
      {subImages.length > 0 && (
        <section className="mt-8 px-4">
          <h2 className="mb-2 text-sm font-bold">📷 연관 이미지</h2>
          <div className="grid grid-cols-3 gap-2">
            {subImages.map((img, i) => (
              <div key={i} className="relative aspect-square overflow-hidden rounded-xl bg-ink-100">
                <Image
                  src={cldUrl(img.cloudinaryPublicId, { w: 400, crop: "fill" })}
                  alt=""
                  fill
                  sizes="33vw"
                  className="object-cover"
                />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 같은 카테고리 추천 */}
      {related.length > 0 && (
        <section className="mt-8 px-4">
          <h2 className="mb-2 text-sm font-bold">🔁 이 카테고리 다른 작품</h2>
          <div className="grid grid-cols-3 gap-2">
            {related.map((r) => {
              const im = r.images?.[0];
              return (
                <Link
                  key={r.id}
                  href={`/gallery/${r.id}`}
                  className="relative aspect-square overflow-hidden rounded-xl bg-ink-100"
                >
                  {im && (
                    <Image
                      src={cldUrl(im.cloudinaryPublicId, { w: 400, crop: "fill" })}
                      alt={r.title}
                      fill
                      sizes="33vw"
                      className="object-cover"
                    />
                  )}
                </Link>
              );
            })}
          </div>
        </section>
      )}
    </main>
  );
}
