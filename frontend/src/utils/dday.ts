/** 'YYYY-MM-DD' 를 내 컴퓨터 시각의 자정으로 바꾼다. new Date('2026-12-01') 은 UTC 자정이라 하루가 어긋날 수 있다. */
export function parseDate(text: string): Date {
  const [y, m, d] = text.split('-').map(Number);
  return new Date(y, m - 1, d);
}

/** 시험까지 남은 날 수. 오늘이면 0, 지났으면 음수. */
export function calcDday(target: string, now: Date = new Date()): number {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()); // 시·분·초를 버린 오늘 0시
  // round: 서머타임이 있는 나라에서는 하루가 23·25시간일 수 있어 나눈 값이 딱 떨어지지 않는다
  return Math.round((parseDate(target).getTime() - today.getTime()) / 86_400_000);
}

export function formatDday(diff: number): string {
  if (diff === 0) return 'D-Day 🔥';
  return diff > 0 ? `D-${diff}` : `D+${-diff}`;
}

/** 시험이 코앞인지: D-7 부터 D-Day 까지. 지난 시험은 아니다. */
export function isUrgent(diff: number): boolean {
  return diff >= 0 && diff <= 7;
}

export function describeDday(diff: number): string {
  if (diff === 0) return '오늘이 시험날이에요. 아는 것부터 차분히!';
  return diff > 0 ? `시험까지 ${diff}일 남았어요` : `시험이 ${-diff}일 지났어요`;
}

/** 12월 29일 (화). withYear 를 켜면 앞에 2026년을 붙인다. */
export function formatDate(text: string, withYear = false): string {
  return parseDate(text).toLocaleDateString('ko-KR', {
    year: withYear ? 'numeric' : undefined,
    month: 'long',
    day: 'numeric',
    weekday: 'short',
  });
}

/** Date 를 'YYYY-MM-DD' 로 바꾼다 (내 컴퓨터 시각 기준) */
export function toDateText(date: Date): string {
  const two = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`;
}
