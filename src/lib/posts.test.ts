import assert from "node:assert/strict";
import { test } from "node:test";
import { getPost, getPosts } from "./posts.ts";

// These read the real posts in content/, so a post with broken frontmatter fails here.

await test("every post has a title, a description, a plain date and a reading time", () => {
  const posts = getPosts();
  assert.ok(posts.length > 0);
  for (const post of posts) {
    assert.ok(post.title, `${post.slug}: title`);
    assert.ok(post.description, `${post.slug}: description`);
    assert.match(post.date, /^\d{4}-\d{2}-\d{2}$/, `${post.slug}: date`);
    assert.ok(post.minutes >= 1, `${post.slug}: minutes`);
  }
});

await test("posts are listed newest first", () => {
  const dates = getPosts().map((post) => post.date);
  assert.deepEqual(dates, [...dates].sort().reverse());
});

await test("getPost returns a post's metadata and its MDX", () => {
  const [newest] = getPosts();
  assert.ok(newest);
  const post = getPost(newest.slug);
  assert.deepEqual(post?.meta, newest);
  assert.ok(post?.content.length);
});

await test("getPost returns null for anything that is not a post, including paths out of content/", () => {
  assert.equal(getPost("no-such-post"), null);
  assert.equal(getPost("../package"), null);
});

await test("posts link only to pages that exist", () => {
  const routes = new Set(["/", "/blog", ...getPosts().map((post) => `/blog/${post.slug}`)]);
  for (const { slug } of getPosts()) {
    const post = getPost(slug);
    assert.ok(post);
    for (const [, markdownLink, jsxLink] of post.content.matchAll(/\]\((\/[^)\s#]*)|href="(\/[^"#]*)"/g)) {
      const link = markdownLink ?? jsxLink;
      assert.ok(link && routes.has(link), `${slug} links to ${link}, which is not a page`);
    }
  }
});

await test("posts start their sections at #, which renders as h2 under the page title", () => {
  for (const { slug } of getPosts()) {
    const levels = [...(getPost(slug)?.content ?? "").matchAll(/^(#{1,6}) /gm)].map(([, hashes = ""]) => hashes.length);
    assert.equal(Math.min(...levels), 1, slug);
  }
});
