"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { profile } from "@/content";
import { cx } from "@/lib/css";
import {
  QUEEN_SACRIFICE,
  SMOTHERED_MATE,
  STARTING_POSITION,
  applyMove,
  isWhite,
  type MoveNumber,
  type PieceCode,
  type Square,
} from "./chess";
import styles from "./ChessPuzzle.module.css";
import consoleLine from "@/components/Console/ConsoleLine.module.css";

type MessageLevel = "info" | "warn" | "log";
type Message = { level: MessageLevel; text: string };

const FILES = "abcdefgh".split("");
const RANKS = [8, 7, 6, 5, 4, 3, 2, 1];
const ARROW_STEPS: Partial<Record<string, [file: number, rank: number]>> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, 1],
  ArrowDown: [0, -1],
};
const SPRITE_URL = "/chess-pieces.svg";
const SLIDE_MS = 250;
const REPLY_DELAY_MS = SLIDE_MS + 200; // a short pause before Black answers

const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const PIECE_NAMES: Record<PieceCode, string> = {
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
const MATE_IN_ONE_MESSAGE: Message = {
  level: "log",
  text: "1.Qg8+ Rxg8 is forced. White to play: mate in one.",
};
const SOLVED_MESSAGE: Message = {
  level: "info",
  text: "2.Nf7#. Checkmate: the king is smothered by its own rook and pawns.",
};

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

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
      <use href={`${SPRITE_URL}#${piece}`} width="1" height="1" />
    </svg>
  );
}

