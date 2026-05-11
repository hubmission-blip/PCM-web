import type { Timestamp } from "firebase/firestore";
import type { Tier } from "@/config/app.config";

export type Role = "user" | "admin";

export interface AppUser {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  provider: "google" | "apple" | "email" | "kakao";
  role: Role;
  tier: Tier;
  tierApproved: boolean;
  bio?: string;
  instagram?: string;
  website?: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface Category {
  id: string;
  name: string;
  emoji?: string;
  color?: string;
  order: number;
  active: boolean;
}

export interface ImageVariant {
  /** Cloudinary publicId, 원본은 firebase storage path */
  cloudinaryPublicId: string;
  cloudinaryUrl: string;
  originalStoragePath: string; // gs://.../originals/2026/uid/uuid.jpg
  width: number;
  height: number;
  bytes: number;
  archived: boolean; // 원본이 PC로 옮겨졌고 storage에서 삭제되었는지
}

export interface Post {
  id: string;
  title: string;
  description?: string;
  authorId: string;
  authorName: string;
  authorTier: Tier;
  categoryId: string;
  /** 메인 이미지 1 + 연관 이미지 3 (최대 4장) */
  images: ImageVariant[];
  tags: string[];
  status: "published" | "draft" | "hidden";
  /** 이벤트(초대작가전)에 묶인 경우 */
  eventId?: string | null;
  /** 매년 보관해야 하는 중요 작품 표시 (아카이브 제외) */
  archivedExempt: boolean;
  scoreSum: number;
  scoreCount: number;
  scoreAvg: number;
  awarded: boolean;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface Score {
  /** doc id = `${postId}_${userId}` */
  postId: string;
  userId: string;
  value: number; // 1-5
  createdAt: Timestamp;
}

export interface Event {
  id: string;
  title: string;
  subtitle?: string;
  description: string;
  coverImage: string;
  type: "open" | "invite_only";
  /** invite_only인 경우, 참여 가능한 사용자 uid 목록 */
  invitedUserIds?: string[];
  startAt: Timestamp;
  endAt: Timestamp;
  status: "upcoming" | "ongoing" | "ended";
  createdAt: Timestamp;
}

export interface TierRequest {
  id: string;
  userId: string;
  userName: string;
  requestedTier: "amateur" | "pro";
  reason: string;
  portfolioUrls: string[];
  status: "pending" | "approved" | "rejected";
  reviewedBy?: string;
  reviewedAt?: Timestamp;
  reviewNote?: string;
  createdAt: Timestamp;
}
