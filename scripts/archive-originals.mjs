#!/usr/bin/env node
/**
 * 연단위 원본 이미지 아카이브 스크립트.
 *
 * 사용법:
 *   node scripts/archive-originals.mjs --year 2025 --output ./archive/2025 [--dry]
 *
 * 동작:
 *   1) Firebase Storage에서 originals/{year}/ 폴더의 모든 파일 나열
 *   2) 각 파일을 로컬 --output 폴더로 다운로드
 *   3) Firestore posts 중 archivedExempt=true 인 작품의 원본은 제외
 *   4) 다운로드 성공시 Storage에서 해당 객체 삭제, posts.images[].archived = true 갱신
 *   --dry 옵션을 주면 다운로드/삭제 없이 시뮬레이션만 수행.
 *
 * 사전 준비:
 *   - service-account.json 파일을 프로젝트 루트에 두거나 GOOGLE_APPLICATION_CREDENTIALS 환경변수 설정
 *   - 또는 .env.local 의 FIREBASE_ADMIN_* 값을 사용
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import admin from "firebase-admin";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function parseArgs() {
  const args = process.argv.slice(2);
  const get = (k) => {
    const i = args.indexOf(`--${k}`);
    return i >= 0 ? args[i + 1] : undefined;
  };
  return {
    year: get("year") || String(new Date().getFullYear() - 1),
    output: get("output") || `./archive/${get("year") || new Date().getFullYear() - 1}`,
    dry: args.includes("--dry"),
  };
}

function initAdmin() {
  if (admin.apps.length) return;
  const saPath = path.join(process.cwd(), "service-account.json");
  if (fs.existsSync(saPath)) {
    admin.initializeApp({
      credential: admin.credential.cert(JSON.parse(fs.readFileSync(saPath, "utf8"))),
      storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
    });
    return;
  }
  admin.initializeApp({
    credential: admin.credential.cert({
      projectId: process.env.FIREBASE_ADMIN_PROJECT_ID,
      clientEmail: process.env.FIREBASE_ADMIN_CLIENT_EMAIL,
      privateKey: (process.env.FIREBASE_ADMIN_PRIVATE_KEY || "").replace(/\\n/g, "\n"),
    }),
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  });
}

async function main() {
  const { year, output, dry } = parseArgs();
  console.log(`▶ 아카이브 시작 — year=${year}, output=${output}, dry=${dry}`);
  initAdmin();
  const bucket = admin.storage().bucket();
  const db = admin.firestore();

  if (!dry) fs.mkdirSync(output, { recursive: true });

  // 영구 보존 표시된 작품들의 원본 path 목록
  const exemptSnap = await db.collection("posts").where("archivedExempt", "==", true).get();
  const exemptPaths = new Set();
  exemptSnap.forEach((d) => {
    (d.data().images || []).forEach((img) => exemptPaths.add(img.originalStoragePath));
  });
  console.log(`▶ 영구 보존 ${exemptPaths.size}개 제외`);

  const [files] = await bucket.getFiles({ prefix: `originals/${year}/` });
  console.log(`▶ 대상 파일 ${files.length}개`);

  let downloaded = 0;
  let deleted = 0;
  for (const file of files) {
    if (exemptPaths.has(file.name)) {
      console.log(`  · skip(exempt) ${file.name}`);
      continue;
    }
    const localPath = path.join(output, file.name.replace(`originals/${year}/`, ""));
    if (!dry) {
      fs.mkdirSync(path.dirname(localPath), { recursive: true });
      await file.download({ destination: localPath });
      downloaded++;
      await file.delete();
      deleted++;
    }
    console.log(`  ✓ ${file.name} → ${localPath}`);
  }

  // Firestore 메타: archived=true 처리
  if (!dry) {
    const yearStart = new Date(`${year}-01-01`);
    const yearEnd = new Date(`${Number(year) + 1}-01-01`);
    const postsSnap = await db
      .collection("posts")
      .where("createdAt", ">=", admin.firestore.Timestamp.fromDate(yearStart))
      .where("createdAt", "<", admin.firestore.Timestamp.fromDate(yearEnd))
      .get();
    const batch = db.batch();
    let touched = 0;
    postsSnap.forEach((d) => {
      const data = d.data();
      if (data.archivedExempt) return;
      const images = (data.images || []).map((im) => ({ ...im, archived: true }));
      batch.update(d.ref, { images });
      touched++;
    });
    await batch.commit();
    console.log(`▶ posts ${touched}건 메타 갱신 (archived=true)`);
  }

  console.log(`✅ 완료 — 다운로드 ${downloaded}, 삭제 ${deleted} (dry=${dry})`);
}

main().catch((e) => {
  console.error("❌ 실패:", e);
  process.exit(1);
});
