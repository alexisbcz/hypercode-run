/**
 * mysql runtime.
 *
 * Recovered from the production bundle of hypercode.run (the original source
 * repository was lost) and machine-converted to TypeScript. Local identifiers
 * are still the minifier's; behavior matches the last production deployment
 * apart from the fixes marked "FIX:".
 */
import type { Runner } from "./types";

let nu = `
CREATE TABLE products (
  id INTEGER PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  category VARCHAR(100) NOT NULL,
  stock INT NOT NULL DEFAULT 0
);

CREATE TABLE customers (
  id INTEGER PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  city VARCHAR(100)
);

CREATE TABLE orders (
  id INTEGER PRIMARY KEY,
  customer_id INT NOT NULL,
  total DECIMAL(10,2) NOT NULL,
  status VARCHAR(50) NOT NULL DEFAULT 'pending',
  order_date DATE DEFAULT (date('now')),
  FOREIGN KEY (customer_id) REFERENCES customers(id)
);

CREATE TABLE order_items (
  id INTEGER PRIMARY KEY,
  order_id INT NOT NULL,
  product_id INT NOT NULL,
  quantity INT NOT NULL DEFAULT 1,
  unit_price DECIMAL(10,2) NOT NULL,
  FOREIGN KEY (order_id) REFERENCES orders(id),
  FOREIGN KEY (product_id) REFERENCES products(id)
);
`;

let nc = `
INSERT INTO products VALUES
  (1, 'Laptop', 999.99, 'Electronics', 50),
  (2, 'Headphones', 79.99, 'Electronics', 200),
  (3, 'Smartphone', 699.99, 'Electronics', 100),
  (4, 'Coffee Maker', 49.99, 'Kitchen', 75),
  (5, 'Blender', 39.99, 'Kitchen', 60),
  (6, 'Notebook', 4.99, 'Office', 500),
  (7, 'Pen Set', 12.99, 'Office', 300),
  (8, 'Desk Lamp', 34.99, 'Office', 150),
  (9, 'Backpack', 59.99, 'Accessories', 80),
  (10, 'Water Bottle', 19.99, 'Accessories', 200);

INSERT INTO customers VALUES
  (1, 'Alice Johnson', 'alice@example.com', 'New York'),
  (2, 'Bob Smith', 'bob@example.com', 'Los Angeles'),
  (3, 'Carol Davis', 'carol@example.com', 'Chicago'),
  (4, 'Dave Wilson', 'dave@example.com', 'Houston'),
  (5, 'Eve Martinez', 'eve@example.com', NULL);

INSERT INTO orders VALUES
  (1, 1, 1079.98, 'completed', '2024-01-15'),
  (2, 2, 49.99, 'completed', '2024-02-20'),
  (3, 1, 34.99, 'shipped', '2024-03-10'),
  (4, 3, 779.98, 'pending', '2024-03-15'),
  (5, 4, 17.98, 'cancelled', '2024-04-01'),
  (6, 2, 699.99, 'pending', '2024-04-10');

INSERT INTO order_items VALUES
  (1, 1, 1, 1, 999.99),
  (2, 1, 2, 1, 79.99),
  (3, 2, 4, 1, 49.99),
  (4, 3, 8, 1, 34.99),
  (5, 4, 3, 1, 699.99),
  (6, 4, 2, 1, 79.99),
  (7, 5, 6, 1, 4.99),
  (8, 5, 7, 1, 12.99),
  (9, 6, 3, 1, 699.99);
`;

function nf(e: any, t: any, n: any) {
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

let nd = false;

let nh: any = null;

let np: any = null;

function nm(e: any, t: any) {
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

async function ng(e: any) {
  if (!nd || !np)
    return {
      stdout: "",
      stderr: "",
      error: "MySQL runtime is not loaded.",
    };
  try {
    let t = new np.Database();
    try {
      (t.run(nu), t.run(nc));
      let { columns: n, rows: r } = nm(t, e.trim());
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

async function nb(e: any, t: any) {
  let n = [];
  for (let r of t)
    try {
      let t: any = new np.Database();
      try {
        (t.run(nu), t.run(nc));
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
            let { columns: e, rows: s } = nm(t, o),
              a = nf(i, e, s);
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
          let { columns: s, rows: a } = nm(t, e.trim()),
            o = nf(i, s, a);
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

export const mysqlRunner: Runner = {
  init: function () {
    return nd
      ? Promise.resolve()
      : nh ||
          (nh = (async () => {
            try {
              let t = (await import(/* webpackChunkName: "rt-sqljs" */ "sql.js")).default;
              ((np = await t({
                locateFile: () => "/sql-wasm.wasm",
              })),
                (nd = true));
            } catch {
              nd = false;
            }
          })());
  },
  isReady: function () {
    return nd;
  },
  run: ng,
  runTests: nb,
};
