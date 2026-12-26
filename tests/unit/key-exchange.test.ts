import { createServer, type AddressInfo } from "node:net";
import pg from "pg";
import { expect, it } from "vitest";
import { checkDatabaseUrl } from "@/lib/database-url";

const X25519MLKEM768 = 0x11ec;
const POSTGRES_SSL_REQUEST = 80877103;

/** The key exchanges a client offers, read from the first message of its TLS handshake. */
function offeredGroups(hello: Buffer): number[] {
  let at = 5 + 4 + 2 + 32; // record and handshake headers, version, random
  at += 1 + hello[at]; // session id
  at += 2 + hello.readUInt16BE(at); // cipher suites
  at += 1 + hello[at]; // compression
  const end = at + 2 + hello.readUInt16BE(at);
  at += 2;
  while (at < end) {
    const type = hello.readUInt16BE(at);
    const length = hello.readUInt16BE(at + 2);
    if (type === 10) {
      const groups = hello.subarray(at + 6, at + 4 + length);
      return Array.from({ length: groups.length / 2 }, (_, i) => groups.readUInt16BE(i * 2));
    }
    at += 4 + length;
  }
  return [];
}

/** Let `connect` start a TLS connection to a local port, and return the groups it offered. */
async function groupsOfferedBy(connect: (port: number) => Promise<unknown>): Promise<number[]> {
  const server = createServer();
  const offered = new Promise<number[]>((resolve) =>
    server.on("connection", (socket) => {
      let seen = Buffer.alloc(0);
      socket.on("error", () => undefined);
      socket.on("data", (chunk) => {
        if (chunk.length === 8 && chunk.readInt32BE(4) === POSTGRES_SSL_REQUEST) {
          socket.write("S");
          return;
        }
        seen = Buffer.concat([seen, chunk]);
        if (seen.length < 5 || seen.length < 5 + seen.readUInt16BE(3)) return;
        resolve(offeredGroups(seen));
        socket.destroy();
      });
    })
  );
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  try {
    connect((server.address() as AddressInfo).port).catch(() => undefined);
    return await offered;
  } finally {
    server.close();
  }
}

it("offers the hybrid post-quantum key exchange to every service it calls", async () => {
  const groups = await groupsOfferedBy((port) => fetch(`https://127.0.0.1:${port}`));
  expect(groups[0]).toBe(X25519MLKEM768);
});

it("offers it to the database", async () => {
  const groups = await groupsOfferedBy((port) => {
    const connectionString = `postgresql://u:p@127.0.0.1:${port}/db?sslmode=verify-full`;
    return new pg.Client({ connectionString }).connect();
  });
  expect(groups[0]).toBe(X25519MLKEM768);
});

it("won't reach a database on another machine without saying how it is encrypted", () => {
  const remote = "postgresql://u:p@db.example.com:5432/nexus";
  expect(() => checkDatabaseUrl(remote)).toThrow("sslmode=verify-full");
  for (const url of [
    `${remote}?sslmode=verify-full`,
    `${remote}?sslmode=disable`,
    "postgresql://u:p@localhost:5432/nexus",
    "postgresql:///nexus?host=/var/run/postgresql",
  ]) {
    expect(checkDatabaseUrl(url)).toBe(url);
  }
});
