import assert from 'node:assert/strict';
import { test } from 'node:test';
import { calcDday, formatDday, isUrgent } from '../src/utils/dday.ts';

const noon = new Date(2026, 11, 29, 12, 0); // 2026-12-29 낮 12시
const dday = (date: string, now = noon) => formatDday(calcDday(date, now));

test('오늘 날짜 → D-Day', () => assert.equal(dday('2026-12-29'), 'D-Day 🔥'));
test('내일 날짜 → D-1', () => assert.equal(dday('2026-12-30'), 'D-1'));
test('어제 날짜 → D+1', () => assert.equal(dday('2026-12-28'), 'D+1'));
test('밤 11시 59분에 내일 날짜 → D-1', () => assert.equal(dday('2026-12-30', new Date(2026, 11, 29, 23, 59)), 'D-1'));
test('새벽 0시 1분에 오늘 날짜 → D-Day', () => assert.equal(dday('2026-12-29', new Date(2026, 11, 29, 0, 1)), 'D-Day 🔥'));
test('해를 넘기는 날짜 → D-85', () => assert.equal(dday('2027-03-24'), 'D-85'));
test('D-7 부터 D-Day 까지만 점멸', () => assert.deepEqual([8, 7, 1, 0, -1].map(isUrgent), [false, true, true, true, false]));
