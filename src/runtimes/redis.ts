/**
 * redis runtime.
 *
 * Recovered from the production bundle of hypercode.run (the original source
 * repository was lost) and machine-converted to TypeScript. Local identifiers
 * are still the minifier's; behavior matches the last production deployment
 * apart from the fixes marked "FIX:".
 */
import type { Runner } from "./types";

function tj(e: any) {
  return null === e ? "(nil)" : `"${e}"`;
}

function tO(e: any) {
  return `(integer) ${e}`;
}

function tB(e: any) {
  return 0 === e.length
    ? "(empty array)"
    : e.map((e: any, t: any) => `${t + 1}) ${null === e ? "(nil)" : `"${e}"`}`).join("\n");
}

function tP(e: any) {
  return `(error) ${e}`;
}

class tz {
  store = new Map();
  inMulti = false;
  txQueue: any[] = [];
  reset() {
    (this.store.clear(), (this.inMulti = false), (this.txQueue = []));
  }
  now() {
    return Date.now();
  }
  isExpired(e: any) {
    let t = this.store.get(e);
    return !!t && undefined !== t.expireAt && this.now() > t.expireAt;
  }
  getEntry(e: any) {
    let t = this.store.get(e);
    if (t) return undefined !== t.expireAt && this.now() > t.expireAt ? void this.store.delete(e) : t;
  }
  getString(e: any) {
    let t = this.getEntry(e);
    if (!t) return null;
    if ("string" !== t.type) throw Error("WRONGTYPE Operation against a key holding the wrong kind of value");
    return t.value;
  }
  getList(e: any) {
    let t = this.getEntry(e);
    if (!t) return [];
    if ("list" !== t.type) throw Error("WRONGTYPE Operation against a key holding the wrong kind of value");
    return t.value;
  }
  getOrCreateList(e: any) {
    let t = this.getEntry(e);
    if (!t) {
      let t: any = [];
      return (
        this.store.set(e, {
          type: "list",
          value: t,
        }),
        t
      );
    }
    if ("list" !== t.type) throw Error("WRONGTYPE Operation against a key holding the wrong kind of value");
    return t.value;
  }
  getSet(e: any) {
    let t = this.getEntry(e);
    if (!t) return new Set();
    if ("set" !== t.type) throw Error("WRONGTYPE Operation against a key holding the wrong kind of value");
    return t.value;
  }
  getOrCreateSet(e: any) {
    let t = this.getEntry(e);
    if (!t) {
      let t = new Set();
      return (
        this.store.set(e, {
          type: "set",
          value: t,
        }),
        t
      );
    }
    if ("set" !== t.type) throw Error("WRONGTYPE Operation against a key holding the wrong kind of value");
    return t.value;
  }
  getHash(e: any) {
    let t = this.getEntry(e);
    if (!t) return new Map();
    if ("hash" !== t.type) throw Error("WRONGTYPE Operation against a key holding the wrong kind of value");
    return t.value;
  }
  getOrCreateHash(e: any) {
    let t = this.getEntry(e);
    if (!t) {
      let t = new Map();
      return (
        this.store.set(e, {
          type: "hash",
          value: t,
        }),
        t
      );
    }
    if ("hash" !== t.type) throw Error("WRONGTYPE Operation against a key holding the wrong kind of value");
    return t.value;
  }
  getZSet(e: any): Map<string, number> {
    let t = this.getEntry(e);
    if (!t) return new Map();
    if ("zset" !== t.type) throw Error("WRONGTYPE Operation against a key holding the wrong kind of value");
    return t.value;
  }
  getOrCreateZSet(e: any) {
    let t = this.getEntry(e);
    if (!t) {
      let t = new Map();
      return (
        this.store.set(e, {
          type: "zset",
          value: t,
        }),
        t
      );
    }
    if ("zset" !== t.type) throw Error("WRONGTYPE Operation against a key holding the wrong kind of value");
    return t.value;
  }
  zsetSorted(e: any) {
    return Array.from(this.getZSet(e).entries())
      .map(([e, t]) => ({
        member: e,
        score: t,
      }))
      .sort((e, t) => (e as any).score - (t as any).score || (e as any).member.localeCompare((t as any).member));
  }
  executeCommand(e: any): any {
    if (0 === e.length) return "";
    let t = e[0].toUpperCase(),
      n = e.slice(1);
    if ("MULTI" === t)
      return this.inMulti
        ? tP("ERR MULTI calls can not be nested")
        : ((this.inMulti = true), (this.txQueue = []), "OK");
    if ("DISCARD" === t)
      return this.inMulti ? ((this.inMulti = false), (this.txQueue = []), "OK") : tP("ERR DISCARD without MULTI");
    if ("EXEC" === t) {
      if (!this.inMulti) return tP("ERR EXEC without MULTI");
      this.inMulti = false;
      let e: any = this.txQueue.map((e): any => this.executeCommand(e));
      return ((this.txQueue = []), 0 === e.length)
        ? "(empty array)"
        : e.map((e: any, t: any) => `${t + 1}) ${e}`).join("\n");
    }
    if (this.inMulti) return (this.txQueue.push(e), "QUEUED");
    try {
      return this.dispatch(t, n);
    } catch (e) {
      return tP(e instanceof Error ? e.message : String(e));
    }
  }
  dispatch(e: any, t: any) {
    switch (e) {
      case "SET":
        return this.SET(t);
      case "GET":
        return this.GET(t);
      case "DEL":
        return this.DEL(t);
      case "EXISTS":
        return this.EXISTS(t);
      case "MSET":
        return this.MSET(t);
      case "MGET":
        return this.MGET(t);
      case "APPEND":
        return this.APPEND(t);
      case "STRLEN":
        return this.STRLEN(t);
      case "GETSET":
        return this.GETSET(t);
      case "SETNX":
        return this.SETNX(t);
      case "SETEX":
        return this.SETEX(t);
      case "GETDEL":
        return this.GETDEL(t);
      case "EXPIRE":
        return this.EXPIRE(t);
      case "EXPIREAT":
        return this.EXPIREAT(t);
      case "TTL":
        return this.TTL(t);
      case "PTTL":
        return this.PTTL(t);
      case "PERSIST":
        return this.PERSIST(t);
      case "PEXPIRE":
        return this.PEXPIRE(t);
      case "INCR":
        return this.INCR(t);
      case "INCRBY":
        return this.INCRBY(t);
      case "DECR":
        return this.DECR(t);
      case "DECRBY":
        return this.DECRBY(t);
      case "INCRBYFLOAT":
        return this.INCRBYFLOAT(t);
      case "LPUSH":
        return this.LPUSH(t);
      case "RPUSH":
        return this.RPUSH(t);
      case "LRANGE":
        return this.LRANGE(t);
      case "LPOP":
        return this.LPOP(t);
      case "RPOP":
        return this.RPOP(t);
      case "LLEN":
        return this.LLEN(t);
      case "LINDEX":
        return this.LINDEX(t);
      case "LSET":
        return this.LSET(t);
      case "SADD":
        return this.SADD(t);
      case "SMEMBERS":
        return this.SMEMBERS(t);
      case "SISMEMBER":
        return this.SISMEMBER(t);
      case "SCARD":
        return this.SCARD(t);
      case "SUNION":
        return this.SUNION(t);
      case "SINTER":
        return this.SINTER(t);
      case "SDIFF":
        return this.SDIFF(t);
      case "SREM":
        return this.SREM(t);
      case "HSET":
        return this.HSET(t);
      case "HGET":
        return this.HGET(t);
      case "HGETALL":
        return this.HGETALL(t);
      case "HDEL":
        return this.HDEL(t);
      case "HKEYS":
        return this.HKEYS(t);
      case "HVALS":
        return this.HVALS(t);
      case "HEXISTS":
        return this.HEXISTS(t);
      case "HLEN":
        return this.HLEN(t);
      case "HMGET":
        return this.HMGET(t);
      case "HINCRBY":
        return this.HINCRBY(t);
      case "ZADD":
        return this.ZADD(t);
      case "ZRANGE":
        return this.ZRANGE(t);
      case "ZRANK":
        return this.ZRANK(t);
      case "ZSCORE":
        return this.ZSCORE(t);
      case "ZCARD":
        return this.ZCARD(t);
      case "ZINCRBY":
        return this.ZINCRBY(t);
      case "ZREVRANK":
        return this.ZREVRANK(t);
      case "ZREVRANGE":
        return this.ZREVRANGE(t);
      case "ZRANGEBYSCORE":
        return this.ZRANGEBYSCORE(t);
      case "ZREM":
        return this.ZREM(t);
      case "XADD":
        return this.XADD(t);
      case "XLEN":
        return this.XLEN(t);
      case "XRANGE":
        return this.XRANGE(t);
      case "XREVRANGE":
        return this.XREVRANGE(t);
      case "XREAD":
        return this.XREAD(t);
      case "XTRIM":
        return this.XTRIM(t);
      case "GEOADD":
        return this.GEOADD(t);
      case "GEODIST":
        return this.GEODIST(t);
      case "GEOPOS":
        return this.GEOPOS(t);
      case "GEOMEMBERS":
        return this.GEOMEMBERS(t);
      case "GEOSEARCH":
        return this.GEOSEARCH(t);
      case "KEYS":
        return this.KEYS(t);
      case "TYPE":
        return this.TYPE(t);
      case "RENAME":
        return this.RENAME(t);
      case "COPY":
        return this.COPY(t);
      case "SCAN":
        return this.SCAN(t);
      case "PFADD":
        return this.PFADD(t);
      case "PFCOUNT":
        return this.PFCOUNT(t);
      case "PFMERGE":
        return this.PFMERGE(t);
      case "DBSIZE":
        return tO(this.store.size);
      case "FLUSHDB":
        return (this.store.clear(), "OK");
      case "PING":
        return t.length > 0 ? tj(t[0]) : "PONG";
      case "SELECT":
        return "OK";
      case "OBJECT":
        return this.OBJECT(t);
      default:
        return tP(`ERR unknown command \`${e}\``);
    }
  }
  SET(e: any) {
    let t, n, r;
    if (e.length < 2) return tP("ERR wrong number of arguments for 'set' command");
    let [i, s, ...a] = e,
      o = false,
      l = false;
    for (let e = 0; e < a.length; e++) {
      let r = a[e].toUpperCase();
      "EX" === r && a[e + 1]
        ? (t = parseInt(a[++e]))
        : "PX" === r && a[e + 1]
          ? (n = parseInt(a[++e]))
          : "NX" === r
            ? (o = true)
            : "XX" === r && (l = true);
    }
    let u = this.getEntry(i);
    return (o && u) || (l && !u)
      ? "(nil)"
      : (undefined !== t ? (r = this.now() + 1e3 * t) : undefined !== n && (r = this.now() + n),
        this.store.set(i, {
          type: "string",
          value: s,
          expireAt: r,
        }),
        "OK");
  }
  GET(e: any) {
    return e.length < 1 ? tP("ERR wrong number of arguments for 'get' command") : tj(this.getString(e[0]));
  }
  DEL(e: any) {
    let t = 0;
    for (let n of e) this.getEntry(n) && (this.store.delete(n), t++);
    return tO(t);
  }
  EXISTS(e: any) {
    let t = 0;
    for (let n of e) this.getEntry(n) && t++;
    return tO(t);
  }
  MSET(e: any) {
    if (e.length < 2 || e.length % 2 != 0) return tP("ERR syntax error");
    for (let t = 0; t < e.length; t += 2)
      this.store.set(e[t], {
        type: "string",
        value: e[t + 1],
      });
    return "OK";
  }
  MGET(e: any) {
    return tB(e.map((e: any) => this.getString(e)));
  }
  APPEND(e: any) {
    if (e.length < 2) return tP("ERR wrong number of arguments for 'append' command");
    let [t, n] = e,
      r = (this.getString(t) ?? "") + n,
      i = this.store.get(t);
    return (
      this.store.set(t, {
        type: "string",
        value: r,
        expireAt: i?.expireAt,
      }),
      tO(r.length)
    );
  }
  STRLEN(e: any) {
    return e.length < 1
      ? tP("ERR wrong number of arguments for 'strlen' command")
      : tO((this.getString(e[0]) ?? "").length);
  }
  GETSET(e: any) {
    if (e.length < 2) return tP("ERR wrong number of arguments for 'getset' command");
    let [t, n] = e,
      r = this.getString(t);
    return (
      this.store.set(t, {
        type: "string",
        value: n,
      }),
      tj(r)
    );
  }
  SETNX(e: any) {
    if (e.length < 2) return tP("ERR wrong number of arguments for 'setnx' command");
    let [t, n] = e;
    return this.getEntry(t)
      ? tO(0)
      : (this.store.set(t, {
          type: "string",
          value: n,
        }),
        tO(1));
  }
  SETEX(e: any) {
    if (e.length < 3) return tP("ERR wrong number of arguments for 'setex' command");
    let [t, n, r] = e,
      i = parseInt(n);
    return isNaN(i) || i <= 0
      ? tP("ERR invalid expire time in 'setex' command")
      : (this.store.set(t, {
          type: "string",
          value: r,
          expireAt: this.now() + 1e3 * i,
        }),
        "OK");
  }
  GETDEL(e: any) {
    if (e.length < 1) return tP("ERR wrong number of arguments for 'getdel' command");
    let t = this.getString(e[0]);
    return (null !== t && this.store.delete(e[0]), tj(t));
  }
  EXPIRE(e: any) {
    if (e.length < 2) return tP("ERR wrong number of arguments for 'expire' command");
    let t = this.getEntry(e[0]);
    return t ? ((t.expireAt = this.now() + 1e3 * parseInt(e[1])), tO(1)) : tO(0);
  }
  EXPIREAT(e: any) {
    if (e.length < 2) return tP("ERR wrong number of arguments for 'expireat' command");
    let t = this.getEntry(e[0]);
    return t ? ((t.expireAt = 1e3 * parseInt(e[1])), tO(1)) : tO(0);
  }
  TTL(e: any) {
    if (e.length < 1) return tP("ERR wrong number of arguments for 'ttl' command");
    let t = this.store.get(e[0]);
    return !t || this.isExpired(e[0])
      ? (this.store.delete(e[0]), tO(-2))
      : undefined === t.expireAt
        ? tO(-1)
        : tO(Math.ceil((t.expireAt - this.now()) / 1e3));
  }
  PTTL(e: any) {
    if (e.length < 1) return tP("ERR wrong number of arguments for 'pttl' command");
    let t = this.store.get(e[0]);
    return !t || this.isExpired(e[0])
      ? (this.store.delete(e[0]), tO(-2))
      : undefined === t.expireAt
        ? tO(-1)
        : tO(t.expireAt - this.now());
  }
  PERSIST(e: any) {
    if (e.length < 1) return tP("ERR wrong number of arguments for 'persist' command");
    let t = this.getEntry(e[0]);
    return t && undefined !== t.expireAt ? (delete t.expireAt, tO(1)) : tO(0);
  }
  PEXPIRE(e: any) {
    if (e.length < 2) return tP("ERR wrong number of arguments for 'pexpire' command");
    let t = this.getEntry(e[0]);
    return t ? ((t.expireAt = this.now() + parseInt(e[1])), tO(1)) : tO(0);
  }
  getInt(e: any) {
    let t = this.getString(e);
    if (null === t) return 0;
    let n = parseInt(t);
    if (isNaN(n)) throw Error("ERR value is not an integer or out of range");
    return n;
  }
  setInt(e: any, t: any) {
    let n = this.store.get(e);
    this.store.set(e, {
      type: "string",
      value: String(t),
      expireAt: n?.expireAt,
    });
  }
  INCR(e: any) {
    if (e.length < 1) return tP("ERR wrong number of arguments for 'incr' command");
    let t = this.getInt(e[0]) + 1;
    return (this.setInt(e[0], t), tO(t));
  }
  INCRBY(e: any) {
    if (e.length < 2) return tP("ERR wrong number of arguments for 'incrby' command");
    let t = this.getInt(e[0]) + parseInt(e[1]);
    return (this.setInt(e[0], t), tO(t));
  }
  DECR(e: any) {
    if (e.length < 1) return tP("ERR wrong number of arguments for 'decr' command");
    let t = this.getInt(e[0]) - 1;
    return (this.setInt(e[0], t), tO(t));
  }
  DECRBY(e: any) {
    if (e.length < 2) return tP("ERR wrong number of arguments for 'decrby' command");
    let t = this.getInt(e[0]) - parseInt(e[1]);
    return (this.setInt(e[0], t), tO(t));
  }
  INCRBYFLOAT(e: any) {
    if (e.length < 2) return tP("ERR wrong number of arguments for 'incrbyfloat' command");
    let t = parseFloat(this.getString(e[0]) ?? "0");
    if (isNaN(t)) return tP("ERR value is not a valid float");
    let n = String(t + parseFloat(e[1])),
      r = this.store.get(e[0]);
    return (
      this.store.set(e[0], {
        type: "string",
        value: n,
        expireAt: r?.expireAt,
      }),
      tj(n)
    );
  }
  LPUSH(e: any) {
    if (e.length < 2) return tP("ERR wrong number of arguments for 'lpush' command");
    let [t, ...n] = e,
      r = this.getOrCreateList(t);
    for (let e of [...n].reverse()) r.unshift(e);
    return tO(r.length);
  }
  RPUSH(e: any) {
    if (e.length < 2) return tP("ERR wrong number of arguments for 'rpush' command");
    let [t, ...n] = e,
      r = this.getOrCreateList(t);
    return (r.push(...n), tO(r.length));
  }
  LRANGE(e: any) {
    if (e.length < 3) return tP("ERR wrong number of arguments for 'lrange' command");
    let t = this.getList(e[0]),
      n = t.length,
      r = parseInt(e[1]),
      i = parseInt(e[2]);
    return (r < 0 && (r = Math.max(0, n + r)), i < 0 && (i = n + i), r > (i = Math.min(i, n - 1)))
      ? "(empty array)"
      : tB(t.slice(r, i + 1));
  }
  LPOP(e: any) {
    if (e.length < 1) return tP("ERR wrong number of arguments for 'lpop' command");
    let t = this.getList(e[0]);
    if (0 === t.length) return "(nil)";
    if (undefined !== e[1]) {
      let n = parseInt(e[1]),
        r = t.splice(0, n);
      return (0 === t.length && this.store.delete(e[0]), tB(r));
    }
    let n = t.shift();
    return (0 === t.length && this.store.delete(e[0]), tj(n));
  }
  RPOP(e: any) {
    if (e.length < 1) return tP("ERR wrong number of arguments for 'rpop' command");
    let t = this.getList(e[0]);
    if (0 === t.length) return "(nil)";
    if (undefined !== e[1]) {
      let n = parseInt(e[1]),
        r = t.splice(-n).reverse();
      return (0 === t.length && this.store.delete(e[0]), tB(r));
    }
    let n = t.pop();
    return (0 === t.length && this.store.delete(e[0]), tj(n));
  }
  LLEN(e: any) {
    return e.length < 1 ? tP("ERR wrong number of arguments for 'llen' command") : tO(this.getList(e[0]).length);
  }
  LINDEX(e: any) {
    if (e.length < 2) return tP("ERR wrong number of arguments for 'lindex' command");
    let t = this.getList(e[0]),
      n = parseInt(e[1]);
    return (n < 0 && (n = t.length + n), tj(n >= 0 && n < t.length ? t[n] : null));
  }
  LSET(e: any) {
    if (e.length < 3) return tP("ERR wrong number of arguments for 'lset' command");
    let t = this.getList(e[0]);
    if (0 === t.length) return tP("ERR no such key");
    let n = parseInt(e[1]);
    return (n < 0 && (n = t.length + n), n < 0 || n >= t.length) ? tP("ERR index out of range") : ((t[n] = e[2]), "OK");
  }
  SADD(e: any) {
    if (e.length < 2) return tP("ERR wrong number of arguments for 'sadd' command");
    let [t, ...n] = e,
      r = this.getOrCreateSet(t),
      i = 0;
    for (let e of n) !r.has(e) && (r.add(e), i++);
    return tO(i);
  }
  SMEMBERS(e: any) {
    return e.length < 1
      ? tP("ERR wrong number of arguments for 'smembers' command")
      : tB(Array.from(this.getSet(e[0])).sort());
  }
  SISMEMBER(e: any) {
    return e.length < 2
      ? tP("ERR wrong number of arguments for 'sismember' command")
      : tO(+!!this.getSet(e[0]).has(e[1]));
  }
  SCARD(e: any) {
    return e.length < 1 ? tP("ERR wrong number of arguments for 'scard' command") : tO(this.getSet(e[0]).size);
  }
  SUNION(e: any) {
    let t = new Set();
    for (let n of e) for (let e of this.getSet(n)) t.add(e);
    return tB(Array.from(t).sort());
  }
  SINTER(e: any) {
    if (0 === e.length) return "(empty array)";
    let t = e.map((e: any) => this.getSet(e));
    return tB(
      Array.from(t[0])
        .filter((e) => t.slice(1).every((t: any) => t.has(e)))
        .sort(),
    );
  }
  SDIFF(e: any) {
    if (0 === e.length) return "(empty array)";
    let t = new Set(this.getSet(e[0]));
    for (let n of e.slice(1)) for (let e of this.getSet(n)) t.delete(e);
    return tB(Array.from(t).sort());
  }
  SREM(e: any) {
    if (e.length < 2) return tP("ERR wrong number of arguments for 'srem' command");
    let [t, ...n] = e,
      r = this.getSet(t),
      i = 0;
    for (let e of n) r.delete(e) && i++;
    return (0 === r.size && this.store.delete(t), tO(i));
  }
  HSET(e: any) {
    if (e.length < 3 || (e.length - 1) % 2 != 0) return tP("ERR wrong number of arguments for 'hset' command");
    let [t, ...n] = e,
      r = this.getOrCreateHash(t),
      i = 0;
    for (let e = 0; e < n.length; e += 2) (!r.has(n[e]) && i++, r.set(n[e], n[e + 1]));
    return tO(i);
  }
  HGET(e: any) {
    return e.length < 2
      ? tP("ERR wrong number of arguments for 'hget' command")
      : tj(this.getHash(e[0]).get(e[1]) ?? null);
  }
  HGETALL(e: any) {
    if (e.length < 1) return tP("ERR wrong number of arguments for 'hgetall' command");
    let t = this.getHash(e[0]);
    if (0 === t.size) return "(empty array)";
    let n = [],
      r = 1;
    for (let [e, i] of t) (n.push(`${r++}) "${e}"`), n.push(`${r++}) "${i}"`));
    return n.join("\n");
  }
  HDEL(e: any) {
    if (e.length < 2) return tP("ERR wrong number of arguments for 'hdel' command");
    let [t, ...n] = e,
      r = this.getHash(t),
      i = 0;
    for (let e of n) r.delete(e) && i++;
    return tO(i);
  }
  HKEYS(e: any) {
    return e.length < 1
      ? tP("ERR wrong number of arguments for 'hkeys' command")
      : tB(Array.from(this.getHash(e[0]).keys()));
  }
  HVALS(e: any) {
    return e.length < 1
      ? tP("ERR wrong number of arguments for 'hvals' command")
      : tB(Array.from(this.getHash(e[0]).values()));
  }
  HEXISTS(e: any) {
    return e.length < 2
      ? tP("ERR wrong number of arguments for 'hexists' command")
      : tO(+!!this.getHash(e[0]).has(e[1]));
  }
  HLEN(e: any) {
    return e.length < 1 ? tP("ERR wrong number of arguments for 'hlen' command") : tO(this.getHash(e[0]).size);
  }
  HMGET(e: any) {
    if (e.length < 2) return tP("ERR wrong number of arguments for 'hmget' command");
    let [t, ...n] = e,
      r = this.getHash(t);
    return tB(n.map((e: any) => r.get(e) ?? null));
  }
  HINCRBY(e: any) {
    if (e.length < 3) return tP("ERR wrong number of arguments for 'hincrby' command");
    let [t, n, r] = e,
      i = this.getOrCreateHash(t),
      s = parseInt(i.get(n) ?? "0");
    if (isNaN(s)) return tP("ERR hash value is not an integer");
    let a = s + parseInt(r);
    return (i.set(n, String(a)), tO(a));
  }
  ZADD(e: any) {
    if (e.length < 3) return tP("ERR wrong number of arguments for 'zadd' command");
    let [t, ...n] = e,
      r = false,
      i = false,
      s = false;
    for (; n.length > 0 && ["NX", "XX", "GT", "LT", "CH"].includes(n[0].toUpperCase());) {
      let e = n.shift().toUpperCase();
      ("NX" === e && (r = true), "XX" === e && (i = true), "CH" === e && (s = true));
    }
    if (n.length < 2 || n.length % 2 != 0) return tP("ERR syntax error");
    let a = this.getOrCreateZSet(t),
      o = 0,
      l = 0;
    for (let e = 0; e < n.length; e += 2) {
      let t = parseFloat(n[e]),
        s = n[e + 1];
      if (isNaN(t)) return tP("ERR value is not a valid float");
      let u = a.has(s);
      (r && u) || ((!i || u) && (u ? a.get(s) !== t && l++ : o++, a.set(s, t)));
    }
    return tO(s ? o + l : o);
  }
  ZRANGE(e: any) {
    if (e.length < 3) return tP("ERR wrong number of arguments for 'zrange' command");
    let [t, n, r, ...i] = e,
      s = i.some((e: any) => "WITHSCORES" === e.toUpperCase()),
      a = this.zsetSorted(t),
      o = a.length,
      l = parseInt(n),
      u = parseInt(r);
    if ((l < 0 && (l = Math.max(0, o + l)), u < 0 && (u = o + u), l > (u = Math.min(u, o - 1)) || 0 === o))
      return "(empty array)";
    let c = a.slice(l, u + 1);
    if (s) {
      let e = [],
        t = 1;
      for (let { member: n, score: r } of c) (e.push(`${t++}) "${n}"`), e.push(`${t++}) "${r}"`));
      return e.join("\n");
    }
    return tB(c.map((e) => (e as any).member));
  }
  ZRANK(e: any) {
    if (e.length < 2) return tP("ERR wrong number of arguments for 'zrank' command");
    let t = this.zsetSorted(e[0]).findIndex((t) => (t as any).member === e[1]);
    return -1 === t ? "(nil)" : tO(t);
  }
  ZSCORE(e: any) {
    if (e.length < 2) return tP("ERR wrong number of arguments for 'zscore' command");
    let t = this.getZSet(e[0]).get(e[1]);
    return undefined === t ? "(nil)" : tj(String(t));
  }
  ZCARD(e: any) {
    return e.length < 1 ? tP("ERR wrong number of arguments for 'zcard' command") : tO(this.getZSet(e[0]).size);
  }
  ZINCRBY(e: any) {
    if (e.length < 3) return tP("ERR wrong number of arguments for 'zincrby' command");
    let [t, n, r] = e,
      i = this.getOrCreateZSet(t),
      s = (i.get(r) ?? 0) + parseFloat(n);
    return (i.set(r, s), tj(String(s)));
  }
  ZREVRANK(e: any) {
    if (e.length < 2) return tP("ERR wrong number of arguments for 'zrevrank' command");
    let t = this.zsetSorted(e[0]),
      n = t.findIndex((t) => (t as any).member === e[1]);
    return -1 === n ? "(nil)" : tO(t.length - 1 - n);
  }
  ZREVRANGE(e: any) {
    if (e.length < 3) return tP("ERR wrong number of arguments for 'zrevrange' command");
    let [t, n, r, ...i] = e,
      s = i.some((e: any) => "WITHSCORES" === e.toUpperCase()),
      a = [...this.zsetSorted(t)].reverse(),
      o = a.length,
      l = parseInt(n),
      u = parseInt(r);
    if ((l < 0 && (l = Math.max(0, o + l)), u < 0 && (u = o + u), l > (u = Math.min(u, o - 1)) || 0 === o))
      return "(empty array)";
    let c = a.slice(l, u + 1);
    if (s) {
      let e = [],
        t = 1;
      for (let { member: n, score: r } of c) (e.push(`${t++}) "${n}"`), e.push(`${t++}) "${r}"`));
      return e.join("\n");
    }
    return tB(c.map((e) => (e as any).member));
  }
  ZRANGEBYSCORE(e: any) {
    if (e.length < 3) return tP("ERR wrong number of arguments for 'zrangebyscore' command");
    let [t, n, r, ...i] = e,
      s = i.some((e: any) => "WITHSCORES" === e.toUpperCase()),
      a = n.startsWith("("),
      o = r.startsWith("("),
      l = "-inf" === n ? -1 / 0 : parseFloat(n.replace("(", "")),
      u = "+inf" === r ? 1 / 0 : parseFloat(r.replace("(", "")),
      c = this.zsetSorted(t).filter(({ score: e }) => (a ? e > l : e >= l) && (o ? e < u : e <= u));
    if (0 === c.length) return "(empty array)";
    if (s) {
      let e = [],
        t = 1;
      for (let { member: n, score: r } of c) (e.push(`${t++}) "${n}"`), e.push(`${t++}) "${r}"`));
      return e.join("\n");
    }
    return tB(c.map((e) => (e as any).member));
  }
  ZREM(e: any) {
    if (e.length < 2) return tP("ERR wrong number of arguments for 'zrem' command");
    let [t, ...n] = e,
      r = this.getZSet(t),
      i = 0;
    for (let e of n) r.delete(e) && i++;
    return tO(i);
  }
  matchGlob(e: any, t: any) {
    let n = "^";
    for (let t = 0; t < e.length; t++) {
      let r = e[t];
      "*" === r ? (n += ".*") : "?" === r ? (n += ".") : (n += r.replace(/[.+^${}()|[\]\\]/g, "\\$&"));
    }
    return RegExp(n + "$").test(t);
  }
  KEYS(e: any) {
    let t = e[0] ?? "*",
      n = [];
    for (let [e] of this.store) !this.isExpired(e) && this.matchGlob(t, e) && n.push(e);
    return tB(n.sort());
  }
  TYPE(e: any) {
    if (e.length < 1) return tP("ERR wrong number of arguments for 'type' command");
    let t = this.getEntry(e[0]);
    return t ? ("hll" === t.type ? "string" : "geo" === t.type ? "zset" : t.type) : "none";
  }
  RENAME(e: any) {
    if (e.length < 2) return tP("ERR wrong number of arguments for 'rename' command");
    let t = this.getEntry(e[0]);
    return t ? (this.store.set(e[1], t), this.store.delete(e[0]), "OK") : tP("ERR no such key");
  }
  COPY(e: any) {
    if (e.length < 2) return tP("ERR wrong number of arguments for 'copy' command");
    let t = this.getEntry(e[0]);
    return !t || this.getEntry(e[1])
      ? tO(0)
      : (this.store.set(e[1], {
          ...t,
        }),
        tO(1));
  }
  SCAN(e: any) {
    let t = "*";
    for (let n = 1; n < e.length; n++)
      "MATCH" === e[n].toUpperCase() ? (t = e[++n]) : "COUNT" === e[n].toUpperCase() && n++;
    let n = [];
    for (let [e] of this.store) !this.isExpired(e) && this.matchGlob(t, e) && n.push(e);
    return `1) "0"
2) ${tB(n.sort())}`;
  }
  OBJECT(e: any) {
    if (e.length < 2) return tP("ERR wrong number of arguments for 'object' command");
    if ("ENCODING" === e[0].toUpperCase()) {
      let t = this.getEntry(e[1]);
      if (!t) return tP("ERR no such key");
      if ("string" === t.type) {
        let e = t.value;
        return isNaN(parseInt(e)) ? (e.length <= 44 ? tj("embstr") : tj("raw")) : tj("int");
      }
      return tj("listpack");
    }
    return tP(`ERR unknown subcommand '${e[0]}'`);
  }
  PFADD(e: any) {
    let t;
    if (e.length < 1) return tP("ERR wrong number of arguments for 'pfadd' command");
    let [n, ...r] = e,
      i = this.store.get(n);
    i && "hll" === i.type
      ? (t = i.value)
      : ((t = new Set()),
        this.store.set(n, {
          type: "hll",
          value: t,
        }));
    let s = t.size;
    for (let e of r) t.add(e);
    return tO(+(t.size !== s));
  }
  PFCOUNT(e: any) {
    if (e.length < 1) return tP("ERR wrong number of arguments for 'pfcount' command");
    let t = new Set();
    for (let n of e) {
      let e = this.store.get(n);
      if (e && "hll" === e.type) for (let n of e.value) t.add(n);
    }
    return tO(t.size);
  }
  PFMERGE(e: any) {
    if (e.length < 2) return tP("ERR wrong number of arguments for 'pfmerge' command");
    let [t, ...n] = e,
      r = new Set();
    for (let e of n) {
      let t = this.store.get(e);
      if (t && "hll" === t.type) for (let e of t.value) r.add(e);
    }
    return (
      this.store.set(t, {
        type: "hll",
        value: r,
      }),
      "OK"
    );
  }
  getStream(e: any) {
    let t = this.getEntry(e);
    if (!t) return [];
    if ("stream" !== t.type) throw Error("WRONGTYPE Operation against a key holding the wrong kind of value");
    return t.value;
  }
  getOrCreateStream(e: any) {
    let t = this.getEntry(e);
    if (!t) {
      let t: any = [];
      return (
        this.store.set(e, {
          type: "stream",
          value: t,
        }),
        t
      );
    }
    if ("stream" !== t.type) throw Error("WRONGTYPE Operation against a key holding the wrong kind of value");
    return t.value;
  }
  streamAutoId = 0;
  nextStreamId() {
    return (this.streamAutoId++, `${this.streamAutoId}-0`);
  }
  fmtStreamEntry(e: any) {
    let t = [],
      n = 1;
    for (let [r, i] of e.fields) (t.push(`${n++}) "${r}"`), t.push(`${n++}) "${i}"`));
    return t.join("\n");
  }
  XADD(e: any) {
    if (e.length < 4) return tP("ERR wrong number of arguments for 'xadd' command");
    let [t, n, ...r] = e;
    if (r.length % 2 != 0) return tP("ERR wrong number of arguments for 'xadd' command");
    let i = this.getOrCreateStream(t),
      s = "*" === n ? this.nextStreamId() : n,
      a = new Map();
    for (let e = 0; e < r.length; e += 2) a.set(r[e], r[e + 1]);
    return (
      i.push({
        id: s,
        fields: a,
      }),
      tj(s)
    );
  }
  XLEN(e: any) {
    return e.length < 1 ? tP("ERR wrong number of arguments for 'xlen' command") : tO(this.getStream(e[0]).length);
  }
  XRANGE(e: any) {
    if (e.length < 3) return tP("ERR wrong number of arguments for 'xrange' command");
    let [t, n, r] = e,
      i = this.getStream(t);
    if (0 === i.length) return "(empty array)";
    let s = i.filter((e: any) => {
      let t = e.id;
      return ("-" === n || t >= n) && ("+" === r || t <= r);
    });
    if (0 === s.length) return "(empty array)";
    let a: any = [];
    return (
      s.forEach((e: any, t: any) => {
        (a.push(`${t + 1}) 1) "${e.id}"`), a.push(`${t + 1}) 2) ${this.fmtStreamEntry(e)}`));
      }),
      a.join("\n")
    );
  }
  XREVRANGE(e: any) {
    if (e.length < 3) return tP("ERR wrong number of arguments for 'xrevrange' command");
    let [t, n, r] = e,
      i = this.getStream(t);
    if (0 === i.length) return "(empty array)";
    let s = [...i].reverse().filter((e) => {
      let t = e.id;
      return ("-" === r || t >= r) && ("+" === n || t <= n);
    });
    if (0 === s.length) return "(empty array)";
    let a: any = [];
    return (
      s.forEach((e, t) => {
        (a.push(`${t + 1}) 1) "${e.id}"`), a.push(`${t + 1}) 2) ${this.fmtStreamEntry(e)}`));
      }),
      a.join("\n")
    );
  }
  XREAD(e: any) {
    let t = 0,
      n = 1 / 0;
    for (; t < e.length && "STREAMS" !== e[t].toUpperCase();)
      "COUNT" === e[t].toUpperCase()
        ? ((n = parseInt(e[t + 1])), (t += 2))
        : "BLOCK" === e[t].toUpperCase()
          ? (t += 2)
          : t++;
    if (t >= e.length) return tP("ERR syntax error");
    t++;
    let r = e.slice(t),
      i = r.length / 2;
    if (i < 1 || r.length % 2 != 0) return tP("ERR syntax error");
    let s = r.slice(0, i),
      a = r.slice(i),
      o = [],
      l = 1;
    for (let e = 0; e < s.length; e++) {
      let t = this.getStream(s[e]),
        r = "0" === a[e] || "0-0" === a[e] ? "" : a[e],
        i = t.filter((e: any) => e.id > r).slice(0, n);
      if (0 === i.length) continue;
      o.push(`${l}) 1) "${s[e]}"`);
      let u: any = [];
      (i.forEach((e: any, t: any) => {
        (u.push(`${t + 1}) 1) "${e.id}"`), u.push(`${t + 1}) 2) ${this.fmtStreamEntry(e)}`));
      }),
        o.push(`${l}) 2) ${u.join("\n")}`),
        l++);
    }
    return 0 === o.length ? "(nil)" : o.join("\n");
  }
  XTRIM(e: any) {
    if (e.length < 3) return tP("ERR wrong number of arguments for 'xtrim' command");
    let [t, n, r] = e,
      i = this.getStream(t);
    if ("MAXLEN" === n.toUpperCase()) {
      let e = parseInt(r.replace("~", ""));
      if (i.length <= e) return tO(0);
      let t = i.length - e;
      return (i.splice(0, t), tO(t));
    }
    return tP("ERR unsupported XTRIM strategy");
  }
  getGeo(e: any) {
    let t = this.getEntry(e);
    if (!t) return new Map();
    if ("geo" !== t.type) throw Error("WRONGTYPE Operation against a key holding the wrong kind of value");
    return t.value;
  }
  getOrCreateGeo(e: any) {
    let t = this.getEntry(e);
    if (!t) {
      let t = new Map();
      return (
        this.store.set(e, {
          type: "geo",
          value: t,
        }),
        t
      );
    }
    if ("geo" !== t.type) throw Error("WRONGTYPE Operation against a key holding the wrong kind of value");
    return t.value;
  }
  haversineKm(e: any, t: any, n: any, r: any) {
    let i =
      Math.sin(((r - t) * Math.PI) / 180 / 2) ** 2 +
      Math.cos((t * Math.PI) / 180) * Math.cos((r * Math.PI) / 180) * Math.sin(((n - e) * Math.PI) / 180 / 2) ** 2;
    return 12742 * Math.atan2(Math.sqrt(i), Math.sqrt(1 - i));
  }
  convertDist(e: any, t: any) {
    switch (t.toLowerCase()) {
      case "m":
        return 1e3 * e;
      case "mi":
        return e / 1.609344;
      case "ft":
        return 3280.84 * e;
      default:
        return e;
    }
  }
  GEOADD(e: any) {
    if (e.length < 4) return tP("ERR wrong number of arguments for 'geoadd' command");
    let [t, ...n] = e;
    if (n.length % 3 != 0) return tP("ERR syntax error");
    let r = this.getOrCreateGeo(t),
      i = 0;
    for (let e = 0; e < n.length; e += 3) {
      let t = parseFloat(n[e]),
        s = parseFloat(n[e + 1]),
        a = n[e + 2];
      (!r.has(a) && i++,
        r.set(a, {
          longitude: t,
          latitude: s,
        }));
    }
    return tO(i);
  }
  GEODIST(e: any) {
    if (e.length < 3) return tP("ERR wrong number of arguments for 'geodist' command");
    let [t, n, r, i] = e,
      s = this.getGeo(t),
      a = s.get(n),
      o = s.get(r);
    if (!a || !o) return "(nil)";
    let l = this.haversineKm(a.longitude, a.latitude, o.longitude, o.latitude);
    return tj(this.convertDist(l, i ?? "m").toFixed(4));
  }
  GEOPOS(e: any) {
    if (e.length < 2) return tP("ERR wrong number of arguments for 'geopos' command");
    let [t, ...n] = e,
      r = this.getGeo(t),
      i: any = [];
    return (
      n.forEach((e: any, t: any) => {
        let n = r.get(e);
        n
          ? (i.push(`${t + 1}) 1) "${n.longitude.toFixed(4)}"`), i.push(`${t + 1}) 2) "${n.latitude.toFixed(4)}"`))
          : i.push(`${t + 1}) (nil)`);
      }),
      i.join("\n")
    );
  }
  GEOMEMBERS(e: any) {
    return e.length < 1
      ? tP("ERR wrong number of arguments for 'geomembers' command")
      : tB(Array.from(this.getGeo(e[0]).keys()).sort());
  }
  GEOSEARCH(e: any) {
    if (e.length < 6) return tP("ERR wrong number of arguments for 'geosearch' command");
    let t = e[0],
      n = this.getGeo(t);
    if (0 === n.size) return "(empty array)";
    let r = 0,
      i = 0,
      s = 0,
      a = "m",
      o = true,
      l = 1 / 0,
      u = 1;
    for (; u < e.length;) {
      let t = e[u].toUpperCase();
      if ("FROMMEMBER" === t) {
        let t = n.get(e[u + 1]);
        if (!t) return "(empty array)";
        ((r = t.longitude), (i = t.latitude), (u += 2));
      } else
        "FROMLONLAT" === t
          ? ((r = parseFloat(e[u + 1])), (i = parseFloat(e[u + 2])), (u += 3))
          : "BYRADIUS" === t
            ? ((s = parseFloat(e[u + 1])), (a = e[u + 2] ?? "m"), (u += 3))
            : "ASC" === t
              ? ((o = true), u++)
              : "DESC" === t
                ? ((o = false), u++)
                : "COUNT" === t
                  ? ((l = parseInt(e[u + 1])), (u += 2))
                  : u++;
    }
    let c = [];
    for (let [e, t] of n) {
      let n = this.haversineKm(r, i, t.longitude, t.latitude),
        o = this.convertDist(n, a);
      o <= s &&
        c.push({
          member: e,
          dist: o,
        });
    }
    c.sort((e, t) => (o ? e.dist - t.dist : t.dist - e.dist));
    let f = c.slice(0, l);
    return 0 === f.length ? "(empty array)" : tB(f.map((e) => e.member));
  }
  run(e: any) {
    let t = e
        .split("\n")
        .map((e: any) => e.trim())
        .filter((e: any) => e && !e.startsWith("#")),
      n = [];
    for (let e of t) {
      let t = (function (e) {
        let t = [],
          n = 0;
        for (; n < e.length;) {
          for (; n < e.length && /\s/.test(e[n]);) n++;
          if (n >= e.length) break;
          if ('"' === e[n]) {
            n++;
            let r = "";
            for (; n < e.length && '"' !== e[n];) {
              if ("\\" === e[n] && n + 1 < e.length) {
                let t = e[++n];
                "n" === t ? (r += "\n") : "t" === t ? (r += "	") : (r += t);
              } else r += e[n];
              n++;
            }
            (n < e.length && n++, t.push(r));
          } else if ("'" === e[n]) {
            n++;
            let r = "";
            for (; n < e.length && "'" !== e[n];) r += e[n++];
            (n < e.length && n++, t.push(r));
          } else {
            let r = "";
            for (; n < e.length && !/\s/.test(e[n]);) r += e[n++];
            t.push(r);
          }
        }
        return t;
      })(e);
      0 !== t.length && n.push(this.executeCommand(t));
    }
    return n.join("\n");
  }
}

