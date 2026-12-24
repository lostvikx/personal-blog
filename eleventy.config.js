import { readFileSync } from "node:fs";
import { HtmlBasePlugin } from "@11ty/eleventy";
import { eleventyImageTransformPlugin } from "@11ty/eleventy-img";
import { estimateReadingTime, prepareArticle } from "./lib/articles.js";
import {
  adjacentPosts,
  formatDateLabel,
  formatDateStamp,
  primaryTag,
  slicePosts,
  sortPostsByDate,
  sortTags,
} from "./lib/posts.js";
import { buildTopics, findTopic } from "./lib/topics.js";

const tagDescriptions = JSON.parse(
  readFileSync(
    new URL("./src/_data/tagDescriptions.json", import.meta.url),
    "utf8",
  ),
);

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
    sortPostsByDate(collectionApi.getFilteredByTag("posts")),
  );

  eleventyConfig.addCollection("topics", (collectionApi) =>
    buildTopics(
      sortPostsByDate(collectionApi.getFilteredByTag("posts")),
      tagDescriptions,
    ),
  );

  // --- Filters ---

  eleventyConfig.addFilter("simpleDate", formatDateLabel);
  eleventyConfig.addFilter("dateStamp", formatDateStamp);
  eleventyConfig.addFilter("sortAlphabetically", sortTags);
  eleventyConfig.addFilter("primaryTag", primaryTag);
  eleventyConfig.addFilter("readingTime", estimateReadingTime);
  eleventyConfig.addFilter("prepareArticle", prepareArticle);
  eleventyConfig.addFilter("adjacentPosts", adjacentPosts);
  eleventyConfig.addFilter("slicePosts", slicePosts);
  eleventyConfig.addFilter("topicByTag", (topics, tag) =>
    findTopic(topics, tag),
  );

  return {
    pathPrefix: "/personal-blog/",
  };
}
