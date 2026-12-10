/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateSourdoughCycleTimeline,
  generateSourdoughForecast,
  generateStarter14DaySchedule,
  generateIcsForSourdoughEvents,
  SourdoughCalendarEvent,
} from '../src/utils/sourdoughCalendar.ts';

test('calculateSourdoughCycleTimeline - fresh refresh within optimal window', () => {
  const now = new Date('2026-10-30T12:00:00Z');
  // 12 hours ago with 72h interval
  const lastRefreshedAt = new Date('2026-10-30T00:00:00Z').toISOString();
  const timeline = calculateSourdoughCycleTimeline(lastRefreshedAt, 72, now);

  assert.equal(timeline.hoursElapsed, 12);
  assert.equal(timeline.hoursRemaining, 60);
  assert.equal(timeline.phase, 'optimal');
  assert.ok(timeline.percentElapsed < 50);
});

test('calculateSourdoughCycleTimeline - maturing phase at 50%+', () => {
  const now = new Date('2026-10-30T12:00:00Z');
  // 40 hours ago with 72h interval -> > 50%
  const lastRefreshedAt = new Date(now.getTime() - 40 * 60 * 60 * 1000).toISOString();
  const timeline = calculateSourdoughCycleTimeline(lastRefreshedAt, 72, now);

  assert.equal(timeline.phase, 'maturing');
  assert.ok(timeline.hoursRemaining > 0);
});

test('calculateSourdoughCycleTimeline - expiring and overdue phase', () => {
  const now = new Date('2026-10-30T12:00:00Z');
  // 65 hours ago with 72h interval -> ~90%
  const expiring = calculateSourdoughCycleTimeline(
    new Date(now.getTime() - 65 * 60 * 60 * 1000).toISOString(),
    72,
    now
  );
  assert.equal(expiring.phase, 'expiring');

  // 80 hours ago with 72h interval -> > 100%
  const overdue = calculateSourdoughCycleTimeline(
    new Date(now.getTime() - 80 * 60 * 60 * 1000).toISOString(),
    72,
    now
  );
  assert.equal(overdue.phase, 'overdue');
  assert.ok(overdue.hoursRemaining <= 0);
});

test('generateSourdoughForecast - generates correct sequence of future dates', () => {
  const baseIso = '2026-10-30T10:00:00.000Z';
  const forecast = generateSourdoughForecast(baseIso, 48, 3);

  assert.equal(forecast.length, 3);
  // +48h
  assert.equal(forecast[0].getTime(), new Date('2026-11-01T10:00:00.000Z').getTime());
  // +96h
  assert.equal(forecast[1].getTime(), new Date('2026-11-03T10:00:00.000Z').getTime());
  // +144h
  assert.equal(forecast[2].getTime(), new Date('2026-11-05T10:00:00.000Z').getTime());
});

test('generateStarter14DaySchedule - creates all 14 steps with correct ingredient sum', () => {
  const start = new Date('2026-11-01T10:00:00.000Z');
  const plan = generateStarter14DaySchedule(start);

  assert.equal(plan.steps.length, 14);
  assert.equal(plan.steps[0].dayNumber, 1);
  assert.equal(plan.steps[13].dayNumber, 14);
  assert.ok(plan.totalFlourGrams >= 700);
  assert.ok(plan.totalWaterGrams >= 350);
  assert.ok(plan.equipmentNeeded.length > 0);
});

test('generateIcsForSourdoughEvents - generates compliant iCalendar payload', () => {
  const sampleEvent: SourdoughCalendarEvent = {
    id: 'test-event-1',
    title: 'Rinfresco Lievito Madre',
    category: 'refresh_done',
    date: '2026-10-30T15:00:00.000Z',
    methodName: 'Pasta Madre Solida',
    doses: {
      starterGrams: 100,
      flourGrams: 100,
      waterGrams: 50,
      waterTemp: 26,
      totalGrams: 250,
    },
  };

  const ics = generateIcsForSourdoughEvents([sampleEvent], 'Test Calendario');
  assert.ok(ics.includes('BEGIN:VCALENDAR'));
  assert.ok(ics.includes('SUMMARY:Rinfresco Lievito Madre'));
  assert.ok(ics.includes('Madre 100g'));
  assert.ok(ics.includes('END:VCALENDAR'));
});
