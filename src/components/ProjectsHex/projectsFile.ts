export type ByteRange = { start: number; end: number };
export type FileByte = { value: number; entryIndex: number };

/**
 * The UTF-8 bytes of every project (name NUL kind NUL), then a closing entry (label NUL). `ranges[i]` is where
 * entry `i` starts and ends in `bytes`, and the closing entry is the one after the last project.
 */
export function buildProjectsFile(projects: readonly { name: string; kind: string }[], closingLabel: string) {
  const encoder = new TextEncoder();
  const bytes: FileByte[] = [];

  const appendEntry = (entryIndex: number, entryBytes: number[]): ByteRange => {
    const start = bytes.length;
    bytes.push(...entryBytes.map((value) => ({ value, entryIndex })));
    return { start, end: bytes.length };
  };

  const ranges = projects.map((project, projectIndex) =>
    appendEntry(projectIndex, [...encoder.encode(project.name), 0, ...encoder.encode(project.kind), 0]),
  );
  ranges.push(appendEntry(projects.length, [...encoder.encode(closingLabel), 0]));

  return { bytes, ranges };
}
