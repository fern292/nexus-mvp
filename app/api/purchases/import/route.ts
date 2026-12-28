import { NextRequest, NextResponse } from "next/server";
import { readJson, withUser } from "@/lib/api";
import { importTrades } from "@/lib/import-trades";

/** Prices of many different days can take a while to look up. */
export const maxDuration = 60;

/**
 * POST /api/purchases/import: bring in what the browser read from an exchange's file.
 * Body: { trades: [{ kind, day, symbol, contract?, amount, usd }], leaveOut?: [contract], place?, save?,
 * moves?: [{ day, symbol, amount, isIn }] }
 * Without `save` it only says what would be added. Moves come back with the coin they are of, to
 * be written down with POST /api/moves once it's known where they went.
 */
export const POST = withUser(async (user, request: NextRequest) =>
  NextResponse.json({ data: await importTrades(user, await readJson(request)) })
);
