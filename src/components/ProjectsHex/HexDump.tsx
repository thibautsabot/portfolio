import { cx, vars } from "@/lib/css";
import styles from "./ProjectsHex.module.css";
import type { FileByte } from "./projectsFile";

const BYTES_PER_ROW = 8;

const formatByte = (byte: number) => byte.toString(16).toUpperCase().padStart(2, "0");
const formatOffset = (offset: number) => offset.toString(16).toUpperCase().padStart(4, "0");

export function HexDump({
  bytes,
  highlighted,
  colorOf,
  onHighlight,
}: {
  bytes: FileByte[];
  highlighted: number | null;
  colorOf: (entryIndex: number) => string;
  onHighlight: (entryIndex: number | null) => void;
}) {
  const byteClass = ({ value, entryIndex }: FileByte) =>
    cx(styles.byte, value === 0 && styles.nul, entryIndex === highlighted && styles.hl);

  return (
    <div
      className={styles.dump}
      style={vars({ "--cols": BYTES_PER_ROW })}
      aria-hidden="true"
      onPointerLeave={() => onHighlight(null)}
    >
      {Array.from({ length: Math.ceil(bytes.length / BYTES_PER_ROW) }, (_, rowIndex) => {
        const rowOffset = rowIndex * BYTES_PER_ROW;
        const rowBytes = bytes.slice(rowOffset, rowOffset + BYTES_PER_ROW);
        return (
          <div className={styles.row} key={rowOffset}>
            <span className={styles.offset}>{formatOffset(rowOffset)}</span>
            <span className={styles.bytes}>
              {rowBytes.map((byte, column) => (
                <span
                  key={rowOffset + column}
                  className={byteClass(byte)}
                  style={vars({ "--i": rowOffset + column, "--accent": colorOf(byte.entryIndex) })}
                  onPointerEnter={() => onHighlight(byte.entryIndex)}
                >
                  {formatByte(byte.value)}
                </span>
              ))}
              {Array.from({ length: BYTES_PER_ROW - rowBytes.length }, (_unused, column) => (
                <span key={rowOffset + rowBytes.length + column} />
              ))}
            </span>
          </div>
        );
      })}
    </div>
  );
}
