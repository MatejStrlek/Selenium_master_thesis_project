import 'dotenv/config';

export const baseURL = process.env.BASE_URL ?? 'http://localhost:8081';

/** Every explicit wait and page load; the Playwright benchmark config uses the same value. */
export const DEFAULT_TIMEOUT = 10_000;
