import test from "node:test";
import assert from "node:assert/strict";
import { buildTopics, createTopic, findTopic } from "../lib/topics.js";

const descriptions = {
  linux: {
    name: "Linux",
    chip: "Linux",
    short: "Local-first tools.",
    long: "Technical deep-dives into Linux.",
  },
};

const posts = [
  {
    url: "/posts/old/",
    data: { date: "2025-01-01", tags: ["posts", "linux"] },
  },
  {
    url: "/posts/new/",
    data: { date: "2026-01-01", tags: ["posts", "security", "linux"] },
  },
];

test("buildTopics groups posts, sorts by date, and excludes system tags", () => {
  const topics = buildTopics(posts, descriptions);

  assert.deepEqual(
    topics.map((topic) => topic.tag),
    ["linux", "security"],
  );
  assert.equal(topics[0].name, "Linux");
  assert.equal(topics[0].count, 2);
  assert.deepEqual(
    topics[0].posts.map((post) => post.url),
    ["/posts/new/", "/posts/old/"],
  );
});

test("buildTopics gives undescribed tags complete fallback metadata", () => {
  const topics = buildTopics(posts, descriptions);
  const security = topics.find((topic) => topic.tag === "security");

  assert.equal(security.name, "security");
  assert.equal(security.chip, "security");
  assert.equal(security.short, "Notes filed under this topic.");
  assert.equal(security.long, "Notes filed under this topic.");
  assert.equal(security.url, "/tag/security/");
});

test("createTopic slugifies tags for stable URLs", () => {
  assert.equal(createTopic("Internet Culture").url, "/tag/internet-culture/");
  assert.equal(createTopic("  ").slug, "topic");
});

test("findTopic returns a fallback topic when missing", () => {
  const topics = buildTopics(posts, descriptions);
  assert.equal(findTopic(topics, "linux").count, 2);
  assert.equal(findTopic(topics, "unknown").name, "unknown");
});
