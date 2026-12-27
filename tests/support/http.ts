import { NextRequest } from "next/server";
import { expect } from "vitest";

/** A request to one of our own routes. With a body it is a POST, unless said otherwise. */
export const request = (path: string, body?: unknown, method = "POST") =>
  new NextRequest(`https://nexus.test${path}`, {
    ...(body === undefined ? {} : { method, body: JSON.stringify(body) }),
  });

/** The JSON of an answer, which has to have the given status. */
export async function answer(response: Promise<Response>, status = 200) {
  const res = await response;
  const json = await res.json();
  expect(res.status, JSON.stringify(json)).toBe(status);
  return json;
}
