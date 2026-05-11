/**
 * Firebase Cloud Functions (Node 20).
 *
 * 포함된 트리거:
 *  1) onScoreWrite — 점수 작성/수정 시 posts/{postId} 의 scoreAvg 자동 재계산
 *  2) computeAwards — 매월 1일 자정에 어워드 자동 산정 (스케줄러)
 *  3) markExpiredEvents — 매시간 이벤트 status 자동 갱신
 */

import { onDocumentWritten } from "firebase-functions/v2/firestore";
import { onSchedule } from "firebase-functions/v2/scheduler";
import * as admin from "firebase-admin";

admin.initializeApp();
const db = admin.firestore();

// --- 1) 점수 변경 시 평균 자동 갱신 ---
export const onScoreWrite = onDocumentWritten("scores/{scoreId}", async (event) => {
  const after = event.data?.after.data();
  const before = event.data?.before.data();
  const postId = (after?.postId || before?.postId) as string | undefined;
  if (!postId) return;

  const scoresSnap = await db.collection("scores").where("postId", "==", postId).get();
  let sum = 0;
  scoresSnap.forEach((d) => (sum += (d.data().value as number) || 0));
  const count = scoresSnap.size;
  const avg = count > 0 ? sum / count : 0;

  await db.collection("posts").doc(postId).update({
    scoreSum: sum,
    scoreCount: count,
    scoreAvg: avg,
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  });
});

// --- 2) 어워드 자동 산정 (매월 1일 02:00 KST) ---
export const computeAwards = onSchedule(
  { schedule: "0 2 1 * *", timeZone: "Asia/Seoul" },
  async () => {
    const minVotes = 10;
    const minAvg = 4.0;

    const lastMonthStart = new Date();
    lastMonthStart.setDate(1);
    lastMonthStart.setMonth(lastMonthStart.getMonth() - 1);
    lastMonthStart.setHours(0, 0, 0, 0);

    const lastMonthEnd = new Date();
    lastMonthEnd.setDate(1);
    lastMonthEnd.setHours(0, 0, 0, 0);

    const snap = await db
      .collection("posts")
      .where("createdAt", ">=", admin.firestore.Timestamp.fromDate(lastMonthStart))
      .where("createdAt", "<", admin.firestore.Timestamp.fromDate(lastMonthEnd))
      .get();

    let count = 0;
    const batch = db.batch();
    snap.forEach((d) => {
      const data = d.data();
      if ((data.scoreCount || 0) >= minVotes && (data.scoreAvg || 0) >= minAvg) {
        batch.update(d.ref, { awarded: true });
        count++;
      }
    });
    await batch.commit();
    console.log(`어워드 ${count}건 지정 완료`);
  }
);

// --- 3) 이벤트 상태 자동 갱신 (매시간) ---
export const markExpiredEvents = onSchedule({ schedule: "every 1 hours" }, async () => {
  const now = admin.firestore.Timestamp.now();
  const snap = await db.collection("events").get();
  const batch = db.batch();
  snap.forEach((d) => {
    const e = d.data();
    let status: "upcoming" | "ongoing" | "ended" = "upcoming";
    if (now.toMillis() < e.startAt.toMillis()) status = "upcoming";
    else if (now.toMillis() > e.endAt.toMillis()) status = "ended";
    else status = "ongoing";
    if (e.status !== status) batch.update(d.ref, { status });
  });
  await batch.commit();
});
