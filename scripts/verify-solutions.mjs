// Runs every lesson's reference solution through its in-browser runtime and
// checks that all tests pass.
//
//   npm run build && npm start &      # or point BASE_URL at a deployment
//   node scripts/verify-solutions.mjs [courseId ...]
//
// Env: BASE_URL (default http://localhost:3000), CONCURRENCY (default 4),
//      TIMEOUT_MS per course (default 600000).
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "playwright";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const CONCURRENCY = Number(process.env.CONCURRENCY ?? 4);
const TIMEOUT = Number(process.env.TIMEOUT_MS ?? 600_000);
const root = join(new URL(".", import.meta.url).pathname, "..");
const dir = join(root, "content", "courses");

const only = process.argv.slice(2);
const ids = readdirSync(dir)
  .filter((f) => f.endsWith(".json"))
  .map((f) => f.slice(0, -5))
  .filter((id) => !only.length || only.includes(id));

const browser = await chromium.launch();
const report = {};

async function verifyCourse(id) {
  const course = JSON.parse(readFileSync(join(dir, `${id}.json`), "utf8"));
  const context = await browser.newContext();
  const page = await context.newPage();
  page.setDefaultTimeout(TIMEOUT);
  const started = Date.now();
  try {
    await page.goto(`${BASE}/${id}/lessons/${course.lessons[0].id}`);
    await page.waitForFunction(() => window.__hypercodeRunner, null, { timeout: 60_000 });
    await page.waitForSelector('[data-testid="runtime-status"][data-ready="true"]', { timeout: TIMEOUT });
    const lessons = course.lessons.map(({ id, solution, tests }) => ({ id, solution, tests }));
    const results = await page.evaluate(async (lessons) => {
      const r = window.__hypercodeRunner;
      const out = [];
      for (const l of lessons) {
        try {
          const res = await r.runTests(l.solution, l.tests);
          out.push({ id: l.id, total: res.length, failed: res.filter((t) => !t.passed) });
        } catch (e) {
          out.push({ id: l.id, total: l.tests.length, error: String(e?.message ?? e) });
        }
      }
      return out;
    }, lessons);
    const bad = results.filter((r) => r.error || r.failed.length);
    report[id] = { lessons: results.length, failing: bad, seconds: Math.round((Date.now() - started) / 1000) };
    console.log(`${bad.length ? "FAIL" : "ok  "} ${id}: ${results.length - bad.length}/${results.length} lessons pass (${report[id].seconds}s)`);
  } catch (e) {
    report[id] = { error: String(e?.message ?? e).split("\n")[0] };
    console.log(`ERR  ${id}: ${report[id].error}`);
  } finally {
    await context.close();
  }
}

const queue = [...ids];
await Promise.all(
  Array.from({ length: CONCURRENCY }, async () => {
    while (queue.length) await verifyCourse(queue.shift());
  }),
);
await browser.close();

writeFileSync(process.env.REPORT ?? join(root, "test-results.json"), JSON.stringify(report, null, 2));
const failed = Object.entries(report).filter(([, r]) => r.error || r.failing?.length);
console.log(`\n${ids.length - failed.length}/${ids.length} courses fully passing. Details in test-results.json`);
process.exit(failed.length ? 1 : 0);
