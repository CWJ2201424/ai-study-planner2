import type { CSSProperties } from 'react';

// 시험마다 지하철 노선처럼 자기 색을 갖는다. 모두 흰 글자가 또렷이 읽히는 진한 색
const COLORS = ['#0a55b0', '#0b7a3e', '#b84a00', '#7a3c9e', '#00697f', '#a8326e'];

/** 시험 번호에 맞는 노선 색을 CSS 변수 --line 으로 넘긴다 */
export function lineStyle(examId: number): CSSProperties {
  return { '--line': COLORS[(examId - 1) % COLORS.length] } as CSSProperties;
}
