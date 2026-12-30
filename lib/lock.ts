import { createCipheriv, createDecipheriv, createHmac, hkdfSync, randomBytes } from "node:crypto";

/**
 * Locks what says who someone is before it goes into the database, with a key that is kept
 * elsewhere. A copy of the database alone then doesn't tell. AES-256-GCM, which also notices when
 * something was changed.
 */

/**
 * What has to be found again by its value. The same text gives the same result each time, so the
 * database can compare without reading. It does show when two people follow the same wallet.
 */
export const FINDABLE = [
  "signInAddress",
  "email",
  "address",
  "endpoint",
  "place",
  "title",
  "message",
  "linkKey",
] as const;
/** The rest looks different each time, and can't be searched or sorted by. */
export const HIDDEN = ["ensName", "label", "text", "from", "to", "p256dh", "auth"] as const;

const findable = new Set<string>(FINDABLE);
const locked = new Set<string>([...FINDABLE, ...HIDDEN]);

/** The number is for telling keys apart, should there ever be a second one. */
export const PREFIX = "lock:1:";
const IV_BYTES = 12;
const TAG_BYTES = 16;
const MIN_KEY_LENGTH = 32;

interface Keys {
  from: string;
  findable: Buffer;
  hidden: Buffer;
  mark: Buffer;
}
let known: Keys | null = null;

/** Null without a key, which is only allowed while developing. */
function keys(): Keys | null {
  const from = process.env.DATA_KEY;
  if (!from) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("DATA_KEY is not set. Make one with: openssl rand -hex 32");
    }
    return null;
  }
  if (from.length < MIN_KEY_LENGTH) {
    throw new Error("DATA_KEY is too short. Make one with: openssl rand -hex 32");
  }
  if (known?.from !== from) {
    const derive = (use: string) =>
      Buffer.from(hkdfSync("sha256", from, "folioheron", `database ${use}`, 32));
    known = {
      from,
      findable: derive("findable"),
      hidden: derive("hidden"),
      mark: derive("mark"),
    };
  }
  return known;
}

/** Lock the text of one field. It can only be opened as that same field. */
export function lock(field: string, text: string): string {
  const all = keys();
  if (!all) return text;
  const isFindable = findable.has(field);
  const iv = isFindable
    ? createHmac("sha256", all.mark).update(`${field}\0${text}`).digest().subarray(0, IV_BYTES)
    : randomBytes(IV_BYTES);
  const cipher = createCipheriv("aes-256-gcm", isFindable ? all.findable : all.hidden, iv);
  cipher.setAAD(Buffer.from(field));
  const body = Buffer.concat([cipher.update(text, "utf8"), cipher.final()]);
  return PREFIX + Buffer.concat([iv, cipher.getAuthTag(), body]).toString("base64url");
}

/** Open what `lock` made. Anything else was written before there was a key, and is as it was. */
export function unlock(field: string, stored: string): string {
  if (!stored.startsWith(PREFIX)) return stored;
  const all = keys();
  if (!all) throw new Error("DATA_KEY is not set, and the database holds something locked with it");
  const bytes = Buffer.from(stored.slice(PREFIX.length), "base64url");
  const key = findable.has(field) ? all.findable : all.hidden;
  const decipher = createDecipheriv("aes-256-gcm", key, bytes.subarray(0, IV_BYTES), {
    authTagLength: TAG_BYTES,
  });
  decipher.setAAD(Buffer.from(field));
  decipher.setAuthTag(bytes.subarray(IV_BYTES, IV_BYTES + TAG_BYTES));
  const body = bytes.subarray(IV_BYTES + TAG_BYTES);
  return Buffer.concat([decipher.update(body), decipher.final()]).toString("utf8");
}

type Plain = Record<string, unknown>;
const isPlain = (value: unknown): value is Plain =>
  typeof value === "object" &&
  value !== null &&
  [Object.prototype, null].includes(Object.getPrototypeOf(value));

/** Free-form data, which has names of its own in it. */
const JSON_FIELDS = new Set(["metadata", "holdings", "condition"]);

const cannot = (field: string, what: string) =>
  new Error(`"${field}" is locked in the database, so it can't be ${what}`);

function lockCondition(field: string, value: unknown): unknown {
  if (typeof value === "string") {
    if (!findable.has(field)) throw cannot(field, "searched");
    return lock(field, value);
  }
  if (Array.isArray(value)) return value.map((v) => lockCondition(field, v));
  if (!isPlain(value)) return value;
  return Object.fromEntries(
    Object.entries(value).map(([how, v]) => {
      if (!["equals", "in", "notIn", "not"].includes(how)) throw cannot(field, "searched in part");
      return [how, lockCondition(field, v)];
    })
  );
}

/** A question for the database, with everything in it locked that has to be. */
export function lockArgs(args: unknown, isWhere = false): unknown {
  if (Array.isArray(args)) return args.map((a) => lockArgs(a, isWhere));
  if (!isPlain(args)) return args;
  return Object.fromEntries(
    Object.entries(args).map(([name, value]) => {
      if (name === "orderBy") {
        for (const order of [value].flat()) {
          const field = Object.keys(order as Plain).find((f) => locked.has(f));
          if (field) throw cannot(field, "sorted by");
        }
        return [name, value];
      }
      if (JSON_FIELDS.has(name)) return [name, value];
      if (locked.has(name)) {
        if (isWhere) return [name, lockCondition(name, value)];
        if (typeof value === "string") return [name, lock(name, value)];
        if (isPlain(value) && typeof value.set === "string") {
          return [name, { set: lock(name, value.set) }];
        }
        return [name, value];
      }
      return [name, lockArgs(value, isWhere || name === "where")];
    })
  );
}

/** An answer from the database, opened. */
export function unlockResult<T>(result: T): T {
  if (Array.isArray(result)) return result.map(unlockResult) as T;
  if (!isPlain(result)) return result;
  return Object.fromEntries(
    Object.entries(result).map(([name, value]) => {
      if (JSON_FIELDS.has(name)) return [name, value];
      if (locked.has(name) && typeof value === "string") return [name, unlock(name, value)];
      return [name, unlockResult(value)];
    })
  ) as T;
}
