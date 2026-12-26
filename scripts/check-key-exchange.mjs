// Asks every service this deployment talks to whether it will agree on a key with X25519MLKEM768,
// the hybrid key exchange that also holds up against a recorded connection being attacked by a
// quantum computer later. Sends no keys, passwords or requests: it only opens a connection.
//
//   npm run check:tls                  the services from your settings
//   npm run check:tls -- example.com   other hosts, too
import net from "node:net";
import tls from "node:tls";

const HYBRID = "X25519MLKEM768";
const TIMEOUT_MS = 10_000;

for (const file of [".env.local", ".env"]) {
  try {
    process.loadEnvFile(file);
  } catch {
    // The file is optional.
  }
}

/** A Postgres server speaks TLS only after it is asked to. */
function postgresSocket(host, port) {
  return new Promise((resolve, reject) => {
    const socket = net.connect({ host, port }, () => {
      const sslRequest = Buffer.alloc(8);
      sslRequest.writeInt32BE(8, 0);
      sslRequest.writeInt32BE(80877103, 4);
      socket.write(sslRequest);
    });
    socket.setTimeout(TIMEOUT_MS, () => socket.destroy(new Error("timed out")));
    socket.once("error", reject);
    socket.once("data", (answer) =>
      answer.toString() === "S" ? resolve(socket) : reject(new Error("no encryption offered"))
    );
  });
}

async function handshake({ host, port, postgres }, options) {
  const socket = postgres ? await postgresSocket(host, port) : undefined;
  return new Promise((resolve, reject) => {
    const connection = tls.connect({
      ...(socket ? { socket } : { host, port }),
      servername: net.isIP(host) ? undefined : host,
      // Who the server is doesn't matter here, only which key exchange it accepts.
      rejectUnauthorized: false,
      ...options,
    });
    connection.setTimeout(TIMEOUT_MS, () => connection.destroy(new Error("timed out")));
    connection.once("error", reject);
    connection.once("secureConnect", () => {
      resolve(connection.getProtocol());
      connection.destroy();
    });
  });
}

async function check(target) {
  try {
    // Offering nothing else means that a finished handshake proves the hybrid was used.
    await handshake(target, { ecdhCurve: HYBRID, minVersion: "TLSv1.3" });
    return "yes";
  } catch {
    try {
      return `no, only classical key exchange (${await handshake(target, {})})`;
    } catch (err) {
      return `couldn't connect: ${err.code ?? err.message}`;
    }
  }
}

function targets() {
  const { env } = process;
  const https = (name, url) => {
    const { hostname, port, protocol } = new URL(url);
    return protocol === "https:" ? [{ name, host: hostname, port: Number(port) || 443 }] : [];
  };
  const list = [
    ...(env.NEXTAUTH_URL ? https("This site", env.NEXTAUTH_URL) : []),
    ...(env.ETHEREUM_RPC_URL
      ? https("Ethereum node", env.ETHEREUM_RPC_URL)
      : [
          ...(env.ALCHEMY_API_KEY ? https("Alchemy", "https://eth-mainnet.g.alchemy.com") : []),
          ...https("Ethereum node", "https://ethereum-rpc.publicnode.com"),
          ...https("Ethereum node", "https://eth.llamarpc.com"),
        ]),
    ...https("Prices", env.PRICE_API_URL || "https://coins.llama.fi"),
    ...https("Token list", env.TOKEN_LIST_URL || "https://tokens.uniswap.org"),
    ...https("Email", "https://api.resend.com"),
    ...https("Discord", "https://discord.com"),
    ...process.argv.slice(2).flatMap((host) => https("Asked for", `https://${host}`)),
  ];
  if (env.DATABASE_URL) {
    const { hostname, port } = new URL(env.DATABASE_URL);
    list.push({ name: "Database", host: hostname, port: Number(port) || 5432, postgres: true });
  }
  return list;
}

const [major, minor] = process.versions.openssl.split(".").map(Number);
console.log(`Node ${process.versions.node}, OpenSSL ${process.versions.openssl}`);
if (major < 3 || (major === 3 && minor < 5)) {
  console.error(`This Node can't do ${HYBRID}. Use 22.20 or newer, or 24.5 or newer.`);
  process.exit(1);
}
const list = targets();
const results = await Promise.all(list.map(check));
console.log(`\n${HYBRID} accepted?\n`);
list.forEach(({ name, host }, i) =>
  console.log(`${name.padEnd(14)} ${host.padEnd(34)} ${results[i]}`)
);
