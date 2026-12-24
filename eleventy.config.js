import { HtmlBasePlugin } from "@11ty/eleventy";
import { eleventyImageTransformPlugin } from "@11ty/eleventy-img";

function stripTags(value) {
  return value
    .replace(/<[^>]*>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .trim();
}

function slugifyHeading(text) {
  return (
    text
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/&/g, " and ")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "section"
  );
}

function escapeHtml(value) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function extractHeadings(html) {
  const headings = [];
  const usedIds = new Map();

  const markedHtml = String(html).replace(
    /<h2(?:\s[^>]*)?>([\s\S]*?)<\/h2>/gi,
    (match, inner) => {
      const text = stripTags(inner);
      const baseId = slugifyHeading(text);
      const count = usedIds.get(baseId) || 0;
      usedIds.set(baseId, count + 1);
      const id = count === 0 ? baseId : `${baseId}-${count + 1}`;
      headings.push({ id, text });
      return `<h2 id="${id}">${inner}</h2>`;
    },
  );

  return { html: markedHtml, headings };
}

function comparePostDates(a, b) {
  return new Date(b.data.date) - new Date(a.data.date);
}

export default function (eleventyConfig) {
  eleventyConfig.addPlugin(HtmlBasePlugin);

  eleventyConfig.setInputDirectory("src");
  eleventyConfig.setOutputDirectory("dist");

  eleventyConfig.addPassthroughCopy("src/css");
  eleventyConfig.addPassthroughCopy("src/js");
  eleventyConfig.addPassthroughCopy("src/assets");

  eleventyConfig.addPlugin(eleventyImageTransformPlugin, {
    formats: ["webp"],
    widths: [96, 320, 480, 640, 768, 960, 1280],
    sharpOptions: {
      animated: true,
    },
    htmlOptions: {
      imgAttributes: {
        loading: "lazy",
        decoding: "async",
        sizes: "(max-width: 760px) calc(100vw - 2.5rem), 720px",
      },
      pictureAttributes: {},
      fallback: "largest",
    },
  });

  // --- Collections ---

  eleventyConfig.addCollection("postsByDate", (collectionApi) =>
    collectionApi.getFilteredByTag("posts").sort(comparePostDates),
  );

  eleventyConfig.addCollection("tagList", function (collectionApi) {
    let tagSet = new Set();
    collectionApi.getAll().forEach((item) => {
      (item.data.tags || []).forEach((tag) => tagSet.add(tag));
    });
    return [...tagSet]
      .filter((tag) => !["all", "posts"].includes(tag))
      .toSorted();
  });

  // --- Filters ---

  eleventyConfig.addFilter("simpleDate", (dateObj) => {
    const date = dateObj instanceof Date ? dateObj : new Date(dateObj);
    return date.toLocaleString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      timeZone: "UTC",
    });
  });

  eleventyConfig.addFilter("dateStamp", (d) => {
    const date = new Date(d);

    const year = date.getUTCFullYear();
    const month = String(date.getUTCMonth() + 1).padStart(2, "0");
    const day = String(date.getUTCDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  });

  eleventyConfig.addFilter("sortAlphabetically", (arr) => {
    if (!Array.isArray(arr)) {
      return arr;
    }
    return [...arr]
      .sort((a, b) => a.localeCompare(b))
      .filter((tag) => !["all", "posts"].includes(tag));
  });

  eleventyConfig.addFilter("sortByDateDesc", (posts) =>
    Array.isArray(posts) ? [...posts].sort(comparePostDates) : posts,
  );

  eleventyConfig.addFilter("primaryTag", (tags) => {
    if (!Array.isArray(tags)) {
      return "random";
    }
    return tags.find((tag) => !["all", "posts"].includes(tag)) || "random";
  });

  eleventyConfig.addFilter("readingTime", (html) => {
    const text = stripTags(String(html || ""))
      .replace(/\s+/g, " ")
      .trim();
    const words = text ? text.split(" ").length : 0;
    return `${Math.max(1, Math.ceil(words / 200))} min read`;
  });

  eleventyConfig.addFilter("withHeadingIds", (html) => {
    return extractHeadings(html).html;
  });

  eleventyConfig.addFilter("tocList", (html) => {
    const { headings } = extractHeadings(html);
    if (headings.length < 2) {
      return "";
    }
    const items = headings
      .map(
        ({ id, text }) =>
          `    <li><a href="#${escapeHtml(id)}">${escapeHtml(text)}</a></li>`,
      )
      .join("\n");
    return `<ul class="toc">\n${items}\n  </ul>`;
  });

  eleventyConfig.addFilter("adjacentPost", (posts, url, direction) => {
    if (!Array.isArray(posts)) {
      return null;
    }
    const index = posts.findIndex((post) => post.url === url);
    if (index === -1) {
      return null;
    }
    const offset = direction === "newer" ? -1 : 1;
    return posts[index + offset] || null;
  });

  return {
    pathPrefix: "/personal-blog/",
  };
}
