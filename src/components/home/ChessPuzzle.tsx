"use client";

import { useRef, useState } from "react";
import { profile } from "@/content";
import { cx } from "@/lib/css";
import {
  QUEEN_SACRIFICE,
  SMOTHERED_MATE,
  STARTING_POSITION,
  applyMove,
  isWhitePiece,
  type MoveNumber,
  type PieceCode,
  type Square,
} from "./chess";
import styles from "./ChessPuzzle.module.css";
import consoleLine from "./consoleLine.module.css";

/** The Chess tab: a mate in two to solve on a board you can play with the mouse or the keyboard. */

type MessageLevel = "info" | "warn" | "log";
type Message = { level: MessageLevel; text: string };

const FILE_LETTERS = "abcdefgh".split("");
const RANKS_FROM_TOP = [8, 7, 6, 5, 4, 3, 2, 1];
const ARROW_STEPS: Partial<Record<string, [file: number, rank: number]>> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, 1],
  ArrowDown: [0, -1],
};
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
    <svg className={styles.piece} viewBox="0 0 1 1" aria-hidden="true">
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
    const { outcome, position: afterMove } = applyMove(position, moveNumber, from, to);
    setPosition(afterMove);
    if (outcome === "sacrifice") {
      setMoveNumber(2);
      setMessage(AFTER_QUEEN_SACRIFICE_MESSAGE);
    } else if (outcome === "mate") {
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
    const step = ARROW_STEPS[event.key];
    if (!step) return;

    const fileIndex = FILE_LETTERS.indexOf(focusableSquare.charAt(0)) + step[0];
    const rank = Number(focusableSquare.charAt(1)) + step[1];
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
    <div className={styles.chess}>
      <div className={styles.board} role="grid" aria-label="Chess puzzle, white to play">
        {RANKS_FROM_TOP.map((rank) => (
          <div role="row" key={rank} className={styles.rank}>
            {FILE_LETTERS.map((file, fileIndex) => {
              const square = `${file}${rank}`;
              const piece = position[square];
              const isDarkSquare = (fileIndex + rank) % 2 === 1;
              const className = cx(
                styles.square,
                isDarkSquare && styles.dark,
                selectedSquare === square && styles.from,
                !isSolved && isWhitePiece(piece) && styles.mine,
                isSolved && square === SMOTHERED_MATE.to && styles.mate,
              );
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
                  className={className}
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
      <div className={styles.side}>
        <p className={cx(consoleLine.line, consoleLine[displayedMessage.level], styles.line)} aria-live="polite">
          {displayedMessage.text}
        </p>
        <p className={cx(consoleLine.line, styles.line)}>
          I learn with chess.com lessons, and once wrote{" "}
          <a href={`${profile.links.github}/chess-scrapper`}>a scraper</a> to keep them offline. Challenge me on{" "}
          <a href={profile.links.chessCom}>chess.com</a>: I am {profile.chessComUsername}.
        </p>
        {(hasMadeWrongMove || moveNumber === 2 || isSolved) && (
          <button type="button" className={cx(consoleLine.button, styles.button)} onClick={restartPuzzle}>
            Reset board
          </button>
        )}
      </div>
    </div>
  );
}
