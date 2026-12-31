import { NAMES, NEW_NAMES, type NewName } from "@/lib/new-names";

/**
 * Where the old coin of a change lives on Ethereum, by the change's id. Each address was asked for
 * its symbol on December 31, 2026.
 */
const OLD_CONTRACTS: Record<string, string> = {
  "0xf629cbd94d3791c9250152bd8dfbdf380e2a3b9c": "enj",
  "0x656c00e1bcd96f256f224ad9112ff426ef053733": "efi",
  "0x5b7533812759b45c2b44c19e320ba2cd2681b542": "agix",
  "0x9f8f72aa9304c8b593d555f12ef6589cc3a579a2": "mkr",
  "0x7d1afa7b718fb893db30a3abc0cfc608aacfebb0": "matic",
  "0x6de037ef9ad2725eb40118bb1702ebb27e4aeb24": "rndr",
  "0x4e15361fd6b4bb609fa63c81a2be19d873717870": "ftm",
  "0xa74476443119a942de498590fe1f2454d7d4ac0d": "gnt",
  "0x5faa989af96af85384b8a938c2ede4a7378d9875": "gal",
};

/** What became of a coin, when it is one that was swapped for another. */
export function findOldCoin(contract: string): NewName | null {
  const id = OLD_CONTRACTS[contract.toLowerCase()];
  return NAMES.find((n) => n.id === id) ?? null;
}

/** Where the list explains one of them. */
export const changePath = ({ id }: Pick<NewName, "id">) => `${NEW_NAMES}#${id}`;
