export const POSTS_TAG = "posts";
export const SYSTEM_TAGS = new Set(["all", POSTS_TAG]);

export function isSystemTag(tag) {
  return SYSTEM_TAGS.has(tag);
}

function toDate(value) {
  return value instanceof Date ? value : new Date(value);
}

export function comparePostDates(a, b) {
  return new Date(b.data.date) - new Date(a.data.date);
}

export function sortPostsByDate(posts) {
  return Array.isArray(posts) ? [...posts].sort(comparePostDates) : [];
}

export function slicePosts(posts, start = 0, end) {
  return Array.isArray(posts) ? posts.slice(start, end) : [];
}

export function sortTags(tags) {
  if (!Array.isArray(tags)) {
    return [];
  }
  return [...tags]
    .filter((tag) => !isSystemTag(tag))
    .sort((a, b) => String(a).localeCompare(String(b)));
}

export function primaryTag(tags) {
  if (!Array.isArray(tags)) {
    return "random";
  }
  return tags.find((tag) => !isSystemTag(tag)) || "random";
}

export function adjacentPosts(posts, url) {
  if (!Array.isArray(posts)) {
    return { newer: null, older: null };
  }
  const index = posts.findIndex((post) => post.url === url);
  if (index === -1) {
    return { newer: null, older: null };
  }
  return {
    newer: posts[index - 1] || null,
    older: posts[index + 1] || null,
  };
}

export function formatDateLabel(value) {
  const date = toDate(value);
  return date.toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

export function formatDateStamp(value) {
  const date = toDate(value);
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}
