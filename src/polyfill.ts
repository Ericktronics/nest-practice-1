/**
 * Polyfill for Node 18: crypto.randomUUID() is global in Node 19+
 * @nestjs/typeorm uses it; must run before any other imports.
 */
import { randomUUID } from 'node:crypto';
if (!globalThis.crypto) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (globalThis as any).crypto = { randomUUID };
}
