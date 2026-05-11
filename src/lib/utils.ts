import { clsx, type ClassValue } from "clsx";

export function cn(...args: ClassValue[]) {
  return clsx(args);
}

export function timeAgo(date: Date | number): string {
  const ms = typeof date === "number" ? date : date.getTime();
  const diff = Math.floor((Date.now() - ms) / 1000);
  if (diff < 60) return `${diff}초 전`;
  if (diff < 3600) return `${Math.floor(diff / 60)}분 전`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}시간 전`;
  if (diff < 604800) return `${Math.floor(diff / 86400)}일 전`;
  const d = new Date(ms);
  return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, "0")}.${String(d.getDate()).padStart(2, "0")}`;
}

export function formatScore(avg: number) {
  return avg.toFixed(1);
}
