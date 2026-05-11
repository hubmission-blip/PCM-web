"use client";

import { useEffect, useState } from "react";
import {
  collection,
  doc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import toast from "react-hot-toast";
import { db } from "@/lib/firebase";
import { useAuth } from "@/hooks/useAuth";
import { TIERS, type Tier } from "@/config/app.config";
import { UserBadge } from "@/components/UserBadge";
import type { AppUser, TierRequest } from "@/lib/types";

export default function AdminUsersPage() {
  const { user: admin } = useAuth();
  const [requests, setRequests] = useState<TierRequest[]>([]);
  const [users, setUsers] = useState<AppUser[]>([]);
  const [tab, setTab] = useState<"pending" | "all">("pending");

  async function refresh() {
    const [rSnap, uSnap] = await Promise.all([
      getDocs(query(collection(db, "tier_requests"), orderBy("createdAt", "desc"))),
      getDocs(query(collection(db, "users"), orderBy("createdAt", "desc"))),
    ]);
    setRequests(rSnap.docs.map((d) => ({ id: d.id, ...d.data() }) as TierRequest));
    setUsers(uSnap.docs.map((d) => d.data() as AppUser));
  }

  useEffect(() => {
    refresh();
  }, []);

  async function approve(r: TierRequest) {
    await updateDoc(doc(db, "users", r.userId), {
      tier: r.requestedTier,
      tierApproved: true,
      updatedAt: serverTimestamp(),
    });
    await updateDoc(doc(db, "tier_requests", r.id), {
      status: "approved",
      reviewedBy: admin?.uid,
      reviewedAt: serverTimestamp(),
    });
    toast.success(`${r.userName} 님을 ${TIERS[r.requestedTier].label}로 승인`);
    refresh();
  }

  async function reject(r: TierRequest, note: string) {
    await updateDoc(doc(db, "tier_requests", r.id), {
      status: "rejected",
      reviewedBy: admin?.uid,
      reviewedAt: serverTimestamp(),
      reviewNote: note,
    });
    toast.success("심사를 반려했습니다");
    refresh();
  }

  async function setTier(uid: string, t: Tier) {
    await updateDoc(doc(db, "users", uid), { tier: t, tierApproved: true, updatedAt: serverTimestamp() });
    toast.success("등급이 변경되었습니다");
    refresh();
  }

  async function toggleAdmin(u: AppUser) {
    await updateDoc(doc(db, "users", u.uid), {
      role: u.role === "admin" ? "user" : "admin",
      updatedAt: serverTimestamp(),
    });
    toast.success(u.role === "admin" ? "관리자 권한 해제" : "관리자 권한 부여");
    refresh();
  }

  const pending = requests.filter((r) => r.status === "pending");

  return (
    <div>
      <h2 className="font-serif text-2xl font-bold">사용자 / 등급 심사</h2>

      <div className="mt-4 inline-flex rounded-full bg-ink-100 p-1 text-xs">
        <button
          onClick={() => setTab("pending")}
          className={`rounded-full px-3 py-1.5 font-semibold ${tab === "pending" ? "bg-white shadow" : "text-ink-500"}`}
        >
          심사 대기 ({pending.length})
        </button>
        <button
          onClick={() => setTab("all")}
          className={`rounded-full px-3 py-1.5 font-semibold ${tab === "all" ? "bg-white shadow" : "text-ink-500"}`}
        >
          전체 회원
        </button>
      </div>

      {tab === "pending" && (
        <div className="mt-4 space-y-3">
          {pending.length === 0 && (
            <p className="rounded-2xl border border-dashed border-ink-300 p-8 text-center text-sm text-ink-500">
              대기중인 심사 신청이 없습니다.
            </p>
          )}
          {pending.map((r) => (
            <div key={r.id} className="rounded-2xl border border-ink-300 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-bold">
                    {r.userName} <span className="text-xs text-ink-500">→</span>{" "}
                    <UserBadge tier={r.requestedTier} />
                  </p>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => approve(r)} className="btn-primary text-xs">승인</button>
                  <button
                    onClick={() => {
                      const note = prompt("반려 사유 (선택):") || "";
                      reject(r, note);
                    }}
                    className="btn-outline text-xs"
                  >
                    반려
                  </button>
                </div>
              </div>
              <p className="mt-3 whitespace-pre-wrap text-sm text-ink-700">{r.reason}</p>
              {r.portfolioUrls?.length > 0 && (
                <div className="mt-2 space-y-0.5 text-xs">
                  {r.portfolioUrls.map((u, i) => (
                    <a key={i} href={u} target="_blank" rel="noreferrer" className="block text-brand-600 underline">
                      {u}
                    </a>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {tab === "all" && (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[600px] text-sm">
            <thead className="border-b border-ink-300 text-left text-xs text-ink-500">
              <tr>
                <th className="py-2">닉네임</th>
                <th>이메일</th>
                <th>등급</th>
                <th>역할</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.uid} className="border-b border-ink-100">
                  <td className="py-2">{u.displayName}</td>
                  <td className="text-xs text-ink-500">{u.email}</td>
                  <td>
                    <select
                      value={u.tier}
                      onChange={(e) => setTier(u.uid, e.target.value as Tier)}
                      className="rounded-md border border-ink-300 px-2 py-1 text-xs"
                    >
                      {Object.keys(TIERS).map((t) => (
                        <option key={t} value={t}>
                          {TIERS[t as Tier].label}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td>{u.role === "admin" ? "관리자" : "회원"}</td>
                  <td>
                    <button onClick={() => toggleAdmin(u)} className="text-xs text-brand-600 underline">
                      {u.role === "admin" ? "관리자 해제" : "관리자 지정"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
