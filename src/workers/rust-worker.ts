// Rust runtime worker: Miri compiled to WebAssembly, running on an in-memory WASI
// filesystem (a copy of @bjorn3/browser_wasi_shim 0.3.0 with a small get_file()
// addition, inlined by the original build). Sysroot rlibs are in public/wasm-rustc/.
//
// Recovered from the hypercode.run production build and machine-converted to
// TypeScript; local identifiers are the minifier's. Built to public/workers/rust-worker.js.
class t {
  buf: any;
  buf_len: any;
  static read_bytes(e: any, r: any) {
    let n = new t();
    return ((n.buf = e.getUint32(r, true)), (n.buf_len = e.getUint32(r + 4, true)), n);
  }
  static read_bytes_array(e: any, r: any, n: any) {
    let i = [];
    for (let s = 0; s < n; s++) i.push(t.read_bytes(e, r + 8 * s));
    return i;
  }
}
class r {
  buf: any;
  buf_len: any;
  static read_bytes(e: any, t: any) {
    let n = new r();
    return ((n.buf = e.getUint32(t, true)), (n.buf_len = e.getUint32(t + 4, true)), n);
  }
  static read_bytes_array(e: any, t: any, n: any) {
    let i = [];
    for (let s = 0; s < n; s++) i.push(r.read_bytes(e, t + 8 * s));
    return i;
  }
}
class n {
  d_next;
  d_ino = 0n;
  d_namlen;
  d_type;
  dir_name;
  constructor(e: any, t: any, r: any) {
    const n = new TextEncoder().encode(t);
    ((this.d_next = e), (this.d_namlen = n.byteLength), (this.d_type = r), (this.dir_name = n));
  }
  head_length() {
    return 24;
  }
  name_length() {
    return this.dir_name.byteLength;
  }
  write_head_bytes(e: any, t: any) {
    (e.setBigUint64(t, this.d_next, true),
      e.setBigUint64(t + 8, this.d_ino, true),
      e.setUint32(t + 16, this.dir_name.length, true),
      e.setUint8(t + 20, this.d_type));
  }
  write_name_bytes(e: any, t: any, r: any) {
    e.set(this.dir_name.slice(0, Math.min(this.dir_name.byteLength, r)), t);
  }
}
class i {
  fs_filetype;
  fs_flags;
  fs_rights_base = 0n;
  fs_rights_inherited = 0n;
  constructor(e: any, t: any) {
    ((this.fs_filetype = e), (this.fs_flags = t));
  }
  write_bytes(e: any, t: any) {
    (e.setUint8(t, this.fs_filetype),
      e.setUint16(t + 2, this.fs_flags, true),
      e.setBigUint64(t + 8, this.fs_rights_base, true),
      e.setBigUint64(t + 16, this.fs_rights_inherited, true));
  }
}
class s {
  dev = 0n;
  ino = 0n;
  filetype;
  nlink = 0n;
  size;
  atim = 0n;
  mtim = 0n;
  ctim = 0n;
  constructor(e: any, t: any) {
    ((this.filetype = e), (this.size = t));
  }
  write_bytes(e: any, t: any) {
    (e.setBigUint64(t, this.dev, true),
      e.setBigUint64(t + 8, this.ino, true),
      e.setUint8(t + 16, this.filetype),
      e.setBigUint64(t + 24, this.nlink, true),
      e.setBigUint64(t + 32, this.size, true),
      e.setBigUint64(t + 38, this.atim, true),
      e.setBigUint64(t + 46, this.mtim, true),
      e.setBigUint64(t + 52, this.ctim, true));
  }
}
class l {
  pr_name;
  constructor(e: any) {
    this.pr_name = new TextEncoder().encode(e);
  }
  write_bytes(e: any, t: any) {
    e.setUint32(t, this.pr_name.byteLength, true);
  }
}
class a {
  tag: any;
  inner: any;
  static dir(e: any) {
    let t = new a();
    return ((t.tag = 0), (t.inner = new l(e)), t);
  }
  write_bytes(e: any, t: any) {
    (e.setUint32(t, this.tag, true), this.inner.write_bytes(e, t + 4));
  }
}
function f(e: any, t: any) {
  return e ? console.log.bind(console, "%c%s", "color: #265BA0", t) : () => {};
}
let d = new (class {
  isEnabled;
  prefix;
  log;
  constructor(e: any) {
    ((this.isEnabled = e), (this.prefix = "wasi:"), (this.log = f(e, this.prefix)));
  }
  enable(e: any) {
    this.log = f(void 0 === e || e, this.prefix);
  }
  get enabled() {
    return this.isEnabled;
  }
})(false);
class o extends Error {
  code;
  constructor(e: any) {
    (super("exit with exit code " + e), (this.code = e));
  }
}
class u {
  args = [];
  env = [];
  fds: any[] = [];
  inst;
  wasiImport;
  start(e: any) {
    this.inst = e;
    try {
      return (e.exports._start(), 0);
    } catch (e) {
      if (e instanceof o) return e.code;
      throw e;
    }
  }
  initialize(e: any) {
    ((this.inst = e), e.exports._initialize && e.exports._initialize());
  }
  constructor(e: any, n: any, i: any, s = {}) {
    (d.enable((s as any).debug),
      (this.args = e),
      (this.env = n),
      (this.fds = i),
      (this.inst = {
        exports: {
          memory: new WebAssembly.Memory({
            initial: 0,
            maximum: 0,
            shared: false,
          }),
        },
      }));
    const l = this;
    this.wasiImport = {
      args_sizes_get(e: any, t: any) {
        let r = new DataView(l.inst.exports.memory.buffer);
        r.setUint32(e, l.args.length, true);
        let n = 0;
        for (let e of l.args) n += (e as any).length + 1;
        return (r.setUint32(t, n, true), d.log(r.getUint32(e, true), r.getUint32(t, true)), 0);
      },
      args_get(e: any, t: any) {
        let r = new DataView(l.inst.exports.memory.buffer),
          n = new Uint8Array(l.inst.exports.memory.buffer),
          i = t;
        for (let i = 0; i < l.args.length; i++) {
          (r.setUint32(e, t, true), (e += 4));
          let s = new TextEncoder().encode(l.args[i]);
          (n.set(s, t), r.setUint8(t + s.length, 0), (t += s.length + 1));
        }
        return (d.enabled && d.log(new TextDecoder("utf-8").decode(n.slice(i, t))), 0);
      },
      environ_sizes_get(e: any, t: any) {
        let r = new DataView(l.inst.exports.memory.buffer);
        r.setUint32(e, l.env.length, true);
        let n = 0;
        for (let e of l.env) n += (e as any).length + 1;
        return (r.setUint32(t, n, true), d.log(r.getUint32(e, true), r.getUint32(t, true)), 0);
      },
      environ_get(e: any, t: any) {
        let r = new DataView(l.inst.exports.memory.buffer),
          n = new Uint8Array(l.inst.exports.memory.buffer),
          i = t;
        for (let i = 0; i < l.env.length; i++) {
          (r.setUint32(e, t, true), (e += 4));
          let s = new TextEncoder().encode(l.env[i]);
          (n.set(s, t), r.setUint8(t + s.length, 0), (t += s.length + 1));
        }
        return (d.enabled && d.log(new TextDecoder("utf-8").decode(n.slice(i, t))), 0);
      },
      clock_res_get(e: any, t: any) {
        let r;
        switch (e) {
          case 1:
            r = 5000n;
            break;
          case 0:
            r = 1000000n;
            break;
          default:
            return 52;
        }
        return (new DataView(l.inst.exports.memory.buffer).setBigUint64(t, r, true), 0);
      },
      clock_time_get(e: any, t: any, r: any) {
        let n = new DataView(l.inst.exports.memory.buffer);
        if (0 === e) n.setBigUint64(r, 1000000n * BigInt(new Date().getTime()), true);
        else if (1 == e) {
          let e;
          try {
            e = BigInt(Math.round(1e6 * performance.now()));
          } catch (t) {
            e = 0n;
          }
          n.setBigUint64(r, e, true);
        } else n.setBigUint64(r, 0n, true);
        return 0;
      },
      fd_advise: (e: any, t: any, r: any, n: any) => 8 * Number(void 0 == l.fds[e]),
      fd_allocate: (e: any, t: any, r: any) => (void 0 !== l.fds[e] ? (l.fds[e] as any).fd_allocate(t, r) : 8),
      fd_close(e: any) {
        if (void 0 === l.fds[e]) return 8;
        {
          let t = (l.fds[e] as any).fd_close();
          return ((l.fds[e] = void 0), t);
        }
      },
      fd_datasync: (e: any) => (void 0 != l.fds[e] ? (l.fds[e] as any).fd_sync() : 8),
      fd_fdstat_get(e: any, t: any) {
        if (void 0 == l.fds[e]) return 8;
        {
          let { ret: r, fdstat: n } = (l.fds[e] as any).fd_fdstat_get();
          return (null != n && n.write_bytes(new DataView(l.inst.exports.memory.buffer), t), r);
        }
      },
      fd_fdstat_set_flags: (e: any, t: any) => (void 0 != l.fds[e] ? (l.fds[e] as any).fd_fdstat_set_flags(t) : 8),
      fd_fdstat_set_rights: (e: any, t: any, r: any) =>
        void 0 != l.fds[e] ? (l.fds[e] as any).fd_fdstat_set_rights(t, r) : 8,
      fd_filestat_get(e: any, t: any) {
        if (void 0 == l.fds[e]) return 8;
        {
          let { ret: r, filestat: n } = (l.fds[e] as any).fd_filestat_get();
          return (null != n && n.write_bytes(new DataView(l.inst.exports.memory.buffer), t), r);
        }
      },
      fd_filestat_set_size: (e: any, t: any) => (void 0 != l.fds[e] ? (l.fds[e] as any).fd_filestat_set_size(t) : 8),
      fd_filestat_set_times: (e: any, t: any, r: any, n: any) =>
        void 0 != l.fds[e] ? (l.fds[e] as any).fd_filestat_set_times(t, r, n) : 8,
      fd_pread(e: any, r: any, n: any, i: any, s: any) {
        let a = new DataView(l.inst.exports.memory.buffer),
          f = new Uint8Array(l.inst.exports.memory.buffer);
        if (void 0 == l.fds[e]) return 8;
        {
          let d = t.read_bytes_array(a, r, n),
            o = 0;
          for (let t of d) {
            let { ret: r, data: n } = (l.fds[e] as any).fd_pread(t.buf_len, i);
            if (0 != r) return (a.setUint32(s, o, true), r);
            if ((f.set(n, t.buf), (o += n.length), (i += BigInt(n.length)), n.length != t.buf_len)) break;
          }
          return (a.setUint32(s, o, true), 0);
        }
      },
      fd_prestat_get(e: any, t: any) {
        let r = new DataView(l.inst.exports.memory.buffer);
        if (void 0 == l.fds[e]) return 8;
        {
          let { ret: n, prestat: i } = (l.fds[e] as any).fd_prestat_get();
          return (null != i && i.write_bytes(r, t), n);
        }
      },
      fd_prestat_dir_name(e: any, t: any, r: any) {
        if (void 0 == l.fds[e]) return 8;
        {
          let { ret: n, prestat: i } = (l.fds[e] as any).fd_prestat_get();
          if (null == i) return n;
          let s = i.inner.pr_name;
          return (new Uint8Array(l.inst.exports.memory.buffer).set(s.slice(0, r), t), 37 * Number(s.byteLength > r));
        }
      },
      fd_pwrite(e: any, t: any, n: any, i: any, s: any) {
        let a = new DataView(l.inst.exports.memory.buffer),
          f = new Uint8Array(l.inst.exports.memory.buffer);
        if (void 0 == l.fds[e]) return 8;
        {
          let d = r.read_bytes_array(a, t, n),
            o = 0;
          for (let t of d) {
            let r = f.slice(t.buf, t.buf + t.buf_len),
              { ret: n, nwritten: d } = (l.fds[e] as any).fd_pwrite(r, i);
            if (0 != n) return (a.setUint32(s, o, true), n);
            if (((o += d), (i += BigInt(d)), d != r.byteLength)) break;
          }
          return (a.setUint32(s, o, true), 0);
        }
      },
      fd_read(e: any, r: any, n: any, i: any) {
        let s = new DataView(l.inst.exports.memory.buffer),
          a = new Uint8Array(l.inst.exports.memory.buffer);
        if (void 0 == l.fds[e]) return 8;
        {
          let f = t.read_bytes_array(s, r, n),
            d = 0;
          for (let t of f) {
            let { ret: r, data: n } = (l.fds[e] as any).fd_read(t.buf_len);
            if (0 != r) return (s.setUint32(i, d, true), r);
            if ((a.set(n, t.buf), (d += n.length), n.length != t.buf_len)) break;
          }
          return (s.setUint32(i, d, true), 0);
        }
      },
      fd_readdir(e: any, t: any, r: any, n: any, i: any) {
        let s = new DataView(l.inst.exports.memory.buffer),
          a = new Uint8Array(l.inst.exports.memory.buffer);
        if (void 0 == l.fds[e]) return 8;
        {
          let f = 0;
          for (;;) {
            let { ret: d, dirent: o } = (l.fds[e] as any).fd_readdir_single(n);
            if (0 != d) return (s.setUint32(i, f, true), d);
            if (null == o) break;
            if (r - f < o.head_length()) {
              f = r;
              break;
            }
            let u = new ArrayBuffer(o.head_length());
            if (
              (o.write_head_bytes(new DataView(u), 0),
              a.set(new Uint8Array(u).slice(0, Math.min(u.byteLength, r - f)), t),
              (t += o.head_length()),
              r - (f += o.head_length()) < o.name_length())
            ) {
              f = r;
              break;
            }
            (o.write_name_bytes(a, t, r - f), (t += o.name_length()), (f += o.name_length()), (n = o.d_next));
          }
          return (s.setUint32(i, f, true), 0);
        }
      },
      fd_renumber(e: any, t: any) {
        if (void 0 == l.fds[e] || void 0 == l.fds[t]) return 8;
        {
          let r = (l.fds[t] as any).fd_close();
          return 0 != r ? r : ((l.fds[t] = l.fds[e]), (l.fds[e] = void 0), 0);
        }
      },
      fd_seek(e: any, t: any, r: any, n: any) {
        let i = new DataView(l.inst.exports.memory.buffer);
        if (void 0 == l.fds[e]) return 8;
        {
          let { ret: s, offset: a } = (l.fds[e] as any).fd_seek(t, r);
          return (i.setBigInt64(n, a, true), s);
        }
      },
      fd_sync: (e: any) => (void 0 != l.fds[e] ? (l.fds[e] as any).fd_sync() : 8),
      fd_tell(e: any, t: any) {
        let r = new DataView(l.inst.exports.memory.buffer);
        if (void 0 == l.fds[e]) return 8;
        {
          let { ret: n, offset: i } = (l.fds[e] as any).fd_tell();
          return (r.setBigUint64(t, i, true), n);
        }
      },
      fd_write(e: any, t: any, n: any, i: any) {
        let s = new DataView(l.inst.exports.memory.buffer),
          a = new Uint8Array(l.inst.exports.memory.buffer);
        if (void 0 == l.fds[e]) return 8;
        {
          let f = r.read_bytes_array(s, t, n),
            d = 0;
          for (let t of f) {
            let r = a.slice(t.buf, t.buf + t.buf_len),
              { ret: n, nwritten: f } = (l.fds[e] as any).fd_write(r);
            if (0 != n) return (s.setUint32(i, d, true), n);
            if (((d += f), f != r.byteLength)) break;
          }
          return (s.setUint32(i, d, true), 0);
        }
      },
      path_create_directory(e: any, t: any, r: any) {
        let n = new Uint8Array(l.inst.exports.memory.buffer);
        if (void 0 == l.fds[e]) return 8;
        {
          let i = new TextDecoder("utf-8").decode(n.slice(t, t + r));
          return (l.fds[e] as any).path_create_directory(i);
        }
      },
      path_filestat_get(e: any, t: any, r: any, n: any, i: any) {
        let s = new DataView(l.inst.exports.memory.buffer),
          a = new Uint8Array(l.inst.exports.memory.buffer);
        if (void 0 == l.fds[e]) return 8;
        {
          let f = new TextDecoder("utf-8").decode(a.slice(r, r + n)),
            { ret: d, filestat: o } = (l.fds[e] as any).path_filestat_get(t, f);
          return (null != o && o.write_bytes(s, i), d);
        }
      },
      path_filestat_set_times(e: any, t: any, r: any, n: any, i: any, s: any, a: any) {
        let f = new Uint8Array(l.inst.exports.memory.buffer);
        if (void 0 == l.fds[e]) return 8;
        {
          let d = new TextDecoder("utf-8").decode(f.slice(r, r + n));
          return (l.fds[e] as any).path_filestat_set_times(t, d, i, s, a);
        }
      },
      path_link(e: any, t: any, r: any, n: any, i: any, s: any, a: any) {
        let f = new Uint8Array(l.inst.exports.memory.buffer);
        if (void 0 == l.fds[e] || void 0 == l.fds[i]) return 8;
        {
          let d = new TextDecoder("utf-8").decode(f.slice(r, r + n)),
            o = new TextDecoder("utf-8").decode(f.slice(s, s + a)),
            { ret: u, inode_obj: _ } = (l.fds[e] as any).path_lookup(d, t);
          return null == _ ? u : (l.fds[i] as any).path_link(o, _, false);
        }
      },
      path_open(e: any, t: any, r: any, n: any, i: any, s: any, a: any, f: any, o: any) {
        let u = new DataView(l.inst.exports.memory.buffer),
          _ = new Uint8Array(l.inst.exports.memory.buffer);
        if (void 0 == l.fds[e]) return 8;
        {
          let c = new TextDecoder("utf-8").decode(_.slice(r, r + n));
          d.log(c);
          let { ret: h, fd_obj: b } = (l.fds[e] as any).path_open(t, c, i, s, a, f);
          if (0 != h) return h;
          l.fds.push(b || void 0);
          let p = l.fds.length - 1;
          return (u.setUint32(o, p, true), 0);
        }
      },
      path_readlink(e: any, t: any, r: any, n: any, i: any, s: any) {
        let a = new DataView(l.inst.exports.memory.buffer),
          f = new Uint8Array(l.inst.exports.memory.buffer);
        if (void 0 == l.fds[e]) return 8;
        {
          let o = new TextDecoder("utf-8").decode(f.slice(t, t + r));
          d.log(o);
          let { ret: u, data: _ } = (l.fds[e] as any).path_readlink(o);
          if (null != _) {
            let e = new TextEncoder().encode(_);
            if (e.length > i) return (a.setUint32(s, 0, true), 8);
            (f.set(e, n), a.setUint32(s, e.length, true));
          }
          return u;
        }
      },
      path_remove_directory(e: any, t: any, r: any) {
        let n = new Uint8Array(l.inst.exports.memory.buffer);
        if (void 0 == l.fds[e]) return 8;
        {
          let i = new TextDecoder("utf-8").decode(n.slice(t, t + r));
          return (l.fds[e] as any).path_remove_directory(i);
        }
      },
      path_rename(e: any, t: any, r: any, n: any, i: any, s: any) {
        let a = new Uint8Array(l.inst.exports.memory.buffer);
        if (void 0 == l.fds[e] || void 0 == l.fds[n]) return 8;
        {
          let f = new TextDecoder("utf-8").decode(a.slice(t, t + r)),
            d = new TextDecoder("utf-8").decode(a.slice(i, i + s)),
            { ret: o, inode_obj: u } = (l.fds[e] as any).path_unlink(f);
          if (null == u) return o;
          if (0 != (o = (l.fds[n] as any).path_link(d, u, true)) && 0 != (l.fds[e] as any).path_link(f, u, true))
            throw "path_link should always return success when relinking an inode back to the original place";
          return o;
        }
      },
      path_symlink(e: any, t: any, r: any, n: any, i: any) {
        let s = new Uint8Array(l.inst.exports.memory.buffer);
        return void 0 != l.fds[r]
          ? (new TextDecoder("utf-8").decode(s.slice(e, e + t)), new TextDecoder("utf-8").decode(s.slice(n, n + i)), 58)
          : 8;
      },
      path_unlink_file(e: any, t: any, r: any) {
        let n = new Uint8Array(l.inst.exports.memory.buffer);
        if (void 0 == l.fds[e]) return 8;
        {
          let i = new TextDecoder("utf-8").decode(n.slice(t, t + r));
          return (l.fds[e] as any).path_unlink_file(i);
        }
      },
      poll_oneoff(e: any, t: any, r: any) {
        throw "async io not supported";
      },
      proc_exit(e: any) {
        throw new o(e);
      },
      proc_raise(e: any) {
        throw "raised signal " + e;
      },
      sched_yield() {},
      random_get(e: any, t: any) {
        let r = new Uint8Array(l.inst.exports.memory.buffer).subarray(e, e + t);
        if ("crypto" in globalThis) for (let e = 0; e < t; e += 65536) crypto.getRandomValues(r.subarray(e, e + 65536));
        else for (let e = 0; e < t; e++) r[e] = (256 * Math.random()) | 0;
      },
      sock_recv(e: any, t: any, r: any) {
        throw "sockets not supported";
      },
      sock_send(e: any, t: any, r: any) {
        throw "sockets not supported";
      },
      sock_shutdown(e: any, t: any) {
        throw "sockets not supported";
      },
      sock_accept(e: any, t: any) {
        throw "sockets not supported";
      },
    };
  }
}
class _ {
  fd_allocate(e: any, t: any): any {
    return 58;
  }
  fd_close(): any {
    return 0;
  }
  fd_fdstat_get(): any {
    return {
      ret: 58,
      fdstat: null,
    };
  }
  fd_fdstat_set_flags(e: any): any {
    return 58;
  }
  fd_fdstat_set_rights(e: any, t: any): any {
    return 58;
  }
  fd_filestat_get(): any {
    return {
      ret: 58,
      filestat: null,
    };
  }
  fd_filestat_set_size(e: any): any {
    return 58;
  }
  fd_filestat_set_times(e: any, t: any, r: any): any {
    return 58;
  }
  fd_pread(e: any, t: any): any {
    return {
      ret: 58,
      data: new Uint8Array(),
    };
  }
  fd_prestat_get(): any {
    return {
      ret: 58,
      prestat: null,
    };
  }
  fd_pwrite(e: any, t: any): any {
    return {
      ret: 58,
      nwritten: 0,
    };
  }
  fd_read(e: any): any {
    return {
      ret: 58,
      data: new Uint8Array(),
    };
  }
  fd_readdir_single(e: any): any {
    return {
      ret: 58,
      dirent: null,
    };
  }
  fd_seek(e: any, t: any): any {
    return {
      ret: 58,
      offset: 0n,
    };
  }
  fd_sync(): any {
    return 0;
  }
  fd_tell(): any {
    return {
      ret: 58,
      offset: 0n,
    };
  }
  fd_write(e: any): any {
    return {
      ret: 58,
      nwritten: 0,
    };
  }
  path_create_directory(e: any): any {
    return 58;
  }
  path_filestat_get(e: any, t: any): any {
    return {
      ret: 58,
      filestat: null,
    };
  }
  path_filestat_set_times(e: any, t: any, r: any, n: any, i: any): any {
    return 58;
  }
  path_link(e: any, t: any, r: any): any {
    return 58;
  }
  path_unlink(e: any): any {
    return {
      ret: 58,
      inode_obj: null,
    };
  }
  path_lookup(e: any, t: any): any {
    return {
      ret: 58,
      inode_obj: null,
    };
  }
  path_open(e: any, t: any, r: any, n: any, i: any, s: any): any {
    return {
      ret: 54,
      fd_obj: null,
    };
  }
  path_readlink(e: any): any {
    return {
      ret: 58,
      data: null,
    };
  }
  path_remove_directory(e: any): any {
    return 58;
  }
  path_rename(e: any, t: any, r: any): any {
    return 58;
  }
  path_unlink_file(e: any): any {
    return 58;
  }
}
class c {}
class h extends _ {
  file;
  file_pos = 0n;
  constructor(e: any) {
    (super(), (this.file = e));
  }
  fd_allocate(e: any, t: any) {
    if (this.file.size > e + t) {
    } else {
      let r = new Uint8Array(Number(e + t));
      (r.set(this.file.data, 0), (this.file.data = r));
    }
    return 0;
  }
  fd_fdstat_get() {
    return {
      ret: 0,
      fdstat: new i(4, 0),
    };
  }
  fd_filestat_set_size(e: any) {
    if (this.file.size > e) this.file.data = new Uint8Array(this.file.data.buffer.slice(0, Number(e)));
    else {
      let t = new Uint8Array(Number(e));
      (t.set(this.file.data, 0), (this.file.data = t));
    }
    return 0;
  }
  fd_read(e: any) {
    let t = this.file.data.slice(Number(this.file_pos), Number(this.file_pos + BigInt(e)));
    return (
      (this.file_pos += BigInt(t.length)),
      {
        ret: 0,
        data: t,
      }
    );
  }
  fd_pread(e: any, t: any) {
    return {
      ret: 0,
      data: this.file.data.slice(Number(t), Number(t + BigInt(e))),
    };
  }
  fd_seek(e: any, t: any) {
    let r;
    switch (t) {
      case 0:
        r = e;
        break;
      case 1:
        r = this.file_pos + e;
        break;
      case 2:
        r = BigInt(this.file.data.byteLength) + e;
        break;
      default:
        return {
          ret: 28,
          offset: 0n,
        };
    }
    return r < 0
      ? {
          ret: 28,
          offset: 0n,
        }
      : ((this.file_pos = r),
        {
          ret: 0,
          offset: this.file_pos,
        });
  }
  fd_tell() {
    return {
      ret: 0,
      offset: this.file_pos,
    };
  }
  fd_write(e: any) {
    if (this.file.readonly)
      return {
        ret: 8,
        nwritten: 0,
      };
    if (this.file_pos + BigInt(e.byteLength) > this.file.size) {
      let t = this.file.data;
      ((this.file.data = new Uint8Array(Number(this.file_pos + BigInt(e.byteLength)))), this.file.data.set(t));
    }
    return (
      this.file.data.set(e, Number(this.file_pos)),
      (this.file_pos += BigInt(e.byteLength)),
      {
        ret: 0,
        nwritten: e.byteLength,
      }
    );
  }
  fd_pwrite(e: any, t: any) {
    if (this.file.readonly)
      return {
        ret: 8,
        nwritten: 0,
      };
    if (t + BigInt(e.byteLength) > this.file.size) {
      let r = this.file.data;
      ((this.file.data = new Uint8Array(Number(t + BigInt(e.byteLength)))), this.file.data.set(r));
    }
    return (
      this.file.data.set(e, Number(t)),
      {
        ret: 0,
        nwritten: e.byteLength,
      }
    );
  }
  fd_filestat_get() {
    return {
      ret: 0,
      filestat: this.file.stat(),
    };
  }
}
class b extends _ {
  dir;
  constructor(e: any) {
    (super(), (this.dir = e));
  }
  fd_seek(e: any, t: any) {
    return {
      ret: 8,
      offset: 0n,
    };
  }
  fd_tell() {
    return {
      ret: 8,
      offset: 0n,
    };
  }
  fd_allocate(e: any, t: any) {
    return 8;
  }
  fd_fdstat_get() {
    return {
      ret: 0,
      fdstat: new i(3, 0),
    };
  }
  fd_readdir_single(e: any) {
    if ((d.enabled && (d.log("readdir_single", e), d.log(e, this.dir.contents.keys())), 0n == e))
      return {
        ret: 0,
        dirent: new n(1n, ".", 3),
      };
    if (1n == e)
      return {
        ret: 0,
        dirent: new n(2n, "..", 3),
      };
    if (e >= BigInt(this.dir.contents.size) + 2n)
      return {
        ret: 0,
        dirent: null,
      };
    let [t, r] = (Array.from(this.dir.contents.entries()) as any[])[Number(e - 2n)];
    return {
      ret: 0,
      dirent: new n(e + 1n, t, r.stat().filetype),
    };
  }
  path_filestat_get(e: any, t: any) {
    let { ret: r, path: n } = w.from(t);
    if (null == n)
      return {
        ret: r,
        filestat: null,
      };
    let { ret: i, entry: s } = this.dir.get_entry_for_path(n);
    return null == s
      ? {
          ret: i,
          filestat: null,
        }
      : {
          ret: 0,
          filestat: s.stat(),
        };
  }
  path_lookup(e: any, t: any) {
    let { ret: r, path: n } = w.from(e);
    if (null == n)
      return {
        ret: r,
        inode_obj: null,
      };
    let { ret: i, entry: s } = this.dir.get_entry_for_path(n);
    return null == s
      ? {
          ret: i,
          inode_obj: null,
        }
      : {
          ret: 0,
          inode_obj: s,
        };
  }
  path_open(e: any, t: any, r: any, n: any, i: any, s: any) {
    let { ret: l, path: a } = w.from(t);
    if (null == a)
      return {
        ret: l,
        fd_obj: null,
      };
    let { ret: f, entry: d } = this.dir.get_entry_for_path(a);
    if (null == d) {
      if (44 != f)
        return {
          ret: f,
          fd_obj: null,
        };
      if ((1 & r) != 1)
        return {
          ret: 44,
          fd_obj: null,
        };
      {
        let { ret: e, entry: n } = this.dir.create_entry_for_path(t, (2 & r) == 2);
        if (null == n)
          return {
            ret: e,
            fd_obj: null,
          };
        d = n;
      }
    } else if ((4 & r) == 4)
      return {
        ret: 20,
        fd_obj: null,
      };
    return (2 & r) == 2 && 3 !== d.stat().filetype
      ? {
          ret: 54,
          fd_obj: null,
        }
      : d.path_open(r, n, s);
  }
  path_create_directory(e: any) {
    return this.path_open(0, e, 3, 0n, 0n, 0).ret;
  }
  path_link(e: any, t: any, r: any) {
    let { ret: n, path: i } = w.from(e);
    if (null == i) return n;
    if (i.is_dir) return 44;
    let { ret: s, parent_entry: l, filename: a, entry: f } = this.dir.get_parent_dir_and_entry_for_path(i, true);
    if (null == l || null == a) return s;
    if (null != f) {
      let e = 3 == t.stat().filetype,
        n = 3 == f.stat().filetype;
      if (e && n) {
        if (!r || !(f instanceof m)) return 20;
        else if (0 != f.contents.size) return 55;
      } else if (e && !n) return 54;
      else if (!e && n) return 31;
      else if (4 != t.stat().filetype || 4 != f.stat().filetype) return 20;
    }
    return r || 3 != t.stat().filetype ? (l.contents.set(a, t), 0) : 63;
  }
  path_unlink(e: any) {
    let { ret: t, path: r } = w.from(e);
    if (null == r)
      return {
        ret: t,
        inode_obj: null,
      };
    let { ret: n, parent_entry: i, filename: s, entry: l } = this.dir.get_parent_dir_and_entry_for_path(r, true);
    return null == i || null == s
      ? {
          ret: n,
          inode_obj: null,
        }
      : null == l
        ? {
            ret: 44,
            inode_obj: null,
          }
        : (i.contents.delete(s),
          {
            ret: 0,
            inode_obj: l,
          });
  }
  path_unlink_file(e: any) {
    let { ret: t, path: r } = w.from(e);
    if (null == r) return t;
    let { ret: n, parent_entry: i, filename: s, entry: l } = this.dir.get_parent_dir_and_entry_for_path(r, false);
    return null == i || null == s || null == l ? n : 3 === l.stat().filetype ? 31 : (i.contents.delete(s), 0);
  }
  path_remove_directory(e: any) {
    let { ret: t, path: r } = w.from(e);
    if (null == r) return t;
    let { ret: n, parent_entry: i, filename: s, entry: l } = this.dir.get_parent_dir_and_entry_for_path(r, false);
    return null == i || null == s || null == l
      ? n
      : l instanceof m && 3 === l.stat().filetype
        ? 0 !== l.contents.size
          ? 55
          : 44 * Number(!i.contents.delete(s))
        : 54;
  }
  fd_filestat_get() {
    return {
      ret: 0,
      filestat: this.dir.stat(),
    };
  }
  fd_filestat_set_size(e: any) {
    return 8;
  }
  fd_read(e: any) {
    return {
      ret: 8,
      data: new Uint8Array(),
    };
  }
  fd_pread(e: any, t: any) {
    return {
      ret: 8,
      data: new Uint8Array(),
    };
  }
  fd_write(e: any) {
    return {
      ret: 8,
      nwritten: 0,
    };
  }
  fd_pwrite(e: any, t: any) {
    return {
      ret: 8,
      nwritten: 0,
    };
  }
}
class p extends b {
  prestat_name;
  constructor(e: any, t: any) {
    (super(new m(t)), (this.prestat_name = e));
  }
  fd_prestat_get() {
    return {
      ret: 0,
      prestat: a.dir(this.prestat_name),
    };
  }
}
class y extends c {
  data;
  readonly;
  constructor(e: any, t?: any) {
    (super(), (this.data = new Uint8Array(e)), (this.readonly = !!t?.readonly));
  }
  path_open(e: any, t: any, r: any) {
    if (this.readonly && (t & BigInt(64)) == BigInt(64))
      return {
        ret: 63,
        fd_obj: null,
      };
    if ((8 & e) == 8) {
      if (this.readonly)
        return {
          ret: 63,
          fd_obj: null,
        };
      this.data = new Uint8Array([]);
    }
    let n = new h(this);
    return (
      1 & r && n.fd_seek(0n, 2),
      {
        ret: 0,
        fd_obj: n,
      }
    );
  }
  get size() {
    return BigInt(this.data.byteLength);
  }
  stat() {
    return new s(4, this.size);
  }
}
class w {
  parts: any[] = [];
  is_dir = false;
  static from(e: any) {
    let t = new w();
    if (((t.is_dir = e.endsWith("/")), e.startsWith("/")))
      return {
        ret: 76,
        path: null,
      };
    if (e.includes("\0"))
      return {
        ret: 28,
        path: null,
      };
    for (let r of e.split("/"))
      if ("" !== r && "." !== r) {
        if (".." === r) {
          if (void 0 == t.parts.pop())
            return {
              ret: 76,
              path: null,
            };
          continue;
        }
        t.parts.push(r);
      }
    return {
      ret: 0,
      path: t,
    };
  }
  to_path_string() {
    let e = this.parts.join("/");
    return (this.is_dir && (e += "/"), e);
  }
}
class m extends c {
  contents;
  constructor(e: any) {
    (super(), e instanceof Array ? (this.contents = new Map(e)) : (this.contents = e));
  }
  path_open(e: any, t: any, r: any) {
    return {
      ret: 0,
      fd_obj: new b(this),
    };
  }
  stat() {
    return new s(3, 0n);
  }
  get_entry_for_path(e: any) {
    let t = this;
    for (let r of e.parts) {
      if (!(t instanceof m))
        return {
          ret: 54,
          entry: null,
        };
      let e = t.contents.get(r);
      if (void 0 === e)
        return (
          d.log(r),
          {
            ret: 44,
            entry: null,
          }
        );
      t = e;
    }
    return e.is_dir && 3 != t.stat().filetype
      ? {
          ret: 54,
          entry: null,
        }
      : {
          ret: 0,
          entry: t,
        };
  }
  get_parent_dir_and_entry_for_path(e: any, t: any) {
    let r = e.parts.pop();
    if (void 0 === r)
      return {
        ret: 28,
        parent_entry: null,
        filename: null,
        entry: null,
      };
    let { ret: n, entry: i } = this.get_entry_for_path(e);
    if (null == i)
      return {
        ret: n,
        parent_entry: null,
        filename: null,
        entry: null,
      };
    if (!(i instanceof m))
      return {
        ret: 54,
        parent_entry: null,
        filename: null,
        entry: null,
      };
    let s = i.contents.get(r);
    if (void 0 === s)
      if (!t)
        return {
          ret: 44,
          parent_entry: null,
          filename: null,
          entry: null,
        };
      else
        return {
          ret: 0,
          parent_entry: i,
          filename: r,
          entry: null,
        };
    return e.is_dir && 3 != s.stat().filetype
      ? {
          ret: 54,
          parent_entry: null,
          filename: null,
          entry: null,
        }
      : {
          ret: 0,
          parent_entry: i,
          filename: r,
          entry: s,
        };
  }
  create_entry_for_path(e: any, t: any) {
    let r,
      { ret: n, path: i } = w.from(e);
    if (null == i)
      return {
        ret: n,
        entry: null,
      };
    let { ret: s, parent_entry: l, filename: a, entry: f } = this.get_parent_dir_and_entry_for_path(i, true);
    return null == l || null == a
      ? {
          ret: s,
          entry: null,
        }
      : null != f
        ? {
            ret: 20,
            entry: null,
          }
        : (d.log("create", i),
          (r = t ? new m(new Map()) : new y(new ArrayBuffer())),
          l.contents.set(a, r),
          {
            ret: 0,
            entry: (f = r),
          });
  }
  get_file(e: any) {
    let t = this.contents.get(e);
    return t instanceof y ? t : null;
  }
}
async function g() {
  console.time("init");
  let e: any = [],
    t: any = new U(e),
    r: any = new U(e),
    n: any = new U(e),
    i = new p("/tmp", []),
    s = new p("/", [["main.rs", new y(new Uint8Array())]]),
    [l, a] = await Promise.all([
      WebAssembly.compileStreaming(
        fetchAsset("/wasm-rustc/bin/miri.opt.1718474653.wasm").finally(() =>
          postMessage({
            downloaded: "miri.opt.1718474653.wasm",
          }),
        ),
      ),
      A(),
    ]),
    f = [t, r, n, i, a, s],
    d = new u(
      [
        "miri",
        "--sysroot",
        "/sysroot",
        "main.rs",
        "--target",
        "x86_64-unknown-linux-gnu",
        "-Zmir-opt-level=3",
        "-Zmiri-ignore-leaks",
        "-Zmiri-permissive-provenance",
        "-Zmiri-preemption-rate=0",
        "-Zmiri-disable-alignment-check",
        "-Zmiri-disable-data-race-detector",
        "-Zmiri-disable-stacked-borrows",
        "-Zmiri-disable-validation",
        "-Zmir-emit-retag=false",
        "-Zmiri-disable-isolation",
        "-Zmiri-panic-on-unsupported",
        "--color=always",
      ],
      [],
      f,
      {
        debug: false,
      },
    );
  return (console.timeEnd("init"), new x(l, d, f, t, r, n));
}
class x {
  miri;
  wasi;
  fds;
  stdin;
  stdout;
  stderr;
  next_thread_id;
  constructor(e: any, t: any, r: any, n: any, i: any, s: any) {
    ((this.miri = e),
      (this.wasi = t),
      (this.stdin = n),
      (this.stdout = s),
      (this.stderr = i),
      (this.fds = r),
      (this.next_thread_id = 1));
  }
  async run(e: any, t = false) {
    var r, n: any, i;
    let s;
    if ((this.stdin.clear(), this.stdout.clear(), this.stderr.clear(), e.includes("fn main("))) s = e;
    else {
      let r = `let _code = (|| {
${e}
})();`;
      (t && (r += '\nif std::any::Any::type_id(&_code) != std::any::TypeId::of::<()>() { println!("{_code:?}") }'),
        (s = `fn main() {
${r}
}`));
    }
    this.fds[5].dir.get_file("main.rs").data = ((i = s), new TextEncoder().encode(i));
    let l: any = await WebAssembly.instantiate(this.miri, {
      env: {
        memory: new WebAssembly.Memory({
          initial: 256,
          maximum: 4096,
          shared: false,
        }),
      },
      wasi: {
        "thread-spawn": function (e: any) {
          let t = (this as any).next_thread_id++;
          return ((l as any).exports.wasi_thread_start(t, e), t);
        },
      },
      wasi_snapshot_preview1:
        ((r = this.wasi.wasiImport),
        (n = ["fd_prestat_get"]),
        new Proxy(r, {
          get(e, t, r) {
            let i = Reflect.get(e, t, r);
            return n.includes(t)
              ? i
              : function (...e: any[]) {
                  return Reflect.apply(i, r, e);
                };
          },
        })),
    });
    try {
      (console.time("miri execution"), this.wasi.start(l), console.timeEnd("miri execution"));
    } catch (e: any) {
      return this.stdout.text() || e.message;
    }
    return this.stdout.text();
  }
}
class U extends _ {
  out;
  constructor(e: any[] = []) {
    (super(), (this.out = e));
  }
  fd_write(e: any) {
    return (
      this.out.push(e),
      {
        ret: 0,
        nwritten: e.byteLength,
      }
    );
  }
  clear() {
    this.out.length = 0;
  }
  text() {
    let e = new TextDecoder("utf-8"),
      t = "";
    for (let r of this.out) t += e.decode(r);
    return t;
  }
}
// FIX(deploy): files over Cloudflare's 25 MiB asset limit are stored gzipped
// (*.gz) and inflated here.
const GZIPPED = new Set(["miri.opt.1718474653.wasm", "libcore-4b8e8a815d049db3.rlib"]);
async function fetchAsset(e: string): Promise<Response> {
  const name = e.slice(e.lastIndexOf("/") + 1);
  if (!GZIPPED.has(name)) return k(e);
  const res = await k(e + ".gz");
  if (!res.ok || !res.body) return res;
  const type = name.endsWith(".wasm") ? "application/wasm" : "application/octet-stream";
  return new Response(res.body.pipeThrough(new DecompressionStream("gzip")), { headers: { "Content-Type": type } });
}
async function v(e: any) {
  return new y(
    await fetchAsset(e)
      .then((e) => e.blob())
      .then((e) => e.arrayBuffer()),
  );
}
async function k(e: any) {
  e = "" + e;
  try {
    caches;
  } catch (t) {
    return await fetch(e, {
      cache: "force-cache",
    });
  }
  let t = await caches.open("rust-quest"),
    r = new URL(e, self.location.origin).href,
    n = await t.match(r);
  if (n) return n;
  let i = await fetch(e);
  return (t.put(r, i.clone()), i);
}
async function A() {
  return new p("/sysroot", [
    [
      "lib",
      new m([
        [
          "rustlib",
          new m([
            ["wasm32-wasi", new m([["lib", new m([])]])],
            [
              "x86_64-unknown-linux-gnu",
              new m([
                [
                  "lib",
                  new m(
                    await (async function () {
                      let e = new Map(),
                        t = [
                          "libaddr2line-b8754aeb03c02354.rlib",
                          "libadler-05c3545f6cd12159.rlib",
                          "liballoc-0dab879bc41cd6bd.rlib",
                          "libcfg_if-c7fd2cef50341546.rlib",
                          "libcompiler_builtins-a99947d020d809d6.rlib",
                          "libcore-4b8e8a815d049db3.rlib",
                          "libgetopts-bbb75529e85d129d.rlib",
                          "libgimli-598847d27d7a3cbf.rlib",
                          "libhashbrown-d2ff91fdf93cacb2.rlib",
                          "liblibc-dc63949c664c3fce.rlib",
                          "libmemchr-2d3a423be1a6cb96.rlib",
                          "libminiz_oxide-b109506a0ccc4c6a.rlib",
                          "libobject-7b48def7544c748b.rlib",
                          "libpanic_abort-c93441899b93b849.rlib",
                          "libpanic_unwind-11d9ba05b60bf694.rlib",
                          "libproc_macro-1a7f7840bb9983dc.rlib",
                          "librustc_demangle-59342a335246393d.rlib",
                          "librustc_std_workspace_alloc-552b185085090ff6.rlib",
                          "librustc_std_workspace_core-5d8a121daa7eeaa9.rlib",
                          "librustc_std_workspace_std-97f43841ce452f7d.rlib",
                          "libstd-bdedb7706a556da2.rlib",
                          "libstd-bdedb7706a556da2.so",
                          "libstd_detect-cca21eebc4281add.rlib",
                          "libsysroot-f654e185be3ffebd.rlib",
                          "libtest-f06fa3fbc201c558.rlib",
                          "libunicode_width-19a0dcd589fa0877.rlib",
                          "libunwind-747b693f90af9445.rlib",
                        ].map(async (t) => {
                          e.set(
                            t,
                            await v("/wasm-rustc/lib/rustlib/x86_64-unknown-linux-gnu/lib/" + t).finally(() =>
                              postMessage({
                                downloaded: t,
                              }),
                            ),
                          );
                        });
                      return (await Promise.all(t), e);
                    })(),
                  ),
                ],
              ]),
            ],
          ]),
        ],
      ]),
    ],
  ]);
}
(async () => {
  let e = await g();
  (addEventListener("message", async (t) => {
    let { code: r, printLast: n } = t.data;
    postMessage({
      result: await e.run(r, n),
    });
  }),
    postMessage({
      loaded: true,
    }));
})();
