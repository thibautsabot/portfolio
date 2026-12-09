import assert from "node:assert/strict";
import { test } from "node:test";
import { STARTING_POSITION, applyMove } from "./chess.ts";

await test("1.Qg8+ is answered by Rxg8, and it is White's move again", () => {
  const { outcome, position } = applyMove(STARTING_POSITION, 1, "d5", "g8");
  assert.equal(outcome, "sacrifice");
  assert.equal(position.g8, "bR");
  assert.equal(position.d5, undefined);
  assert.equal(position.f8, undefined);
});

await test("the reply shows the board before Rxg8, with the queen on g8 and the rook still on f8", () => {
  const { reply } = applyMove(STARTING_POSITION, 1, "d5", "g8");
  assert.deepEqual({ from: reply?.from, to: reply?.to }, { from: "f8", to: "g8" });
  assert.equal(reply?.positionBeforeReply.g8, "wQ");
  assert.equal(reply?.positionBeforeReply.d5, undefined);
  assert.equal(reply?.positionBeforeReply.f8, "bR");
});

await test("only the sacrifice has a reply", () => {
  const afterSacrifice = applyMove(STARTING_POSITION, 1, "d5", "g8").position;
  assert.equal(applyMove(afterSacrifice, 2, "g5", "f7").reply, undefined);
  assert.equal(applyMove(STARTING_POSITION, 1, "d5", "d8").reply, undefined);
});

await test("2.Nf7 after the sacrifice is mate", () => {
  const afterSacrifice = applyMove(STARTING_POSITION, 1, "d5", "g8").position;
  const { outcome, position } = applyMove(afterSacrifice, 2, "g5", "f7");
  assert.equal(outcome, "mate");
  assert.equal(position.f7, "wN");
  assert.equal(position.g5, undefined);
});

await test("the tempting moves are wrong and leave the board as it was", () => {
  for (const [from, to] of [
    ["d5", "d8"], // Qxd8 only trades queens after Rxd8
    ["g5", "f7"], // Nf7+ straight away is met by Rxf7
  ] as const) {
    const { outcome, position } = applyMove(STARTING_POSITION, 1, from, to);
    assert.equal(outcome, "wrong", `${from}-${to}`);
    assert.equal(position, STARTING_POSITION);
  }
});

await test("the sacrifice only works as the first move", () => {
  const afterSacrifice = applyMove(STARTING_POSITION, 1, "d5", "g8").position;
  assert.equal(applyMove(afterSacrifice, 2, "c4", "g8").outcome, "wrong");
});
