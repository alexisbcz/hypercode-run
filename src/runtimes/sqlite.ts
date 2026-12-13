/**
 * sqlite runtime.
 *
 * Recovered from the production bundle of hypercode.run (the original source
 * repository was lost) and machine-converted to TypeScript. Local identifiers
 * are still the minifier's; behavior matches the last production deployment
 * apart from the fixes marked "FIX:".
 */
import type { Runner } from "./types";

let tC = `
CREATE TABLE products (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  price REAL NOT NULL,
  category TEXT NOT NULL
);

CREATE TABLE users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE
);

CREATE TABLE customers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE
);

CREATE TABLE orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  customer_id INTEGER REFERENCES customers(id),
  product_id INTEGER REFERENCES products(id),
  quantity INTEGER NOT NULL DEFAULT 1,
  total REAL NOT NULL
);
`;

let tN = `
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

function tR(e: any, t: any, n: any) {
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

let tI = false;

let tM: any = null;

let tA: any = null;

function tT(e: any, t: any) {
  let n = e.exec(t);
  if (!n || 0 === n.length)
    return {
      columns: [],
      rows: [],
    };
  let { columns: r, values: i } = n[n.length - 1],
    s = i.map((e: any) => {
      let t = {};
      return (
        r.forEach((n: any, r: any) => {
          (t as any)[n] = e[r];
        }),
        t
      );
    });
  return {
    columns: r,
    rows: s,
  };
}

async function tD(e: any) {
  if (!tI || !tA)
    return {
      stdout: "",
      stderr: "",
      error: "SQLite runtime is not loaded.",
    };
  try {
    let t = new tA.Database();
    try {
      (t.run(tC), t.run(tN));
      let { columns: n, rows: r } = tT(t, e.trim());
      return {
        stdout: (function (e, t) {
          if (0 === e.length || 0 === t.length)
            return 0 === e.length
              ? "(0 rows)\n"
              : e.join(" | ") + "\n" + e.map(() => "---").join("-|-") + "\n(0 rows)\n";
          let n = e.map((e: any) => {
              let n = t.map((t: any) => String(t[e] ?? "NULL"));
              return Math.max(e.length, ...n.map((e: any) => e.length));
            }),
            r = e.map((e: any, t: any) => e.padEnd(n[t])).join(" | "),
            i = n.map((e: any) => "-".repeat(e)).join("-+-"),
            s = t
              .map((t: any) => e.map((e: any, r: any) => String(t[e] ?? "NULL").padEnd(n[r])).join(" | "))
              .join("\n");
          return `${r}
${i}
${s}
(${t.length} ${1 === t.length ? "row" : "rows"})
`;
        })(n, r),
        stderr: "",
        error: "",
      };
    } finally {
      t.close();
    }
  } catch (e) {
    return {
      stdout: "",
      stderr: "",
      error: e instanceof Error ? e.message : String(e),
    };
  }
}

async function tX(e: any, t: any) {
  let n = [];
  for (let r of t)
    try {
      let t: any = new tA.Database();
      try {
        (t.run(tC), t.run(tN));
        let i = (function (e) {
          try {
            return JSON.parse(e);
          } catch {
            return {
              type: "custom",
            };
          }
        })(r.expected);
        if (r.code) {
          let s = r.code.split("---VALIDATE---"),
            a = s[0].replace("{{USER_SQL}}", e.trim()),
            o = s[1]?.trim() ?? "";
          if ((t.run(a), o)) {
            let { columns: e, rows: s } = tT(t, o),
              a = tR(i, e, s);
            n.push({
              name: r.name,
              ...a,
            });
          } else
            n.push({
              name: r.name,
              passed: true,
              actual: "executed successfully",
              expected: "executed successfully",
            });
        } else {
          let { columns: s, rows: a } = tT(t, e.trim()),
            o = tR(i, s, a);
          n.push({
            name: r.name,
            ...o,
          });
        }
      } finally {
        t.close();
      }
    } catch (t) {
      let e = t instanceof Error ? t.message : String(t);
      n.push({
        name: r.name,
        passed: false,
        actual: e,
        expected: r.expected,
      });
    }
  return n;
}

export const sqliteRunner: Runner = {
  init: function () {
    return tI
      ? Promise.resolve()
      : tM ||
          (tM = (async () => {
            try {
              let t = (await import(/* webpackChunkName: "rt-sqljs" */ "sql.js")).default;
              ((tA = await t({
                locateFile: () => "/sql-wasm.wasm",
              })),
                (tI = true));
            } catch {
              tI = false;
            }
          })());
  },
  isReady: function () {
    return tI;
  },
  run: tD,
  runTests: tX,
};
