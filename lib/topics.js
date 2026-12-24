import { isSystemTag, sortPostsByDate } from "./posts.js";

const FALLBACK_DESCRIPTION = "Notes filed under this topic.";

export function slugifyTag(tag) {
  const slug = String(tag)
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return slug || "topic";
}

export function createTopic(tag, description) {
  const tagText = String(tag);
  const slug = slugifyTag(tagText);
  const info = description && typeof description === "object" ? description : {};

  return {
    tag: tagText,
    slug,
    url: `/tag/${slug}/`,
    name: info.name || tagText,
    chip: info.chip || tagText,
    short: info.short || FALLBACK_DESCRIPTION,
    long: info.long || FALLBACK_DESCRIPTION,
  };
}

export function buildTopics(posts, descriptions = {}) {
  const topicsByTag = new Map();

  for (const post of Array.isArray(posts) ? posts : []) {
    const rawTags = post.data?.tags;
    const tags = Array.isArray(rawTags)
      ? rawTags
      : typeof rawTags === "string"
        ? [rawTags]
        : [];

    for (const tag of tags) {
      if (typeof tag !== "string" || isSystemTag(tag)) {
        continue;
      }
      if (!topicsByTag.has(tag)) {
        topicsByTag.set(tag, {
          ...createTopic(tag, descriptions[tag]),
          posts: [],
          count: 0,
        });
      }
      topicsByTag.get(tag).posts.push(post);
    }
  }

  return [...topicsByTag.values()]
    .map((topic) => {
      const topicPosts = sortPostsByDate(topic.posts);
      return { ...topic, posts: topicPosts, count: topicPosts.length };
    })
    .sort((a, b) => a.tag.localeCompare(b.tag));
}

export function findTopic(topics, tag) {
  const match = (Array.isArray(topics) ? topics : []).find(
    (topic) => topic.tag === tag,
  );
  return match || createTopic(tag, null);
}