function tU(e: any) {
  try {
    return JSON.parse(e);
  } catch {
    return {
      type: "exact",
      value: e,
    };
  }
}

function tW(e: any, t: any) {
  let n = t.split("\n").filter((e: any) => "" !== e.trim());
  switch (e.type) {
    case "contains": {
      let n = String(e.value ?? ""),
        r = t.includes(n);
      return {
        passed: r,
        actual: r ? `contains "${n}"` : `"${n}" not found in output`,
        expected: `output contains "${n}"`,
      };
    }
    case "exact": {
      let n = String(e.value ?? "");
      return {
        passed: t.trim() === n.trim(),
        actual: t.trim(),
        expected: n.trim(),
      };
    }
    case "lastLine": {
      let t = String(e.value ?? ""),
        r = n[n.length - 1] ?? "";
      return {
        passed: r === t,
        actual: r,
        expected: t,
      };
    }
    case "lineCount": {
      let t = Number(e.value);
      return {
        passed: n.length === t,
        actual: `${n.length} lines`,
        expected: `${t} lines`,
      };
    }
    default:
      return {
        passed: true,
        actual: t,
        expected: "",
      };
  }
}

let tF = false;

let tH = new tz();

async function tV(e: any) {
  try {
    return (
      tH.reset(),
      {
        stdout: tH.run(e),
        stderr: "",
        error: "",
      }
    );
  } catch (e) {
    return {
      stdout: "",
      stderr: "",
      error: e instanceof Error ? e.message : String(e),
    };
  }
}

async function tG(e: any, t: any) {
  let n = [];
  for (let r of t)
    try {
      let t = new tz();
      if (r.code) {
        let i = r.code.split("---VALIDATE---"),
          s = i[0].replace("{{USER_CODE}}", e.trim());
        t.run(s);
        let a = i[1]?.trim() ?? "";
        if (a) {
          let e = t.run(a),
            i = tU(r.expected),
            s = tW(i, e);
          n.push({
            name: r.name,
            ...s,
          });
        } else {
          let i = t.run(e.trim()),
            s = tU(r.expected),
            a = tW(s, i);
          n.push({
            name: r.name,
            ...a,
          });
        }
      } else {
        let i = t.run(e.trim()),
          s = tU(r.expected),
          a = tW(s, i);
        n.push({
          name: r.name,
          ...a,
        });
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

export const redisRunner: Runner = {
  init: function () {
    return ((tF = true), Promise.resolve());
  },
  isReady: function () {
    return tF;
  },
  run: tV,
  runTests: tG,
};
