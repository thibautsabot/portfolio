import assert from "node:assert/strict";
import { test } from "node:test";
import { formatDate, getPost, getPosts } from "./posts.ts";

// These read the real posts in content/, so a post with broken frontmatter fails here.

test("every post has a title, a description, a plain date and a reading time", () => {
  const posts = getPosts();
  assert.ok(posts.length > 0);
  for (const post of posts) {
    assert.ok(post.title, `${post.slug}: title`);
    assert.ok(post.description, `${post.slug}: description`);
    assert.match(post.date, /^\d{4}-\d{2}-\d{2}$/, `${post.slug}: date`);
    assert.ok(post.minutes >= 1, `${post.slug}: minutes`);
  }
});

test("posts are listed newest first", () => {
  const dates = getPosts().map((post) => post.date);
  assert.deepEqual(dates, [...dates].sort().reverse());
});

test("getPost returns a post's metadata and its MDX", () => {
  const [newest] = getPosts();
  assert.ok(newest);
  const post = getPost(newest.slug);
  assert.deepEqual(post?.meta, newest);
  assert.ok(post?.content.length);
});

test("getPost returns null for anything that is not a post, including paths out of content/", () => {
  assert.equal(getPost("no-such-post"), null);
  assert.equal(getPost("../package"), null);
});

test("formatDate shows the month and the year", () => {
  assert.equal(formatDate("2021-10-28"), "Oct 2021");
});
