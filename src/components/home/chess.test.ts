import assert from "node:assert/strict";
import { test } from "node:test";
import { STARTING_POSITION, applyMove, isWhitePiece } from "./chess.ts";

test("1.Qg8+ is answered by Rxg8, and it is White's move again", () => {
  const { outcome, position } = applyMove(STARTING_POSITION, 1, "d5", "g8");
  assert.equal(outcome, "sacrifice");
  assert.equal(position.g8, "bR");
  assert.equal(position.d5, undefined);
  assert.equal(position.f8, undefined);
});

test("2.Nf7 after the sacrifice is mate", () => {
  const afterSacrifice = applyMove(STARTING_POSITION, 1, "d5", "g8").position;
  const { outcome, position } = applyMove(afterSacrifice, 2, "g5", "f7");
  assert.equal(outcome, "mate");
  assert.equal(position.f7, "wN");
  assert.equal(position.g5, undefined);
});

test("the tempting moves are wrong and leave the board as it was", () => {
  for (const [from, to] of [
    ["d5", "d8"], // Qxd8 only trades queens after Rxd8
    ["g5", "f7"], // Nf7+ straight away is met by Rxf7
  ] as const) {
    const { outcome, position } = applyMove(STARTING_POSITION, 1, from, to);
    assert.equal(outcome, "wrong", `${from}-${to}`);
    assert.equal(position, STARTING_POSITION);
  }
});

test("the sacrifice only works as the first move", () => {
  const afterSacrifice = applyMove(STARTING_POSITION, 1, "d5", "g8").position;
  assert.equal(applyMove(afterSacrifice, 2, "c4", "g8").outcome, "wrong");
});

test("isWhitePiece tells the sides apart, and an empty square is no one's", () => {
  assert.equal(isWhitePiece("wN"), true);
  assert.equal(isWhitePiece("bK"), false);
  assert.equal(isWhitePiece(undefined), false);
});