export function ChessPuzzle() {
  const [position, setPosition] = useState(STARTING_POSITION);
  const [selected, setSelected] = useState<Square | null>(null);
  const [stage, setStage] = useState<MoveNumber | "solved">(1);
  const [tabStop, setTabStop] = useState<Square>(QUEEN_SACRIFICE.from);
  const [message, setMessage] = useState<Message>(INTRO_MESSAGE);
  const [hasMissed, setHasMissed] = useState(false);
  const squareButtons = useRef<Record<Square, HTMLButtonElement | null>>({});
  const slideRef = useRef<{ from: Square; to: Square } | null>(null); // the move to slide in on the next render
  const replyTimerRef = useRef<number | null>(null);

  const isSolved = stage === "solved";
  const selectedPiece = selected ? position[selected] : undefined;
  const shownMessage: Message =
    selected && selectedPiece
      ? {
          level: "log",
          text: `${capitalize(PIECE_NAMES[selectedPiece])} on ${selected} selected. Click the square it moves to, or click it again to put it back.`,
        }
      : message;

  const cancelReply = useCallback(() => {
    if (replyTimerRef.current !== null) window.clearTimeout(replyTimerRef.current);
    replyTimerRef.current = null;
  }, []);

  useEffect(() => cancelReply, [cancelReply]);

  // The piece that just arrived starts on the square it came from and slides to its own.
  useLayoutEffect(() => {
    const move = slideRef.current;
    slideRef.current = null;
    if (!move || prefersReducedMotion()) return;

    const from = squareButtons.current[move.from];
    const to = squareButtons.current[move.to];
    const piece = to?.querySelector("svg");
    if (!from || !to || !piece) return;

    const start = from.getBoundingClientRect();
    const end = to.getBoundingClientRect();
    piece.style.position = "relative";
    piece.style.zIndex = "1";
    const slide = piece.animate(
      [{ transform: `translate(${start.left - end.left}px, ${start.top - end.top}px)` }, { transform: "none" }],
      { duration: SLIDE_MS, easing: "ease-out" },
    );
    const settle = () => {
      piece.style.position = "";
      piece.style.zIndex = "";
    };
    slide.onfinish = settle;
    slide.oncancel = settle;
  });

  const playMove = (from: Square, to: Square) => {
    if (stage === "solved") return;
    const { outcome, position: afterMove, reply } = applyMove(position, stage, from, to);
    if (reply && !prefersReducedMotion()) {
      slideRef.current = { from, to };
      setPosition(reply.positionBeforeReply);
      replyTimerRef.current = window.setTimeout(() => {
        replyTimerRef.current = null;
        slideRef.current = { from: reply.from, to: reply.to };
        setPosition(afterMove);
      }, REPLY_DELAY_MS);
    } else {
      if (outcome !== "wrong") slideRef.current = { from, to };
      setPosition(afterMove);
    }
    if (outcome === "sacrifice") {
      setStage(2);
      setMessage(MATE_IN_ONE_MESSAGE);
    } else if (outcome === "mate") {
      setStage("solved");
      setMessage(SOLVED_MESSAGE);
    } else {
      setHasMissed(true);
      setMessage(wrongMoveMessage(stage));
    }
    setSelected(null);
  };

  const handleSquareClick = (square: Square) => {
    if (isSolved || replyTimerRef.current !== null) return; // nothing to do while Black is playing
    const piece = position[square];

    if (!selected) {
      if (isWhite(piece)) {
        setSelected(square);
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

    if (square === selected) {
      setSelected(null);
      setMessage(stage === 1 ? INTRO_MESSAGE : MATE_IN_ONE_MESSAGE);
    } else if (isWhite(piece)) {
      setSelected(square); // clicked another white piece, switch to it
    } else {
      playMove(selected, square);
    }
  };

  const handleBoardKeyDown = (event: React.KeyboardEvent) => {
    const step = ARROW_STEPS[event.key];
    if (!step) return;

    const fileIndex = FILES.indexOf(tabStop.charAt(0)) + step[0];
    const rank = Number(tabStop.charAt(1)) + step[1];
    const isOnBoard = fileIndex >= 0 && fileIndex < FILES.length && rank >= 1 && rank <= RANKS.length;
    if (!isOnBoard) return;

    event.preventDefault();
    squareButtons.current[`${FILES[fileIndex]}${rank}`]?.focus();
  };

  const restart = () => {
    cancelReply();
    slideRef.current = null;
    setPosition(STARTING_POSITION);
    setSelected(null);
    setStage(1);
    setHasMissed(false);
    setMessage(INTRO_MESSAGE);
  };

  return (
    <div className={styles.chess}>
      <div className={styles.board}>
        <table className={styles.grid}>
          <caption className="sr-only">Chess puzzle, white to play</caption>
          <tbody>
            {RANKS.map((rank) => (
              <tr key={rank}>
                {FILES.map((file, fileIndex) => {
                  const square = `${file}${rank}`;
                  const piece = position[square];
                  const isDarkSquare = (fileIndex + rank) % 2 === 1;
                  const className = cx(
                    styles.square,
                    isDarkSquare && styles.dark,
                    selected === square && styles.from,
                    !isSolved && isWhite(piece) && styles.mine,
                    isSolved && square === SMOTHERED_MATE.to && styles.mate,
                  );
                  return (
                    <td key={square} className={styles.cell}>
                      <button
                        ref={(button) => {
                          squareButtons.current[square] = button;
                        }}
                        tabIndex={square === tabStop ? 0 : -1}
                        onFocus={() => setTabStop(square)}
                        onKeyDown={handleBoardKeyDown}
                        type="button"
                        aria-label={piece ? `${square}, ${PIECE_NAMES[piece]}` : square}
                        className={className}
                        onClick={(event) => {
                          event.currentTarget.focus(); // Safari does not focus a button on click
                          handleSquareClick(square);
                        }}
                      >
                        {piece && <PieceImage piece={piece} />}
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className={styles.side}>
        <p className={cx(consoleLine.line, consoleLine[shownMessage.level], styles.line)} aria-live="polite">
          {shownMessage.text}
        </p>
        <p className={cx(consoleLine.line, styles.line)}>
          I learn with online courses and chess.com lessons, and once wrote{" "}
          <a href={`${profile.links.github}/chess-scrapper`}>a scraper</a> to keep them offline.
        </p>
        {(hasMissed || stage !== 1) && (
          <button type="button" className={cx(consoleLine.button, styles.button)} onClick={restart}>
            Reset board
          </button>
        )}
      </div>
    </div>
  );
}
