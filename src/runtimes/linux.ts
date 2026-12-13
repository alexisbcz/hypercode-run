/**
 * linux runtime.
 *
 * Recovered from the production bundle of hypercode.run (the original source
 * repository was lost) and machine-converted to TypeScript. Local identifiers
 * are still the minifier's; behavior matches the last production deployment
 * apart from the fixes marked "FIX:".
 */
import type { Runner } from "./types";

function ez(e: any) {
  let t = e.split("/").filter(Boolean),
    n = [];
  for (let e of t) ".." === e ? n.pop() : "." !== e && n.push(e);
  return "/" + n.join("/");
}

function eU(e: any, t: any) {
  return "~" === e || "" === e
    ? "/home/user"
    : e.startsWith("~/")
      ? ez("/home/user/" + e.slice(2))
      : e.startsWith("/")
        ? ez(e)
        : ez(t + "/" + e);
}

function eW(e: any, t: any) {
  let n = t.split("/").filter(Boolean),
    r = e;
  for (let e of n) {
    if ("dir" !== r.type) return null;
    let t = r.children[e];
    if (!t) return null;
    r = t;
  }
  return r;
}

function eF(e: any, t: any) {
  let n = t.split("/").filter(Boolean);
  if (0 === n.length) return null;
  let r = n[n.length - 1],
    i = eW(e, "/" + n.slice(0, -1).join("/"));
  return i && "dir" === i.type
    ? {
        dir: i,
        name: r,
      }
    : null;
}

function eH(e: any, t: any, n: any) {
  let r = eF(e, t);
  return !!r && ((r.dir.children[r.name] = n), true);
}

function eV(e: any, t: any) {
  let n = eF(e, t);
  return !!n && n.name in n.dir.children && (delete n.dir.children[n.name], true);
}

function eG(e: any, t: any, n: any) {
  if (t >= e.length)
    return {
      value: "$",
      end: t,
    };
  if ("{" === e[t]) {
    let r = e.indexOf("}", t + 1);
    return -1 === r
      ? {
          value: "${",
          end: t + 1,
        }
      : {
          value: n[e.slice(t + 1, r)] ?? "",
          end: r + 1,
        };
  }
  let r = t;
  for (; r < e.length && /\w/.test(e[r]);) r++;
  return r === t
    ? {
        value: "$",
        end: t,
      }
    : {
        value: n[e.slice(t, r)] ?? "",
        end: r,
      };
}

function eq(e: any, t: any) {
  let n = [],
    r = 0,
    i = "",
    s = false;
  for (; r < e.length;) {
    let a = e[r];
    if ('"' === a) {
      for (s = true, r++; r < e.length && '"' !== e[r];)
        if ("\\" === e[r]) ++r < e.length && ((i += e[r]), r++);
        else if ("$" === e[r]) {
          let { value: n, end: s } = eG(e, r + 1, t);
          ((i += n), (r = s));
        } else i += e[r++];
      r++;
    } else if ("'" === a) {
      for (s = true, r++; r < e.length && "'" !== e[r];) i += e[r++];
      r++;
    } else if ("$" === a) {
      s = true;
      let { value: n, end: a } = eG(e, r + 1, t);
      ((i += n), (r = a));
    } else (" " === a || "	" === a ? s && (n.push(i), (i = ""), (s = false)) : ((s = true), (i += a)), r++);
  }
  return (s && n.push(i), n);
}

function eZ(e: any, t: any) {
  return eq(e, t).join(" ");
}

