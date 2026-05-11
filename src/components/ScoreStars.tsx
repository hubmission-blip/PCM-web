"use client";

import { useState } from "react";
import { Star } from "lucide-react";
import { doc, runTransaction, serverTimestamp } from "firebase/firestore";
import toast from "react-hot-toast";
import { db } from "@/lib/firebase";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";

interface Props {
  postId: string;
  initialMyScore?: number;
}

export function ScoreStars({ postId, initialMyScore }: Props) {
  const { user } = useAuth();
  const [my, setMy] = useState(initialMyScore || 0);
  const [hover, setHover] = useState(0);
  const [saving, setSaving] = useState(false);

  async function submit(value: number) {
    if (!user) {
      toast.error("로그인이 필요합니다");
      return;
    }
    setSaving(true);
    try {
      const scoreRef = doc(db, "scores", `${postId}_${user.uid}`);
      const postRef = doc(db, "posts", postId);
      await runTransaction(db, async (tx) => {
        const sSnap = await tx.get(scoreRef);
        const pSnap = await tx.get(postRef);
        if (!pSnap.exists()) throw new Error("작품을 찾을 수 없습니다");
        const post = pSnap.data();
        let { scoreSum = 0, scoreCount = 0 } = post as any;
        if (sSnap.exists()) {
          const prev = sSnap.data().value as number;
          scoreSum = scoreSum - prev + value;
        } else {
          scoreSum += value;
          scoreCount += 1;
        }
        const avg = scoreCount > 0 ? scoreSum / scoreCount : 0;
        tx.set(scoreRef, {
          postId,
          userId: user.uid,
          value,
          createdAt: serverTimestamp(),
        });
        tx.update(postRef, { scoreSum, scoreCount, scoreAvg: avg });
      });
      setMy(value);
      toast.success("점수가 반영되었습니다");
    } catch (e: any) {
      toast.error(e.message || "점수 저장 실패");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((i) => {
        const filled = (hover || my) >= i;
        return (
          <button
            key={i}
            disabled={saving}
            onMouseEnter={() => setHover(i)}
            onMouseLeave={() => setHover(0)}
            onClick={() => submit(i)}
            aria-label={`${i}점`}
            className="p-1"
          >
            <Star
              size={28}
              className={cn(
                "transition",
                filled ? "fill-amber-400 stroke-amber-400" : "stroke-ink-300"
              )}
            />
          </button>
        );
      })}
    </div>
  );
}
