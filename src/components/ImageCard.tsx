"use client";

import Link from "next/link";
import Image from "next/image";
import { Star } from "lucide-react";
import type { Post } from "@/lib/types";
import { cldUrl } from "@/lib/cloudinary";
import { TIERS } from "@/config/app.config";
import { formatScore } from "@/lib/utils";

export function ImageCard({ post, size = "md" }: { post: Post; size?: "sm" | "md" | "lg" }) {
  const main = post.images[0];
  const w = size === "sm" ? 400 : size === "lg" ? 1200 : 800;
  const src = main?.cloudinaryPublicId
    ? cldUrl(main.cloudinaryPublicId, { w, crop: "fill" })
    : main?.cloudinaryUrl;

  return (
    <Link
      href={`/gallery/${post.id}`}
      className="group relative block overflow-hidden rounded-2xl bg-ink-100 shadow-card"
    >
      <div className="relative aspect-[4/5] w-full">
        {src && (
          <Image
            src={src}
            alt={post.title}
            fill
            sizes="(max-width: 480px) 100vw, 480px"
            className="object-cover transition group-hover:scale-[1.02]"
          />
        )}
        {post.awarded && (
          <span className="absolute left-3 top-3 rounded-full bg-amber-500 px-2.5 py-1 text-[10px] font-bold text-white shadow">
            AWARD
          </span>
        )}
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-3 text-white">
          <h3 className="line-clamp-1 text-sm font-semibold">{post.title}</h3>
          <div className="mt-0.5 flex items-center justify-between text-[11px] opacity-90">
            <span>
              {post.authorName} · <span className="opacity-80">{TIERS[post.authorTier]?.label}</span>
            </span>
            <span className="inline-flex items-center gap-0.5">
              <Star size={12} className="fill-amber-300 stroke-amber-300" />
              {formatScore(post.scoreAvg || 0)}
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
