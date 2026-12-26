/** Hosts that never leave this machine, so there is nothing on the wire to protect. */
const LOCAL = new Set(["", "localhost", "127.0.0.1", "[::1]"]);

/**
 * Without `sslmode` the database driver connects unencrypted and says nothing about it. That is
 * fine on one machine and never what someone wants across a network, so it has to be spelled out.
 */
export function checkDatabaseUrl(connectionString: string): string {
  const { hostname, searchParams } = new URL(connectionString);
  if (!LOCAL.has(hostname) && !searchParams.has("sslmode")) {
    throw new Error(
      "DATABASE_URL points to another machine but doesn't say how to encrypt the connection. " +
        "Add sslmode=verify-full to it, or sslmode=disable if the network is private."
    );
  }
  return connectionString;
}
