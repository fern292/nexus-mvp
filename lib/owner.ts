import { isAddress } from "viem";

/** The wallets of whoever runs this Folioheron, from OWNER_ADDRESS, in lower case. */
export function ownerAddresses(): string[] {
  return (process.env.OWNER_ADDRESS ?? "")
    .split(",")
    .map((a) => a.trim().toLowerCase())
    .filter((a) => isAddress(a, { strict: false }));
}
