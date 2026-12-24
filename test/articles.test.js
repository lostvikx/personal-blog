import test from "node:test";
import assert from "node:assert/strict";
import {
  estimateReadingTime,
  extractHeadings,
  prepareArticle,
} from "../lib/articles.js";

test("heading IDs stay unique when a generated suffix collides with a later heading", () => {
  const { html, headings } = extractHeadings(
    "<h2>Foo</h2><h2>Foo 2</h2><h2>Foo</h2>",
  );

  assert.deepEqual(
    headings.map((heading) => heading.id),
    ["foo", "foo-2", "foo-3"],
  );
  assert.match(html, /<h2 id="foo">/);
  assert.match(html, /<h2 id="foo-2">/);
  assert.match(html, /<h2 id="foo-3">/);
});

test("heading extraction preserves existing attributes and IDs", () => {
  const { html, headings } = extractHeadings(
    '<h2 class="fancy" id="custom-raw">Raw Heading</h2>',
  );

  assert.deepEqual(headings, [{ id: "custom-raw", text: "Raw Heading" }]);
  assert.match(html, /<h2 class="fancy" id="custom-raw">Raw Heading<\/h2>/);
});

test("heading text strips markup and decodes common entities", () => {
  const { headings } = extractHeadings(
    "<h2><em>R&amp;D</em> &quot;notes&quot;</h2>",
  );

  assert.deepEqual(headings, [{ id: "r-and-d-notes", text: 'R&D "notes"' }]);
});

test("reading time and prepared article are derived from rendered HTML", () => {
  const html = `<p>${"word ".repeat(401)}</p><h2>One</h2><h2>Two</h2>`;
  const article = prepareArticle(html);

  assert.equal(article.readingTime, "3 min read");
  assert.equal(article.headings.length, 2);
  assert.equal(estimateReadingTime(""), "1 min read");
});
