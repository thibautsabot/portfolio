import assert from "node:assert/strict";
import { test } from "node:test";
import { buildProjectsFile } from "./projectsFile.ts";

const projects = [
  { name: "AURA", kind: "tool" },
  { name: "é", kind: "web" },
];

await test("writes each project as name, NUL, kind, NUL", () => {
  const { bytes, ranges } = buildProjectsFile(projects, "More");
  const entry = (index: number) => bytes.slice(ranges[index]?.start, ranges[index]?.end).map((byte) => byte.value);

  assert.deepEqual(entry(0), [...Buffer.from("AURA\0tool\0")]);
  assert.deepEqual(entry(1), [...Buffer.from("é\0web\0")]); // UTF-8: é is two bytes
});

await test("adds a closing entry after the last project", () => {
  const { bytes, ranges } = buildProjectsFile(projects, "More");

  assert.equal(ranges.length, projects.length + 1);
  assert.deepEqual(
    bytes.slice(ranges[2]?.start, ranges[2]?.end).map((byte) => byte.value),
    [...Buffer.from("More\0")],
  );
});

await test("entries are contiguous, cover every byte and tag each byte with its entry", () => {
  const { bytes, ranges } = buildProjectsFile(projects, "More");

  assert.equal(ranges[0]?.start, 0);
  ranges.forEach((range, index) => {
    if (index > 0) assert.equal(range.start, ranges[index - 1]?.end);
    assert.ok(bytes.slice(range.start, range.end).every((byte) => byte.entryIndex === index));
  });
  assert.equal(ranges.at(-1)?.end, bytes.length);
});
