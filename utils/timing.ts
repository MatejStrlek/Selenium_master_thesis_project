import * as fs from 'fs';

/**
 * Splits each test's time into session (getting a browser), login, close and
 * body (the rest, including the test's own hooks). One JSON line per test is
 * appended to TIMING_FILE; without that variable nothing is written.
 */
type Phase = 'session' | 'login' | 'close';

let title = '';
let start = 0;
let phases = { session: 0, login: 0, close: 0 };

export async function timed<T>(phase: Phase, action: () => Promise<T>): Promise<T> {
  const t = performance.now();
  try {
    return await action();
  } finally {
    phases[phase] += performance.now() - t;
  }
}

export function startTest(testTitle: string): void {
  title = testTitle;
  phases = { session: 0, login: 0, close: 0 };
  start = performance.now();
}

export function finishTest(): void {
  if (!process.env.TIMING_FILE) return;
  const total = performance.now() - start;
  const body = total - phases.session - phases.login - phases.close;
  fs.appendFileSync(process.env.TIMING_FILE, JSON.stringify({ test: title, ...phases, body, total }) + '\n');
}
