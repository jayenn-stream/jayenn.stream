// Jayenn site build. Kept thin on purpose: collect posts, make subject pages, a few filters.
// The site's look lives in src/assets; posts live in src/posts. See README.md.
import { readFile, readdir } from "node:fs/promises";
import { makeOgImages } from "./lib/og.js";
import { writeFonts } from "./lib/fonts.js";
import { slugify, postSlug, tagLine, splitPost, settingFor, fontFamilies, fontLinks } from "./lib/jayenn.js";

const PREVIEW = process.env.PREVIEW === "1"; // private preview links need relative URLs
const POSTS = ["src/posts/*.md", "src/posts/*/index.md"];
const byDateDesc = (a, b) => b.date - a.date;
let builtPosts = [];

export default function (eleventyConfig) {
  // Files copied as they are.
  eleventyConfig.addPassthroughCopy({ "src/assets": "assets" });
  eleventyConfig.addPassthroughCopy({ "src/assets/icons/favicon.ico": "favicon.ico" });
  eleventyConfig.addPassthroughCopy("src/CNAME"); // tells GitHub Pages the domain
  eleventyConfig.addPassthroughCopy("src/posts/*/**/*.{css,js,png,jpg,webp,svg,woff2}"); // designed posts' own files

  // Five spaces (or more) between words = an undecided gap between thoughts.
  eleventyConfig.addPreprocessor("gaps", "md", (data, content) =>
    content.replace(/(?<=\S) {5,}(?=\S)/g, '<span class="gap"> </span>'));

  // Line style: if a post has lines typed one under another, each line shows on its own line, centred.
  eleventyConfig.addPreprocessor("lines", "md", (data, content) => {
    const lines = content.split(/\r?\n/);
    const plain = (l = "") => l.trim() !== "" && !/^\s*([-*+>#|<]\s|<|\d+\.\s|```)/.test(l);
    if (!lines.some((l, i) => plain(l) && plain(lines[i + 1]))) return content;
    return lines.map((l) => (plain(l) ? `<span class="ln">${l.trim()}</span><br>` : l)).join("\n");
  });

  // A draft is not built at all on GitHub (no page, no sitemap entry). With "npm run serve" on your own computer
  // its own page still exists, so you can look at it; it stays out of the feed either way.
  eleventyConfig.addPreprocessor("drafts", "*", (data) => {
    if (data.draft && process.env.ELEVENTY_RUN_MODE === "build") return false;
  });

  // All published posts, newest first.
  eleventyConfig.addCollection("posts", (api) =>
    (builtPosts = api.getFilteredByGlob(POSTS).filter((p) => !p.data.draft).sort(byDateDesc)));

  // Main tags become subjects, each with its posts newest first.
  eleventyConfig.addCollection("subjects", (api) => {
    const map = new Map();
    for (const p of api.getFilteredByGlob(POSTS).filter((p) => !p.data.draft))
      for (const t of p.data.main || []) map.set(t, [...(map.get(t) || []), p]);
    const names = [...map.keys()].sort();
    for (const a of names) for (const b of names)
      if (a < b && b.startsWith(a) && b.length - a.length <= 3)
        console.warn(`[jayenn] near-duplicate subjects: "${a}" / "${b}"`);
    return names.map((name) => ({ name, slug: slugify(name), posts: map.get(name).sort(byDateDesc) }));
  });

  // Filters used in templates.
  eleventyConfig.addFilter("slug", slugify);
  eleventyConfig.addFilter("tagLine", tagLine);
  eleventyConfig.addFilter("splitPost", splitPost);
  eleventyConfig.addFilter("setting", settingFor);
  eleventyConfig.addFilter("fontLinks", (posts) => fontLinks(fontFamilies(posts.map((p) => p.data))));
  eleventyConfig.addFilter("isoDate", (d) => new Date(d).toISOString());
  eleventyConfig.addFilter("shortDate", (d) =>
    new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }));
  // Words a date can be searched by: "16 nov 2026", "november 2026", "2026"…
  eleventyConfig.addFilter("dateWords", (d) => {
    const f = (o) => new Date(d).toLocaleDateString("en-GB", { timeZone: "UTC", ...o }).toLowerCase();
    const [day, mon, month, yr] = [f({ day: "numeric" }), f({ month: "short" }), f({ month: "long" }), f({ year: "numeric" })];
    return `${day} ${mon} ${yr} ${day} ${month} ${yr} ${mon} ${month} ${yr}`;
  });
  // A post's search-result description: its own "description", or its opening words.
  eleventyConfig.addFilter("metaDesc", (html) => {
    const row = String(html).match(/<section class="row"[\s\S]*?<footer/);
    const text = (row ? row[0] : String(html))
      .replace(/<h[1-6][^>]*>[\s\S]*?<\/h[1-6]>/g, " ").replace(/<p class="quote">[\s\S]*?<\/p>/g, " ")
      .replace(/<span class="hint"[\s\S]*?<\/span>/g, " ").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
    return text.length > 155 ? text.slice(0, 155).replace(/\s\S*$/, "") + "…" : text;
  });
  // Feed excerpt when a post isn't split (see splitPost): its own "excerpt", or its first ~200 characters (gaps kept).
  eleventyConfig.addFilter("excerpt", (html, own) => {
    if (own) return own;
    const gap = '<span class="gap"> </span>', mark = "⁣";
    const text = String(html).replaceAll(gap, mark).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
    const cut = text.length > 200 ? text.slice(0, 200).replace(/\s\S*$/, "") + "…" : text;
    return cut.replaceAll(mark, gap);
  });

  // Before each build: every palette's text must be readable (WCAG AA contrast, 4.5:1).
  eleventyConfig.on("eleventy.before", async () => {
    const pals = JSON.parse(await readFile("src/_data/palettes.json", "utf8"));
    const lum = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255)
      .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
      .reduce((s, c, i) => s + c * [0.2126, 0.7152, 0.0722][i], 0);
    const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
    for (const [name, p] of Object.entries(pals)) for (const k of ["fg", "muted", "accent"])
      if (ratio(p[k], p.bg) < 4.5) console.warn(`[jayenn] palette "${name}": ${k} is too faint (${ratio(p[k], p.bg).toFixed(2)}:1, needs 4.5)`);
  });

  // Before each build: warn about invisible characters in posts (zero-width marks, no-break spaces, stray
  // byte-order marks), which AI tools or word processors can leave behind. Warns only; never edits your words.
  const HIDDEN = /[\u00A0\u00AD\u180E\u200B-\u200F\u2028-\u202F\u2060-\u206F\uFEFF\u{E0000}-\u{E007F}]/u;
  const mdFiles = async (dir) => (await readdir(dir, { withFileTypes: true }).catch(() => []))
    .flatMap((e) => e.isDirectory() ? [mdFiles(`${dir}/${e.name}`)] : e.name.endsWith(".md") ? [[`${dir}/${e.name}`]] : [])
    .reduce(async (acc, p) => [...(await acc), ...(await p)], []);
  eleventyConfig.on("eleventy.before", async () => {
    for (const file of await mdFiles("src/posts")) {
      (await readFile(file, "utf8")).split("\n").forEach((line, i) => {
        const m = line.match(new RegExp(HIDDEN.source, "gu"));
        if (m) console.warn(`[jayenn] ${file}:${i + 1} has invisible characters (${[...new Set(m)].map((c) => "U+" + c.codePointAt(0).toString(16).toUpperCase().padStart(4, "0")).join(", ")}). Retype that line, or paste it as plain text.`);
      });
    }
  });

  // After each build: a link preview image for every post, plus one for the site.
  eleventyConfig.on("eleventy.after", async ({ dir }) => {
    const have = await writeFonts(dir.output); // self-hosted fonts → assets/fonts + fonts.css
    for (const p of builtPosts) {
      const f = settingFor(p.data, p.data.palettes).font;
      if (!have.includes(f)) console.warn(`[jayenn] ${p.page.fileSlug}: font "${f}" isn't installed, so it falls back to the frame font.`);
    }
    const items = builtPosts.map((p) => {
      const s = settingFor(p.data, p.data.palettes);
      const text = p.data.cardQuote ? p.data.cardQuote.replace(/<br\s*\/?>/g, "\n") : tagLine(p.data);
      return { slug: postSlug(p.page.fileSlug), text, font: p.data.cardQuote ? "Jost" : s.font, bg: s.bg, fg: s.fg };
    });
    items.push({ slug: "site", text: "Streams of thought\nFor a belief I ought.", font: "Jost", bg: "#1b1d1f", fg: "#eae8e3" });
    await makeOgImages(items, `${dir.output}/og`);
  });

  // Preview builds only: relative links, so the site works inside a private preview link.
  if (PREVIEW) eleventyConfig.addTransform("relative", function (content) {
    if (!(this.page.outputPath || "").endsWith(".html")) return content;
    const up = "../".repeat(this.page.url.split("/").filter(Boolean).length - (this.page.url.endsWith("/") ? 0 : 1));
    return content.replace(/(href|src)="\/(?!\/)([^"#]*)(#[^"]*)?"/g, (m, attr, path, hash = "") =>
      `${attr}="${up}${path === "" || path.endsWith("/") ? path + "index.html" : path}${hash}"`);
  });

  return { dir: { input: "src", output: "_site" }, markdownTemplateEngine: "njk", htmlTemplateEngine: "njk" };
}
