"use client";

import { useRef, useState } from "react";
import { profile } from "@/content";

/** The Chess tab: a mate in two to solve on a board you can play with the mouse or the keyboard. */

type Square = string; // "a1" to "h8"
type PieceCode = "wK" | "wQ" | "wR" | "wB" | "wN" | "wP" | "bK" | "bQ" | "bR" | "bB" | "bN" | "bP";
type Position = Partial<Record<Square, PieceCode>>;
type MessageLevel = "info" | "warn" | "log";
type Message = { level: MessageLevel; text: string };
type MoveNumber = 1 | 2;

// White to play: 1.Qg8+! Rxg8 (forced, the queen is guarded by Bc4) 2.Nf7# (smothered mate).
// Qxd8 and Nf7+ at once are the tempting wrong answers.
const STARTING_POSITION: Position = {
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
const QUEEN_SACRIFICE = { from: "d5", to: "g8" };
const BLACK_ROOK_RECAPTURES_FROM = "f8";
const SMOTHERED_MATE = { from: "g5", to: "f7" };

const FILE_LETTERS = "abcdefgh".split("");
const RANKS_FROM_TOP = [8, 7, 6, 5, 4, 3, 2, 1];
const PIECE_SPRITE_URL = "/chess-pieces.svg";
const PIECE_DESCRIPTIONS: Record<PieceCode, string> = {
  wK: "white king",
  wQ: "white queen",
  wR: "white rook",
  wB: "white bishop",
  wN: "white knight",
  wP: "white pawn",
  bK: "black king",
  bQ: "black queen",
  bR: "black rook",
  bB: "black bishop",
  bN: "black knight",
  bP: "black pawn",
};

const INTRO_MESSAGE: Message = { level: "log", text: "White to play. Find the mate in two." };
const AFTER_QUEEN_SACRIFICE_MESSAGE: Message = {
  level: "log",
  text: "1.Qg8+ Rxg8 is forced. White to play: mate in one.",
};
const SOLVED_MESSAGE: Message = {
  level: "info",
  text: "2.Nf7#. Checkmate: the king is smothered by its own rook and pawns.",
};

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
const isWhitePiece = (piece: PieceCode | undefined) => piece?.startsWith("w") ?? false;

/** The message for a move that is not the solution. */
const wrongMoveMessage = (moveNumber: MoveNumber): Message => ({
  level: "warn",
  text:
    moveNumber === 1
      ? "Not it. Hint: sometimes the queen has to be given up."
      : "Not mate. Hint: the knight has not moved yet.",
});

function PieceImage({ piece }: { piece: PieceCode }) {
  return (
    <svg className="chess-piece" viewBox="0 0 1 1" aria-hidden="true">
      <use href={`${PIECE_SPRITE_URL}#${piece}`} width="1" height="1" />
    </svg>
  );
}

export function ChessPuzzle() {
  const [position, setPosition] = useState(STARTING_POSITION);
  const [selectedSquare, setSelectedSquare] = useState<Square | null>(null);
  const [moveNumber, setMoveNumber] = useState<MoveNumber>(1);
  const [focusableSquare, setFocusableSquare] = useState<Square>(QUEEN_SACRIFICE.from); // the one square in the tab order
  const [message, setMessage] = useState<Message>(INTRO_MESSAGE);
  const [hasMadeWrongMove, setHasMadeWrongMove] = useState(false);
  const squareButtons = useRef<Record<Square, HTMLButtonElement | null>>({});

  const isSolved = message === SOLVED_MESSAGE;
  const selectedPiece = selectedSquare ? position[selectedSquare] : undefined;
  const displayedMessage: Message =
    selectedSquare && selectedPiece
      ? {
          level: "log",
          text: `${capitalize(PIECE_DESCRIPTIONS[selectedPiece])} on ${selectedSquare} selected. Click the square it moves to, or click it again to put it back.`,
        }
      : message;

  const playMove = (from: Square, to: Square) => {
    const afterMove = { ...position, [to]: position[from] };
    delete afterMove[from];

    if (moveNumber === 1 && from === QUEEN_SACRIFICE.from && to === QUEEN_SACRIFICE.to) {
      // The only move, and Black's reply is forced.
      delete afterMove[BLACK_ROOK_RECAPTURES_FROM];
      afterMove[to] = "bR";
      setPosition(afterMove);
      setMoveNumber(2);
      setMessage(AFTER_QUEEN_SACRIFICE_MESSAGE);
    } else if (moveNumber === 2 && from === SMOTHERED_MATE.from && to === SMOTHERED_MATE.to) {
      setPosition(afterMove);
      setMessage(SOLVED_MESSAGE);
    } else {
      setHasMadeWrongMove(true);
      setMessage(wrongMoveMessage(moveNumber));
    }
    setSelectedSquare(null);
  };

  const handleSquareClick = (square: Square) => {
    if (isSolved) return;
    const piece = position[square];

    if (!selectedSquare) {
      if (isWhitePiece(piece)) {
        setSelectedSquare(square);
      } else {
        setMessage({
          level: "warn",
          text: piece
            ? "That piece is Black's. Pick one of your white pieces first."
            : "Nothing to move there. Pick one of your white pieces first.",
        });
      }
      return;
    }

    if (square === selectedSquare) {
      setSelectedSquare(null);
      setMessage(moveNumber === 1 ? INTRO_MESSAGE : AFTER_QUEEN_SACRIFICE_MESSAGE);
    } else if (isWhitePiece(piece)) {
      setSelectedSquare(square); // another piece of mine: pick that one instead
    } else {
      playMove(selectedSquare, square);
    }
  };

  /** Arrow keys move the focus from square to square (the board has a single tab stop). */
  const handleBoardKeyDown = (event: React.KeyboardEvent) => {
    const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[event.key];
    if (!step) return;

    const fileIndex = FILE_LETTERS.indexOf(focusableSquare[0]) + step[0];
    const rank = Number(focusableSquare[1]) + step[1];
    const isOnBoard = fileIndex >= 0 && fileIndex < FILE_LETTERS.length && rank >= 1 && rank <= RANKS_FROM_TOP.length;
    if (!isOnBoard) return;

    event.preventDefault();
    squareButtons.current[`${FILE_LETTERS[fileIndex]}${rank}`]?.focus();
  };

  const restartPuzzle = () => {
    setPosition(STARTING_POSITION);
    setSelectedSquare(null);
    setMoveNumber(1);
    setHasMadeWrongMove(false);
    setMessage(INTRO_MESSAGE);
  };

  return (
    <div className="chess">
      <div className="chess-board" role="grid" aria-label="Chess puzzle, white to play">
        {RANKS_FROM_TOP.map((rank) => (
          <div role="row" key={rank} className="chess-rank">
            {FILE_LETTERS.map((file, fileIndex) => {
              const square = `${file}${rank}`;
              const piece = position[square];
              const isDarkSquare = (fileIndex + rank) % 2 === 1;
              const classNames = [
                "chess-sq",
                isDarkSquare && "dark",
                selectedSquare === square && "from",
                !isSolved && isWhitePiece(piece) && "mine",
                isSolved && square === SMOTHERED_MATE.to && "mate",
              ];
              return (
                <button
                  key={square}
                  ref={(button) => {
                    squareButtons.current[square] = button;
                  }}
                  tabIndex={square === focusableSquare ? 0 : -1}
                  onFocus={() => setFocusableSquare(square)}
                  onKeyDown={handleBoardKeyDown}
                  type="button"
                  role="gridcell"
                  aria-label={piece ? `${square}, ${PIECE_DESCRIPTIONS[piece]}` : square}
                  className={classNames.filter(Boolean).join(" ")}
                  onClick={(event) => {
                    event.currentTarget.focus(); // Safari does not focus a button on click
                    handleSquareClick(square);
                  }}
                >
                  {piece && <PieceImage piece={piece} />}
                </button>
              );
            })}
          </div>
        ))}
      </div>
      <div className="chess-side">
        <p className={`c-line lv-${displayedMessage.level}`} aria-live="polite">
          {displayedMessage.text}
        </p>
        <p className="c-line lv-log">
          I learn with chess.com lessons, and once wrote{" "}
          <a href="https://github.com/thibautsabot/chess-scrapper">a scraper</a> to keep them offline. Challenge me on{" "}
          <a href={profile.links.chessCom}>chess.com</a>: I am {profile.chessComUsername}.
        </p>
        {(hasMadeWrongMove || moveNumber === 2 || isSolved) && (
          <button type="button" className="c-btn" onClick={restartPuzzle}>
            Reset board
          </button>
        )}
      </div>
    </div>
  );
}
