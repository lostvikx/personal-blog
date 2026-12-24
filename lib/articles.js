export function stripTags(value) {
  return String(value ?? "")
    .replace(/<[^>]*>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;|&#x27;/g, "'")
    .trim();
}

export function slugifyHeading(text) {
  return (
    String(text)
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/&/g, " and ")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "section"
  );
}

function escapeAttribute(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function uniqueHeadingId(requestedId, usedIds) {
  const baseId = requestedId || "section";
  let id = baseId;
  let suffix = 2;
  while (usedIds.has(id)) {
    id = `${baseId}-${suffix}`;
    suffix += 1;
  }
  usedIds.add(id);
  return id;
}

export function extractHeadings(html) {
  const headings = [];
  const usedIds = new Set();

  const markedHtml = String(html ?? "").replace(
    /<h2(\s[^>]*)?>([\s\S]*?)<\/h2>/gi,
    (_match, attrs = "", inner) => {
      const text = stripTags(inner).replace(/\s+/g, " ").trim();
      const existingId = attrs.match(
        /\s+id\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/i,
      );
      const requestedId = existingId
        ? existingId[1] ?? existingId[2] ?? existingId[3]
        : slugifyHeading(text);
      const id = uniqueHeadingId(requestedId, usedIds);

      let cleanAttrs = attrs;
      if (existingId) {
        cleanAttrs = cleanAttrs.replace(existingId[0], "");
      }
      cleanAttrs = cleanAttrs.trim() ? ` ${cleanAttrs.trim()}` : "";

      headings.push({ id, text });
      return `<h2${cleanAttrs} id="${escapeAttribute(id)}">${inner}</h2>`;
    },
  );

  return { html: markedHtml, headings };
}

export function estimateReadingTime(html) {
  const text = stripTags(html).replace(/\s+/g, " ").trim();
  const words = text ? text.split(" ").length : 0;
  return `${Math.max(1, Math.ceil(words / 200))} min read`;
}

export function prepareArticle(html) {
  const { html: body, headings } = extractHeadings(html);
  return {
    html: body,
    headings,
    readingTime: estimateReadingTime(html),
  };
}
