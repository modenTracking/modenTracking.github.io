import type { CourseKind } from "@/core/types";

export const BRAND = {
  /** 화면 표기 — 모동숲식 한글 브랜드 */
  name: "모두의 하이킹",
  nameEn: "moden hiking",
  /** 메인 슬로건 */
  slogan: "모두함께걸어요",
  tagline: "모두함께걸어요 · 모두의 하이킹",
  fileSlug: "moden-hiking",
  shareHint: "MP4를 만든 뒤 X · 페이스북 · 인스타로 공유해 보세요.",
} as const;

export const COURSE_KIND_LABEL: Record<CourseKind, string> = {
  hiking: "하이킹",
  drive: "드라이브",
};

export const SNS_TARGETS = [
  {
    id: "twitter",
    label: "X",
    webUrl: "https://twitter.com/intent/tweet",
  },
  {
    id: "facebook",
    label: "페이스북",
    webUrl: "https://www.facebook.com/sharer/sharer.php",
  },
  {
    id: "instagram",
    label: "인스타",
    webUrl: "https://www.instagram.com/",
  },
] as const;

export type SnsTargetId = (typeof SNS_TARGETS)[number]["id"];
