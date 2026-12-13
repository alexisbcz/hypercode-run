/**
 * postgresql runtime.
 *
 * Recovered from the production bundle of hypercode.run (the original source
 * repository was lost) and machine-converted to TypeScript. Local identifiers
 * are still the minifier's; behavior matches the last production deployment
 * apart from the fixes marked "FIX:".
 */
import type { Runner } from "./types";

let v = `
CREATE TABLE products (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  category TEXT NOT NULL
);

CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE
);

CREATE TABLE customers (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE
);

CREATE TABLE orders (
  id SERIAL PRIMARY KEY,
  customer_id INTEGER REFERENCES customers(id),
  product_id INTEGER REFERENCES products(id),
  quantity INTEGER NOT NULL DEFAULT 1,
  total DECIMAL(10,2) NOT NULL
);
`;

let x = `
INSERT INTO products (name, price, category) VALUES
  ('Laptop', 999.99, 'Electronics'),
  ('Headphones', 79.99, 'Electronics'),
  ('Coffee Maker', 49.99, 'Kitchen'),
  ('Notebook', 4.99, 'Office'),
  ('Pen Set', 12.99, 'Office'),
  ('Desk Lamp', 34.99, 'Office'),
  ('Water Bottle', 19.99, 'Kitchen'),
  ('Backpack', 59.99, 'Accessories');

INSERT INTO users (name, email) VALUES
  ('Alice', 'alice@example.com'),
  ('Bob', 'bob@example.com'),
  ('Charlie', 'charlie@example.com');

INSERT INTO customers (name, email) VALUES
  ('Alice', 'alice@example.com'),
  ('Bob', 'bob@example.com'),
  ('Charlie', 'charlie@example.com');

INSERT INTO orders (customer_id, product_id, quantity, total) VALUES
  (1, 1, 1, 999.99),
  (1, 2, 2, 159.98),
  (2, 3, 1, 49.99);
`;

function $(e: any, t: any, n: any) {
  switch (e.type) {
    case "rowCount": {
      let t = Number(e.value);
      return {
        passed: n.length === t,
        actual: `${n.length} rows`,
        expected: `${t} rows`,
      };
    }
    case "contains": {
      if (e.columns) {
        let n = t.map((e: any) => e.toLowerCase());
        return {
          passed: 0 === e.columns.filter((e: any) => !n.includes(e.toLowerCase())).length,
          actual: `columns: [${t.join(", ")}]`,
          expected: `columns include: [${e.columns.join(", ")}]`,
        };
      }
      let r = String(e.value ?? ""),
        i = n.some((e: any) => Object.values(e).some((e) => String(e).toLowerCase().includes(r.toLowerCase())));
      return {
        passed: i,
        actual: i ? `found "${r}"` : `"${r}" not found`,
        expected: `contains "${r}"`,
      };
    }
    case "exact": {
      let t = String(e.value ?? ""),
        r = n.length > 0 ? String(Object.values(n[0])[0] ?? "") : "";
      return {
        passed: r === t,
        actual: r,
        expected: t,
      };
    }
    default:
      return {
        passed: n.length > 0,
        actual: n.length > 0 ? `${n.length} rows returned` : "0 rows",
        expected: "at least 1 row",
      };
  }
}

let _ = false;

let E: any = null;

async function S(t: any) {
  if (!_)
    return {
      stdout: "",
      stderr: "",
      error: "SQL runtime is not loaded.",
    };
  try {
    let { PGlite: n } = await import(/* webpackChunkName: "rt-electric-sqlpglite" */ "@electric-sql/pglite"),
      r = new n();
    await r.waitReady;
    try {
      (await r.exec(v), await r.exec(x));
      let e = t.trim(),
        n = await r.query(e),
        i = n.fields?.map((e) => e.name) ?? [],
        s = n.rows ?? [];
      return {
        stdout: (function (e, t) {
          if (0 === e.length || 0 === t.length)
            return 0 === e.length
              ? "(0 rows)\n"
              : e.join(" | ") + "\n" + e.map(() => "---").join("-|-") + "\n(0 rows)\n";
          let n = e.map((e) => {
              let n = t.map((t) => String((t as any)[e] ?? "NULL"));
              return Math.max(e.length, ...n.map((e) => e.length));
            }),
            r = e.map((e, t) => e.padEnd(n[t])).join(" | "),
            i = n.map((e) => "-".repeat(e)).join("-+-"),
            s = t.map((t) => e.map((e, r) => String((t as any)[e] ?? "NULL").padEnd(n[r])).join(" | ")).join("\n");
          return `${r}
${i}
${s}
(${t.length} ${1 === t.length ? "row" : "rows"})
`;
        })(i, s),
        stderr: "",
        error: "",
      };
    } finally {
      await r.close();
    }
  } catch (e) {
    return {
      stdout: "",
      stderr: "",
      error: e instanceof Error ? e.message : String(e),
    };
  }
}

async function k(t: any, n: any) {
  let r = [];
  for (let i of n)
    try {
      let { PGlite: n } = await import(/* webpackChunkName: "rt-electric-sqlpglite" */ "@electric-sql/pglite"),
        s = new n();
      await s.waitReady;
      try {
        (await s.exec(v), await s.exec(x));
        let e = (function (e) {
          try {
            return JSON.parse(e);
          } catch {
            return {
              type: "custom",
            };
          }
        })(i.expected);
        if (i.code) {
          let n = i.code.split("---VALIDATE---"),
            a = n[0].replace("{{USER_SQL}}", t.trim()),
            o = n[1]?.trim() ?? "";
          if ((await s.exec(a), o)) {
            let t = await s.query(o),
              n = t.fields?.map((e) => e.name) ?? [],
              a = t.rows ?? [],
              l = $(e, n, a);
            r.push({
              name: i.name,
              ...l,
            });
          } else
            r.push({
              name: i.name,
              passed: true,
              actual: "executed successfully",
              expected: "executed successfully",
            });
        } else {
          let n = await s.query(t.trim()),
            a = n.fields?.map((e) => e.name) ?? [],
            o = n.rows ?? [],
            l = $(e, a, o);
          r.push({
            name: i.name,
            ...l,
          });
        }
      } finally {
        await s.close();
      }
    } catch (t) {
      let e = t instanceof Error ? t.message : String(t);
      r.push({
        name: i.name,
        passed: false,
        actual: e,
        expected: i.expected,
      });
    }
  return r;
}

export const postgresqlRunner: Runner = {
  init: function () {
    return _
      ? Promise.resolve()
      : E ||
          (E = (async () => {
            try {
              let { PGlite: t } = await import(/* webpackChunkName: "rt-electric-sqlpglite" */ "@electric-sql/pglite"),
                n = new t();
              (await n.waitReady, await n.close(), (_ = true));
            } catch {
              _ = false;
            }
          })());
  },
  isReady: function () {
    return _;
  },
  run: S,
  runTests: k,
};

export { v as postgresSchema };
