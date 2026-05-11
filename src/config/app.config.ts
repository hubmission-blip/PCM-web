/**
 * 앱 전체에서 사용하는 브랜드/정책 상수.
 * 앱 이름, 색상 톤, 카테고리, 등급별 정책 모두 이 파일 한 곳에서 관리.
 */

export const APP = {
  name: "PCM",
  fullName: "Phone Camera Magazine",
  tagline: "휴대폰 한 컷이 한 페이지가 됩니다",
  description:
    "PCM(Phone Camera Magazine)은 휴대폰으로 담은 사진을 매거진처럼 감상하고, 서로 점수를 매기며, 어워드까지 이어지는 모바일 갤러리 플랫폼입니다.",
  ogImage: "/og.png",
  supportEmail: "hubmission@gmail.com",
  company: "허브엠 (HubM)",
} as const;

/** 사용자 등급 */
export const TIERS = {
  general: { label: "일반", monthlyUploadLimit: 10, canJoinInviteOnly: false },
  amateur: { label: "아마추어", monthlyUploadLimit: 30, canJoinInviteOnly: false },
  pro: { label: "프로", monthlyUploadLimit: 9999, canJoinInviteOnly: true },
  admin: { label: "관리자", monthlyUploadLimit: 9999, canJoinInviteOnly: true },
} as const;

export type Tier = keyof typeof TIERS;

/** 기본 카테고리 (관리자가 admin에서 추가 가능) */
export const DEFAULT_CATEGORIES = [
  { id: "portrait", name: "인물", emoji: "👤", color: "#FF7A7A" },
  { id: "landscape", name: "풍경", emoji: "🏞️", color: "#5BB8FF" },
  { id: "street", name: "스트리트", emoji: "🚶", color: "#A78BFA" },
  { id: "food", name: "음식", emoji: "🍜", color: "#FFB454" },
  { id: "macro", name: "접사", emoji: "🔬", color: "#34D399" },
  { id: "blackwhite", name: "흑백", emoji: "⚫", color: "#6B7280" },
  { id: "abstract", name: "추상", emoji: "🎨", color: "#F472B6" },
  { id: "documentary", name: "다큐", emoji: "📰", color: "#94A3B8" },
];

/** 점수 (5점 척도) */
export const SCORE_RANGE = { min: 1, max: 5 };

/** 어워드 자동 산정 임계값 */
export const AWARD_THRESHOLD = {
  minVotes: 10,
  minAverage: 4.0,
};

/** 사용자 가입시 기본 정책 */
export const SIGNUP_DEFAULT = {
  tier: "general" as Tier,
  tierApproved: true, // 일반은 자동 승인, 아마추어/프로는 신청시 false
};