function eY(e: any) {
  let t = {
    fs: {
      type: "dir",
      permissions: 493,
      children: {
        home: {
          type: "dir",
          permissions: 493,
          children: {
            user: {
              type: "dir",
              permissions: 493,
              children: {
                "hello.txt": {
                  type: "file",
                  content: "Hello, Linux!\n",
                  permissions: 420,
                },
                "notes.txt": {
                  type: "file",
                  content: "Learn Linux\nPractice daily\nHave fun\n",
                  permissions: 420,
                },
                docs: {
                  type: "dir",
                  permissions: 493,
                  children: {
                    "readme.txt": {
                      type: "file",
                      content: "This is a readme file.\n",
                      permissions: 420,
                    },
                  },
                },
              },
            },
          },
        },
        etc: {
          type: "dir",
          permissions: 493,
          children: {
            hosts: {
              type: "file",
              content: "127.0.0.1 localhost\n::1 localhost\n",
              permissions: 420,
            },
          },
        },
        tmp: {
          type: "dir",
          permissions: 1023,
          children: {},
        },
        var: {
          type: "dir",
          permissions: 493,
          children: {
            log: {
              type: "dir",
              permissions: 493,
              children: {
                "app.log": {
                  type: "file",
                  content:
                    "INFO: Application started\nWARN: Low memory\nERROR: Connection failed\nINFO: Retry successful\n",
                  permissions: 420,
                },
              },
            },
          },
        },
      },
    },
    cwd: "/home/user",
    vars: {
      HOME: "/home/user",
      USER: "user",
      SHELL: "/bin/bash",
      PATH: "/usr/local/bin:/usr/bin:/bin",
      PWD: "/home/user",
    },
  };
  try {
    let n = e.split("\n");
    return {
      stdout: (function e(t, n) {
        let r = "",
          i = 0;
        for (; i < t.length;) {
          let s = t[i].trim();
          if ("" === s || s.startsWith("#")) {
            i++;
            continue;
          }
          if (s.startsWith("for ") && (s.includes("; do") || / do$/.test(s))) {
            let s = (function (e, t, n) {
              let r = e[t].trim(),
                i = r.match(/^for\s+(\w+)\s+in\s+(.*?)\s*;\s*do\s*$/) ?? r.match(/^for\s+(\w+)\s+in\s+(.*?)\s+do\s*$/),
                s = i ? i[1] : "i",
                a = eq(i ? i[2] : "", n),
                o = t + 1,
                l = [],
                u = 1;
              for (; o < e.length;) {
                let t = e[o].trim();
                if ((t.startsWith("for ") && u++, "done" === t && 0 == --u))
                  return {
                    varName: s,
                    list: a,
                    bodyLines: l,
                    endIdx: o + 1,
                  };
                (l.push(e[o]), o++);
              }
              return {
                varName: s,
                list: a,
                bodyLines: l,
                endIdx: o,
              };
            })(t, i, n.vars);
            for (let t of s.list) (((n.vars as any)[s.varName] = t), (r += e(s.bodyLines, n)));
            i = s.endIdx;
            continue;
          }
          if (s.startsWith("if ") && (s.includes("; then") || / then$/.test(s))) {
            let s = (function (e, t) {
              let n = e[t].trim(),
                r = n.match(/^if\s+(.*?)\s*;\s*then\s*$/) ?? n.match(/^if\s+(.*?)\s+then\s*$/),
                i = r ? r[1].trim() : n.slice(3).trim(),
                s = t + 1,
                a = [],
                o = [],
                l = false,
                u = 1;
              for (; s < e.length;) {
                let t = e[s].trim();
                if (
                  (t.startsWith("if ") && (t.endsWith("; then") || t.endsWith(" then")) && u++, "fi" === t && 0 == --u)
                )
                  return {
                    condition: i,
                    thenLines: a,
                    elseLines: o,
                    endIdx: s + 1,
                  };
                (1 === u && ("else" === t || t.startsWith("elif ")) ? (l = true) : l ? o.push(e[s]) : a.push(e[s]),
                  s++);
              }
              return {
                condition: i,
                thenLines: a,
                elseLines: o,
                endIdx: s,
              };
            })(t, i);
            (!(function (e, t) {
              let n = e.trim(),
                r = n.match(/^\[\s*(.*?)\s*\]$/) ?? n.match(/^test\s+(.*)$/);
              if (!r) return false;
              let i = eZ(r[1], t.vars);
              if (/^-f\s/.test(i)) {
                let e = i
                    .slice(2)
                    .trim()
                    .replace(/^["']|["']$/g, ""),
                  n = eW(t.fs, eU(e, t.cwd));
                return null !== n && "file" === n.type;
              }
              if (/^-d\s/.test(i)) {
                let e = i
                    .slice(2)
                    .trim()
                    .replace(/^["']|["']$/g, ""),
                  n = eW(t.fs, eU(e, t.cwd));
                return null !== n && "dir" === n.type;
              }
              if (/^-e\s/.test(i)) {
                let e = i
                  .slice(2)
                  .trim()
                  .replace(/^["']|["']$/g, "");
                return null !== eW(t.fs, eU(e, t.cwd));
              }
              if (/^-z\s/.test(i))
                return (
                  "" ===
                  i
                    .slice(2)
                    .trim()
                    .replace(/^["']|["']$/g, "")
                );
              if (/^-n\s/.test(i))
                return (
                  "" !==
                  i
                    .slice(2)
                    .trim()
                    .replace(/^["']|["']$/g, "")
                );
              let s = i.match(/^(.*?)\s*=\s*(.*?)$/);
              if (s) return s[1].replace(/^["']|["']$/g, "") === s[2].replace(/^["']|["']$/g, "");
              let a = i.match(/^(.*?)\s*!=\s*(.*?)$/);
              if (a) return a[1].replace(/^["']|["']$/g, "") !== a[2].replace(/^["']|["']$/g, "");
              let o = i.match(/^(\S+)\s+(-eq|-ne|-lt|-le|-gt|-ge)\s+(\S+)$/);
              if (o) {
                let e = parseInt(o[1]),
                  t = parseInt(o[3]);
                switch (o[2]) {
                  case "-eq":
                    return e === t;
                  case "-ne":
                    return e !== t;
                  case "-lt":
                    return e < t;
                  case "-le":
                    return e <= t;
                  case "-gt":
                    return e > t;
                  case "-ge":
                    return e >= t;
                }
              }
              return false;
            })(eZ(s.condition, n.vars), n)
              ? s.elseLines.length > 0 && (r += e(s.elseLines, n))
              : (r += e(s.thenLines, n)),
              (i = s.endIdx));
            continue;
          }
          let a = s.match(/^(\w+)=(["'].*["']|[^\s|><]*)$/);
          if (a) {
            let e = a[2];
            if ((e.startsWith('"') && e.endsWith('"')) || (e.startsWith("'") && e.endsWith("'"))) {
              let t = e.slice(1, -1);
              e = e.startsWith('"') ? eZ(t, n.vars) : t;
            } else e = eZ(e, n.vars);
            (((n.vars as any)[a[1]] = e), i++);
            continue;
          }
          ((r += (function (e, t) {
            let {
                cmd: n,
                file: r,
                append: i,
              } = (function (e) {
                let t = e.match(/^(.*?)\s*>>\s*([^\s>]+)\s*$/);
                if (t)
                  return {
                    cmd: t[1].trim(),
                    file: t[2],
                    append: true,
                  };
                let n = e.match(/^(.*?)\s*>\s*([^\s>]+)\s*$/);
                return n
                  ? {
                      cmd: n[1].trim(),
                      file: n[2],
                      append: false,
                    }
                  : {
                      cmd: e,
                      file: null,
                      append: false,
                    };
              })(e),
              s = (function (e) {
                let t = [],
                  n = "",
                  r = false,
                  i = false;
                for (let s = 0; s < e.length; s++) {
                  let a = e[s];
                  "'" !== a || i
                    ? '"' !== a || r
                      ? "|" !== a || r || i
                        ? (n += a)
                        : (t.push(n.trim()), (n = ""))
                      : ((i = !i), (n += a))
                    : ((r = !r), (n += a));
                }
                return (n.trim() && t.push(n.trim()), t);
              })(n),
              a = "",
              o = "",
              l = "";
            for (let e of s) {
              let n = (function (e, t, n) {
                let r = eq(e, n.vars);
                if (0 === r.length)
                  return {
                    stdout: "",
                    stderr: "",
                  };
                let i = r[0],
                  s = r.slice(1);
                switch (i) {
                  case "echo":
                    return (function (e) {
                      let t = "",
                        n = 0;
                      for (; n < e.length && e[n].startsWith("-") && /^-[neE]+$/.test(e[n]);)
                        ((t += e[n].slice(1)), n++);
                      let r = e.slice(n).join(" "),
                        i = t.includes("n"),
                        s = r;
                      return (
                        t.includes("e") && (s = s.replace(/\\n/g, "\n").replace(/\\t/g, "	").replace(/\\\\/g, "\\")),
                        {
                          stdout: s + (i ? "" : "\n"),
                          stderr: "",
                        }
                      );
                    })(s);
                  case "printf":
                    return {
                      stdout: (s[0] ?? "").replace(/\\n/g, "\n").replace(/\\t/g, "	").replace(/\\\\/g, "\\"),
                      stderr: "",
                    };
                  case "pwd":
                    return {
                      stdout: n.cwd + "\n",
                      stderr: "",
                    };
                  case "ls":
                    return (function (e, t, n) {
                      let r = false,
                        i = false,
                        s = t;
                      for (let n of e)
                        n.startsWith("-")
                          ? (n.includes("a") && (r = true), n.includes("l") && (i = true))
                          : (s = eU(n, t));
                      let a = eW(n, s);
                      if (!a)
                        return {
                          stdout: "",
                          stderr: `ls: cannot access '${s}': No such file or directory
`,
                        };
                      if ("file" === a.type)
                        return {
                          stdout: s.split("/").pop() + "\n",
                          stderr: "",
                        };
                      let o = Object.keys(a.children).sort();
                      if ((r || (o = o.filter((e) => !e.startsWith("."))), i)) {
                        let e = o.map((e) => {
                          let t = a.children[e],
                            n = "dir" === t.type,
                            r = t.permissions,
                            i =
                              (n ? "d" : "-") +
                              ((r >> 6) & 4 ? "r" : "-") +
                              ((r >> 6) & 2 ? "w" : "-") +
                              ((r >> 6) & 1 ? "x" : "-") +
                              ((r >> 3) & 4 ? "r" : "-") +
                              ((r >> 3) & 2 ? "w" : "-") +
                              ((r >> 3) & 1 ? "x" : "-") +
                              (4 & r ? "r" : "-") +
                              (2 & r ? "w" : "-") +
                              (1 & r ? "x" : "-"),
                            s = n ? 0 : t.content.length;
                          return `${i} 1 user user ${String(s).padStart(6)} Jan  1 00:00 ${e}`;
                        });
                        return {
                          stdout: e.join("\n") + (e.length > 0 ? "\n" : ""),
                          stderr: "",
                        };
                      }
                      return {
                        stdout: o.join("\n") + (o.length > 0 ? "\n" : ""),
                        stderr: "",
                      };
                    })(s, n.cwd, n.fs);
                  case "cd":
                    let a, o;
                    return (
                      (a = s[0] ? eU(s[0], n.cwd) : "/home/user"),
                      (o = eW(n.fs, a))
                        ? "dir" !== o.type
                          ? {
                              stdout: "",
                              stderr: `cd: ${a}: Not a directory
`,
                            }
                          : ((n.cwd = a),
                            {
                              stdout: "",
                              stderr: "",
                            })
                        : {
                            stdout: "",
                            stderr: `cd: ${a}: No such file or directory
`,
                          }
                    );
                  case "cat":
                    return (function (e, t, n, r) {
                      if (0 === e.length)
                        return {
                          stdout: t,
                          stderr: "",
                        };
                      let i = "";
                      for (let t of e) {
                        let e = eW(r, eU(t, n));
                        if (!e)
                          return {
                            stdout: i,
                            stderr: `cat: ${t}: No such file or directory
`,
                          };
                        if ("dir" === e.type)
                          return {
                            stdout: i,
                            stderr: `cat: ${t}: Is a directory
`,
                          };
                        i += e.content;
                      }
                      return {
                        stdout: i,
                        stderr: "",
                      };
                    })(s, t, n.cwd, n.fs);
                  case "mkdir":
                    return (function (e, t, n) {
                      let r = false,
                        i = [];
                      for (let t of e) "-p" === t ? (r = true) : i.push(t);
                      for (let e of i) {
                        let i = eU(e, t);
                        if (r) {
                          let t = i.split("/").filter(Boolean),
                            r = n;
                          for (let n of t) {
                            if ("dir" !== r.type)
                              return {
                                stdout: "",
                                stderr: `mkdir: cannot create directory '${e}'
`,
                              };
                            ((r.children as any)[n] ||
                              ((r.children as any)[n] = {
                                type: "dir",
                                permissions: 493,
                                children: {},
                              }),
                              (r = (r.children as any)[n]));
                          }
                        } else {
                          let t = eF(n, i);
                          if (!t)
                            return {
                              stdout: "",
                              stderr: `mkdir: cannot create directory '${e}': No such file or directory
`,
                            };
                          if (t.dir.children[t.name])
                            return {
                              stdout: "",
                              stderr: `mkdir: cannot create directory '${e}': File exists
`,
                            };
                          t.dir.children[t.name] = {
                            type: "dir",
                            permissions: 493,
                            children: {},
                          };
                        }
                      }
                      return {
                        stdout: "",
                        stderr: "",
                      };
                    })(s, n.cwd, n.fs);
                  case "touch":
                    return (function (e, t, n) {
                      for (let r of e) {
                        let e = eU(r, t);
                        if (eW(n, e)) continue;
                        let i = eF(n, e);
                        if (!i)
                          return {
                            stdout: "",
                            stderr: `touch: cannot touch '${r}': No such file or directory
`,
                          };
                        i.dir.children[i.name] = {
                          type: "file",
                          content: "",
                          permissions: 420,
                        };
                      }
                      return {
                        stdout: "",
                        stderr: "",
                      };
                    })(s, n.cwd, n.fs);
                  case "rm":
                    return (function (e, t, n) {
                      let r = false,
                        i = false,
                        s = [];
                      for (let t of e)
                        t.startsWith("-")
                          ? ((t.includes("r") || t.includes("R")) && (r = true), t.includes("f") && (i = true))
                          : s.push(t);
                      for (let e of s) {
                        let s = eU(e, t),
                          a = eW(n, s);
                        if (!a) {
                          if (i) continue;
                          return {
                            stdout: "",
                            stderr: `rm: cannot remove '${e}': No such file or directory
`,
                          };
                        }
                        if ("dir" === a.type && !r)
                          return {
                            stdout: "",
                            stderr: `rm: cannot remove '${e}': Is a directory
`,
                          };
                        eV(n, s);
                      }
                      return {
                        stdout: "",
                        stderr: "",
                      };
                    })(s, n.cwd, n.fs);
                  case "rmdir":
                    return (function (e, t, n) {
                      for (let r of e) {
                        let e = eU(r, t),
                          i = eW(n, e);
                        if (!i)
                          return {
                            stdout: "",
                            stderr: `rmdir: failed to remove '${r}': No such file or directory
`,
                          };
                        if ("dir" !== i.type)
                          return {
                            stdout: "",
                            stderr: `rmdir: failed to remove '${r}': Not a directory
`,
                          };
                        if (Object.keys(i.children).length > 0)
                          return {
                            stdout: "",
                            stderr: `rmdir: failed to remove '${r}': Directory not empty
`,
                          };
                        eV(n, e);
                      }
                      return {
                        stdout: "",
                        stderr: "",
                      };
                    })(s, n.cwd, n.fs);
                  case "cp":
                    return (function (e, t, n) {
                      let r = false,
                        i = [];
                      for (let t of e) "-r" === t || "-R" === t || "-a" === t ? (r = true) : i.push(t);
                      if (i.length < 2)
                        return {
                          stdout: "",
                          stderr: "cp: missing destination\n",
                        };
                      let s = eU(i[0], t),
                        a = eU(i[1], t),
                        o = eW(n, s);
                      if (!o)
                        return {
                          stdout: "",
                          stderr: `cp: cannot stat '${i[0]}': No such file or directory
`,
                        };
                      if ("dir" === o.type && !r)
                        return {
                          stdout: "",
                          stderr: `cp: -r not specified; omitting directory '${i[0]}'
`,
                        };
                      let l = eW(n, a),
                        u = a;
                      return (
                        l && "dir" === l.type && (u = ez(a + "/" + s.split("/").pop())),
                        eH(
                          n,
                          u,
                          (function e(t) {
                            if ("file" === t.type)
                              return {
                                type: "file",
                                content: t.content,
                                permissions: t.permissions,
                              };
                            let n = {};
                            for (let [r, i] of Object.entries(t.children)) (n as any)[r] = e(i);
                            return {
                              type: "dir",
                              children: n,
                              permissions: t.permissions,
                            };
                          })(o),
                        ),
                        {
                          stdout: "",
                          stderr: "",
                        }
                      );
                    })(s, n.cwd, n.fs);
                  case "mv":
                    return (function (e, t, n) {
                      if (e.length < 2)
                        return {
                          stdout: "",
                          stderr: "mv: missing destination\n",
                        };
                      let r = eU(e[0], t),
                        i = eU(e[1], t),
                        s = eW(n, r);
                      if (!s)
                        return {
                          stdout: "",
                          stderr: `mv: cannot stat '${e[0]}': No such file or directory
`,
                        };
                      let a = eW(n, i),
                        o = i;
                      return (
                        a && "dir" === a.type && (o = ez(i + "/" + r.split("/").pop())),
                        eH(n, o, s),
                        eV(n, r),
                        {
                          stdout: "",
                          stderr: "",
                        }
                      );
                    })(s, n.cwd, n.fs);
                  case "head":
                    return (function (e, t, n, r) {
                      let i = 10,
                        s = null;
                      for (let t = 0; t < e.length; t++)
                        "-n" === e[t] && t + 1 < e.length
                          ? (i = parseInt(e[++t]))
                          : e[t].startsWith("-n")
                            ? (i = parseInt(e[t].slice(2)))
                            : (s = e[t]);
                      let a = t;
                      if (s) {
                        let e = eW(r, eU(s, n));
                        if (!e)
                          return {
                            stdout: "",
                            stderr: `head: cannot open '${s}': No such file or directory
`,
                          };
                        if ("file" !== e.type)
                          return {
                            stdout: "",
                            stderr: `head: cannot open '${s}': Is a directory
`,
                          };
                        a = e.content;
                      }
                      let o = a.split("\n"),
                        l = (a.endsWith("\n") ? o.slice(0, -1) : o).slice(0, i);
                      return {
                        stdout: l.join("\n") + (l.length > 0 ? "\n" : ""),
                        stderr: "",
                      };
                    })(s, t, n.cwd, n.fs);
                  case "tail":
                    return (function (e, t, n, r) {
                      let i = 10,
                        s = null;
                      for (let t = 0; t < e.length; t++)
                        "-n" === e[t] && t + 1 < e.length
                          ? (i = parseInt(e[++t]))
                          : e[t].startsWith("-n")
                            ? (i = parseInt(e[t].slice(2)))
                            : (s = e[t]);
                      let a = t;
                      if (s) {
                        let e = eW(r, eU(s, n));
                        if (!e)
                          return {
                            stdout: "",
                            stderr: `tail: cannot open '${s}': No such file or directory
`,
                          };
                        if ("file" !== e.type)
                          return {
                            stdout: "",
                            stderr: `tail: cannot open '${s}': Is a directory
`,
                          };
                        a = e.content;
                      }
                      let o = a.split("\n"),
                        l = (a.endsWith("\n") ? o.slice(0, -1) : o).slice(-i);
                      return {
                        stdout: l.join("\n") + (l.length > 0 ? "\n" : ""),
                        stderr: "",
                      };
                    })(s, t, n.cwd, n.fs);
                  case "grep":
                    return (function (e, t, n, r) {
                      let i = false,
                        s = false,
                        a = "",
                        o = [],
                        l = 0;
                      for (; l < e.length;)
                        "-i" === e[l]
                          ? ((i = true), l++)
                          : "-v" === e[l]
                            ? ((s = true), l++)
                            : "-e" === e[l] && l + 1 < e.length
                              ? ((a = e[++l]), l++)
                              : "" === a
                                ? (a = e[l++])
                                : o.push(e[l++]);
                      if (!a)
                        return {
                          stdout: "",
                          stderr: "grep: missing pattern\n",
                        };
                      let u = new RegExp(a.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), i ? "i" : ""),
                        c = "";
                      for (let e of (o.length > 0 &&
                        o.map((e) => {
                          let t = eW(r, eU(e, n));
                          return t && "file" === t.type ? t.content : null;
                        }),
                      o.length > 0
                        ? o.map((e) => {
                            let t = eW(r, eU(e, n));
                            return t && "file" === t.type ? t.content : null;
                          })
                        : [t])) {
                        if (null === e) continue;
                        let t = e.split("\n");
                        for (let n of e.endsWith("\n") ? t.slice(0, -1) : t) u.test(n) !== s && (c += n + "\n");
                      }
                      return {
                        stdout: c,
                        stderr: "",
                      };
                    })(s, t, n.cwd, n.fs);
                  case "wc":
                    return (function (e, t, n, r) {
                      let i = false,
                        s = false,
                        a = false,
                        o = [];
                      for (let t of e)
                        "-l" === t ? (i = true) : "-w" === t ? (s = true) : "-c" === t ? (a = true) : o.push(t);
                      function l(e: any) {
                        let t = (e.match(/\n/g) || []).length,
                          n = e.trim() ? e.trim().split(/\s+/).length : 0;
                        return {
                          lines: t,
                          words: n,
                          chars: e.length,
                        };
                      }
                      function u(e: any, t?: any) {
                        let n = [];
                        return (
                          i && n.push(String(e.lines)),
                          s && n.push(String(e.words)),
                          a && n.push(String(e.chars)),
                          n.join(" ") + (t ? " " + t : "") + "\n"
                        );
                      }
                      if ((i || s || a || (i = s = a = true), 0 === o.length))
                        return {
                          stdout: u(l(t)),
                          stderr: "",
                        };
                      let c = "";
                      for (let e of o) {
                        let t = eW(r, eU(e, n));
                        if (!t || "file" !== t.type)
                          return {
                            stdout: c,
                            stderr: `wc: ${e}: No such file or directory
`,
                          };
                        c += u(l(t.content), e);
                      }
                      return {
                        stdout: c,
                        stderr: "",
                      };
                    })(s, t, n.cwd, n.fs);
                  case "sort":
                    return (function (e, t, n, r) {
                      let i = false,
                        s = false,
                        a = null;
                      for (let t of e) "-r" === t ? (i = true) : "-u" === t ? (s = true) : (a = t);
                      let o = t;
                      if (a) {
                        let e = eW(r, eU(a, n));
                        if (!e || "file" !== e.type)
                          return {
                            stdout: "",
                            stderr: `sort: ${a}: No such file or directory
`,
                          };
                        o = e.content;
                      }
                      let l = [...(o.endsWith("\n") ? o.slice(0, -1).split("\n") : o.split("\n"))].sort();
                      return (
                        i && l.reverse(),
                        s && (l = l.filter((e, t, n) => n.indexOf(e) === t)),
                        {
                          stdout: l.join("\n") + "\n",
                          stderr: "",
                        }
                      );
                    })(s, t, n.cwd, n.fs);
                  case "uniq":
                    return (function (e, t, n, r) {
                      let i = null;
                      for (let t of e) t.startsWith("-") || (i = t);
                      let s = t;
                      if (i) {
                        let e = eW(r, eU(i, n));
                        if (!e || "file" !== e.type)
                          return {
                            stdout: "",
                            stderr: `uniq: ${i}: No such file or directory
`,
                          };
                        s = e.content;
                      }
                      let a = s.endsWith("\n") ? s.slice(0, -1).split("\n") : s.split("\n"),
                        o = [];
                      for (let e = 0; e < a.length; e++) (0 === e || a[e] !== a[e - 1]) && o.push(a[e]);
                      return {
                        stdout: o.join("\n") + "\n",
                        stderr: "",
                      };
                    })(s, t, n.cwd, n.fs);
                  case "cut":
                    return (function (e, t, n, r) {
                      let i = "	",
                        s = "",
                        a = null;
                      for (let t = 0; t < e.length; t++)
                        "-d" === e[t] && t + 1 < e.length
                          ? (i = e[++t])
                          : e[t].startsWith("-d")
                            ? (i = e[t].slice(2))
                            : "-f" === e[t] && t + 1 < e.length
                              ? (s = e[++t])
                              : e[t].startsWith("-f")
                                ? (s = e[t].slice(2))
                                : (a = e[t]);
                      let o = s.split(",").map((e) => parseInt(e) - 1),
                        l = t;
                      if (a) {
                        let e = eW(r, eU(a, n));
                        if (!e || "file" !== e.type)
                          return {
                            stdout: "",
                            stderr: `cut: ${a}: No such file or directory
`,
                          };
                        l = e.content;
                      }
                      return {
                        stdout:
                          (l.endsWith("\n") ? l.slice(0, -1).split("\n") : l.split("\n"))
                            .map((e) => {
                              let t = e.split(i);
                              return o.map((e) => t[e] ?? "").join(i);
                            })
                            .join("\n") + "\n",
                        stderr: "",
                      };
                    })(s, t, n.cwd, n.fs);
                  case "tr":
                    return (function (e, t) {
                      if (e.length < 2)
                        return {
                          stdout: t,
                          stderr: "",
                        };
                      let n = e[0],
                        r = e[1],
                        i = t;
                      for (let e = 0; e < n.length; e++) {
                        let t = r[e] ?? r[r.length - 1];
                        i = i.split(n[e]).join(t);
                      }
                      return {
                        stdout: i,
                        stderr: "",
                      };
                    })(s, t);
                  case "chmod":
                    return (function (e, t, n) {
                      if (e.length < 2)
                        return {
                          stdout: "",
                          stderr: "chmod: missing operand\n",
                        };
                      let r = e[0],
                        i = parseInt(r, 8);
                      if (isNaN(i))
                        return {
                          stdout: "",
                          stderr: `chmod: invalid mode: '${r}'
`,
                        };
                      for (let r = 1; r < e.length; r++) {
                        let s = eW(n, eU(e[r], t));
                        if (!s)
                          return {
                            stdout: "",
                            stderr: `chmod: cannot access '${e[r]}': No such file or directory
`,
                          };
                        s.permissions = i;
                      }
                      return {
                        stdout: "",
                        stderr: "",
                      };
                    })(s, n.cwd, n.fs);
                  case "find":
                    return (function (e, t, n) {
                      let r = t,
                        i = null,
                        s = null;
                      for (let n = 0; n < e.length; n++)
                        "-name" === e[n] && n + 1 < e.length
                          ? (i = e[++n])
                          : "-type" === e[n] && n + 1 < e.length
                            ? (s = e[++n])
                            : e[n].startsWith("-") || (r = eU(e[n], t));
                      let a = [],
                        o = eW(n, r);
                      if (o && (a.push(r), "dir" === o.type))
                        for (let [e, t] of Object.entries(o.children))
                          void (function e(t, n) {
                            if (s && (t as any).type !== ("d" === s ? "dir" : "file")) {
                              if ("dir" === (t as any).type)
                                for (let [r, i] of Object.entries((t as any).children)) e(i, n + "/" + r);
                              return;
                            }
                            let r = n.split("/").pop() ?? "";
                            if (
                              ((!i || RegExp("^" + i.replace(/\*/g, ".*").replace(/\?/g, ".") + "$").test(r)) &&
                                a.push(n),
                              "dir" === (t as any).type)
                            )
                              for (let [r, i] of Object.entries((t as any).children)) e(i, n + "/" + r);
                          })(t, r + "/" + e);
                      return {
                        stdout: a.join("\n") + "\n",
                        stderr: "",
                      };
                    })(s, n.cwd, n.fs);
                  case "whoami":
                    return {
                      stdout: "user\n",
                      stderr: "",
                    };
                  case "hostname":
                    return {
                      stdout: "hypercode\n",
                      stderr: "",
                    };
                  case "uname":
                    if (s.includes("-a"))
                      return {
                        stdout: "Linux hypercode 6.1.0 #1 SMP x86_64 GNU/Linux\n",
                        stderr: "",
                      };
                    return {
                      stdout: "Linux\n",
                      stderr: "",
                    };
                  case "date":
                    return {
                      stdout: "Thu Jan  1 00:00:00 UTC 1970\n",
                      stderr: "",
                    };
                  case "true":
                  case "sleep":
                    return {
                      stdout: "",
                      stderr: "",
                    };
                  case "false":
                    return {
                      stdout: "",
                      stderr: "false\n",
                    };
                  case "read":
                    return (
                      s.length > 0 && ((n.vars as any)[s[0]] = ""),
                      {
                        stdout: "",
                        stderr: "",
                      }
                    );
                  default:
                    return {
                      stdout: "",
                      stderr: `${i}: command not found
`,
                    };
                }
              })(e, a, t);
              ((a = n.stdout), (o = n.stdout), (l += n.stderr));
            }
            if (r) {
              let e = eU(r, t.cwd),
                n = eW(t.fs, e),
                s = n && "file" === n.type ? n.content : "",
                a = i ? s + o : o;
              return (
                eH(t.fs, e, {
                  type: "file",
                  content: a,
                  permissions: 420,
                }),
                {
                  stdout: "",
                  stderr: l,
                }
              );
            }
            return {
              stdout: o,
              stderr: l,
            };
          })(s, n).stdout),
            i++);
        }
        return r;
      })(n, t),
      stderr: "",
      error: "",
    };
  } catch (e) {
    return {
      stdout: "",
      stderr: "",
      error: e instanceof Error ? e.message : String(e),
    };
  }
}

async function eK(e: any) {
  let t = eY(e);
  return {
    stdout: t.stdout,
    stderr: t.stderr,
    error: t.error,
  };
}

async function eJ(e: any, t: any) {
  let n = [];
  for (let r of t) {
    let t = eY(r.code ? r.code.replace("{{FUNC}}", e) : e),
      i = "" !== t.error,
      s = i ? t.error : t.stdout;
    n.push({
      name: r.name,
      passed: !i && t.stdout === r.expected,
      actual: s,
      expected: r.expected,
    });
  }
  return n;
}

export const linuxRunner: Runner = {
  init: function () {
    return Promise.resolve();
  },
  isReady: function () {
    return true;
  },
  run: eK,
  runTests: eJ,
};
