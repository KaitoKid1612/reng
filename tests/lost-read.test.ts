import assert from "node:assert/strict";
import { createServer } from "node:http";
import test from "node:test";

import { createClient } from "@supabase/supabase-js";

import { retryLostRead } from "../lib/lost-read";

import type { ServerResponse } from "node:http";
import type { AddressInfo } from "node:net";

async function callAgainst(answers: ((response: ServerResponse) => void)[]) {
  let calls = 0;
  const server = createServer((request, response) => {
    request.resume();
    answers[Math.min(calls, answers.length - 1)](response);
    calls += 1;
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address() as AddressInfo;
  const client = createClient(`http://127.0.0.1:${port}`, "key", {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  try {
    const result = await retryLostRead(() => client.rpc("class_roster", {}));
    return { data: result.data as unknown, error: result.error, calls };
  } finally {
    server.closeAllConnections();
    server.close();
  }
}

const answer = (response: ServerResponse) => {
  response.setHeader("content-type", "application/json");
  response.end("[1]");
};
const cutAnswer = (response: ServerResponse) => {
  response.writeHead(200, { "content-type": "application/json", "content-length": "100" });
  response.write("[1", () => response.destroy());
};
const dropConnection = (response: ServerResponse) => {
  response.destroy();
};
const refuse = (response: ServerResponse) => {
  response.writeHead(400, { "content-type": "application/json" });
  response.end(JSON.stringify({ code: "P0001", message: "reng:not_found" }));
};

test("a read whose answer is lost is sent again once", async () => {
  for (const lost of [cutAnswer, dropConnection]) {
    const { data, error, calls } = await callAgainst([lost, answer]);
    assert.equal(error, null);
    assert.deepEqual(data, [1]);
    assert.equal(calls, 2);
  }
});

test("a connection that stays broken still fails after one retry", async () => {
  const { error, calls } = await callAgainst([dropConnection]);
  assert.ok(error);
  assert.equal(calls, 2);
});

test("an error the database answered with is not sent again", async () => {
  const { error, calls } = await callAgainst([refuse, answer]);
  assert.equal(error?.message, "reng:not_found");
  assert.equal(calls, 1);
});
