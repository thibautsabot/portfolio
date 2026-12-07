/** The mate-in-two puzzle: its starting position and which moves solve it. */

export type Square = string; // "a1" to "h8"
export type PieceCode = "wK" | "wQ" | "wR" | "wB" | "wN" | "wP" | "bK" | "bQ" | "bR" | "bB" | "bN" | "bP";
export type Position = Partial<Record<Square, PieceCode>>;
export type MoveNumber = 1 | 2;

// White to play: 1.Qg8+! Rxg8 (forced, the queen is guarded by Bc4) 2.Nf7# (smothered mate).
// Qxd8 and Nf7+ at once are the tempting wrong answers.
export const STARTING_POSITION: Position = {
  a1: "wR",
  g1: "wK",
  f2: "wP",
  g2: "wP",
  h2: "wP",
  d5: "wQ",
  c4: "wB",
  g5: "wN",
  d8: "bQ",
  f8: "bR",
  h8: "bK",
  a7: "bP",
  b6: "bP",
  g7: "bP",
  h7: "bP",
};
export const QUEEN_SACRIFICE = { from: "d5", to: "g8" };
const BLACK_ROOK_RECAPTURES_FROM = "f8";
export const SMOTHERED_MATE = { from: "g5", to: "f7" };

export const isWhitePiece = (piece: PieceCode | undefined) => piece?.startsWith("w") ?? false;

/**
 * Plays a white move. The queen sacrifice is answered by the forced recapture; any move that is not the solution
 * leaves the position as it was.
 */
export function applyMove(
  position: Position,
  moveNumber: MoveNumber,
  from: Square,
  to: Square,
): { outcome: "sacrifice" | "mate" | "wrong"; position: Position } {
  const afterMove = { ...position, [to]: position[from] };
  delete afterMove[from];

  if (moveNumber === 1 && from === QUEEN_SACRIFICE.from && to === QUEEN_SACRIFICE.to) {
    delete afterMove[BLACK_ROOK_RECAPTURES_FROM];
    afterMove[to] = "bR";
    return { outcome: "sacrifice", position: afterMove };
  }
  if (moveNumber === 2 && from === SMOTHERED_MATE.from && to === SMOTHERED_MATE.to) {
    return { outcome: "mate", position: afterMove };
  }
  return { outcome: "wrong", position };
}
