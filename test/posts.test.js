import test from "node:test";
import assert from "node:assert/strict";
import {
  adjacentPosts,
  formatDateLabel,
  formatDateStamp,
  primaryTag,
  slicePosts,
  sortPostsByDate,
  sortTags,
} from "../lib/posts.js";

const posts = [
  { url: "/posts/a/", data: { date: "2025-01-01" } },
  { url: "/posts/c/", data: { date: "2026-03-01" } },
  { url: "/posts/b/", data: { date: "2025-06-01" } },
];

test("posts sort newest first and slice safely", () => {
  assert.deepEqual(
    sortPostsByDate(posts).map((post) => post.url),
    ["/posts/c/", "/posts/b/", "/posts/a/"],
  );
  assert.deepEqual(slicePosts(posts, 1, 3).length, 2);
  assert.deepEqual(slicePosts(null, 1, 3), []);
});

test("adjacentPosts finds neighbors in one lookup", () => {
  const sorted = sortPostsByDate(posts);
  assert.deepEqual(adjacentPosts(sorted, "/posts/b/"), {
    newer: sorted[0],
    older: sorted[2],
  });
  assert.deepEqual(adjacentPosts(sorted, "/missing/"), {
    newer: null,
    older: null,
  });
});

test("tag helpers filter system tags consistently", () => {
  assert.deepEqual(sortTags(["linux", "posts", "ai", "all"]), ["ai", "linux"]);
  assert.equal(primaryTag(["posts", "dev", "ai"]), "dev");
  assert.equal(primaryTag(undefined), "random");
});

test("date formatters use UTC consistently", () => {
  const value = "2026-05-25";
  assert.equal(formatDateStamp(value), "2026-05-25");
  assert.equal(formatDateLabel(value), "May 25, 2026");
});
