# jayenn.stream

Streams of thought, published as a quiet, one-post-per-screen site. Plain Markdown in, plain HTML out, built with [Eleventy](https://www.11ty.dev/).

**To post:** write it, get a header from the AI, make the file, upload it. The steps are below.

## Writing a stream of thought

Type it as it comes. There are two styles, and the site picks one from how you typed. You don't set anything in the header.

**Line style** (one clause per line)

- Press return for each new clause, wherever you feel the break.
- The site shows each line on its own, centred. A long line wraps, with its two parts kept closer together than separate lines.
- A blank line starts a new group.
- The first screen shows the opening lines (up to 8), ending on a sentence where it can. Swiping across shows the rest.

**Paragraph style** (running text)

- Write in paragraphs, with a blank line between them and no returns inside one.
- The text reads left-aligned. The first screen shows the opening, cut at the end of a sentence.

**In either style**

- Five spaces between words make a gap. Five dots stay as written.
- A single return anywhere in a post turns the whole post into line style.
- Starting a line with `- `, `> `, `# ` or `1. ` makes a list, quotation or heading, not an ordinary line.
- A ↓ on the right shows readers that a long post carries on down.

## Posting, step by step

### 1. Ask the AI for a header

Open **jayenn.stream/post-prompt/** (bookmark it on your phone and Mac) and tap **Copy prompt**. Paste it into your chatbot, then paste your writing underneath. Your current subjects and secondary tags are already in the prompt, so it reuses them.

The prompt's text lives in `src/post-prompt.njk`, if you ever want to change it.

### 2. Confirm or edit

Tell the AI which title you want and any tag changes. Ask for the header again if you changed a lot.

### 3. Make the file

1. In `docs/`, open `post-template.md`, copy it, and name the copy with the file name the AI gave you.
2. Replace the header with the agreed one.
3. Paste your own writing under the second `---`, keeping your line breaks (see "Writing a stream of thought" above).

### 4. Publish

On GitHub open `src` → `posts` → **Add file** → **Upload files** (or **Create new file** and paste), then **Commit changes**. The **Actions** tab shows a green tick in about a minute. A red cross means a mistake in the file: open the run and read the error, or send it to the chatbot. A `[jayenn]` warning about invisible characters in the log means: retype that line.

### 5. Check

Open jayenn.stream and force-refresh. The post should be first in the feed. Swipe or tap to open it: the tags and date are at the end.

## Changing a post later

- **Change a post:** open its file in `src/posts/`, click the pencil, edit, commit. Give it today's `date` to move it to the top; a typo fix can keep the old date.
- **Hide a post:** add `draft: true` under the date. Delete the line to publish.
- **Whole file from the AI instead:** after the title and tags are agreed, say: "Now output the whole file, my writing copied exactly: every line break and blank line, every run of five spaces between words, every five dots, and all my punctuation and capitalisation unchanged." Read it through afterwards; the build can't tell you if a word was changed.
- **Font, colours, excerpt:** see "The post header" below. To try different colours and font, add `shuffle: 1` (then 2, 3…).

## The post header

Name the file `YYYY-MM-DD-a-few-words.md`. The words after the date become its address: `jayenn.stream/posts/a-few-words/`.

```markdown
---
date: 2026-12-01
main: [time]
secondary: [attention, running, an island analogy]
font: Jost
---
The writing starts here.     A five-space gap before an undecided next thought.
```

| Field | What it does | Needed? |
|---|---|---|
| `date` | When the thought took this form. Decides its place in the feed (newest first). | Yes |
| `main` | Broad subjects, one to three. Each one gets a place in Subjects. | Yes (at least one) |
| `secondary` | Finer threads, as many as help searching. Shown faintly at the end of the post; searchable. | Optional |
| `title` | The heading: what you regard as the post's ultimate points. Write one, or several separated by semicolons (`a; b` shows as "A · B"). Each part gets a capital first letter automatically. Commas in a title stay commas. Without a separator the site can't tell where one title ends, so it stays as one. Without one, the heading falls back to the tag line ("On time, attention, running…"). | Recommended |
| `font` | Any installed font (see "Adding to the pool" below). Blank = picked for you. | Optional |
| `colours` | Leave it out to have colours generated (see "Colours" below). Or a palette name from `palettes.json`, or your own. | Optional |
| `shuffle` | A number. Change it (1, 2, 3…) to draw different colours, and a different font if `font` is blank. | Optional |
| `excerpt` | The words shown on the feed screen. Blank = the post's first lines. | Optional |
| `draft: true` | Keeps the post off the site. | Optional |

**Your own colours** instead of a palette name:

```yaml
colours: { bg: "#20252b", fg: "#f2efe8", muted: "#a8b0b8", accent: "#d9b77e" }
```

The build warns you if any text would be too faint to read.

**Tags:** keep them lowercase and singular ("habit", not "Habits"). The build warns about near-duplicates like "run" / "running".

## Colours

Leave `colours` out and the post's colours are generated. You don't choose or store anything.

**Where they come from.** Only the words in the file name, after the date: `2026-12-22-nature-of-objects.md` gives `nature-of-objects`. Those words are turned into a number that picks the colours, so the same words always give the same colours. Changing the date or the writing changes nothing. Changing the words would change the colours, but also the post's address, so to get new colours use `shuffle: 1` instead.

**The anchor.** The background is drawn first: any hue (red, yellow, green, blue and everything between) and any nuance (any mix of hue, white and black). Everything else is a relative of it: similar, but clearly different.

- **Text:** either keeps the background's hue, or takes another hue (nearer ones more often) with a similar chromaticness. Its blackness moves until it reads.
- **Bottom bar:** part of the way from the background to the text.
- **Reading line and dew:** the text's hue, at their own strength.

**Reading comes first.** Text is at least 4.5:1 against the background (the standard web minimum, WCAG AA). Where a drawn background is too middling for text to read comfortably, it is made a little lighter or darker.

These are an approximation in the style of NCS (the Natural Colour System), not its official colours. The rules are in `lib/colours.js`.

**The reading line.** A line sits on top of the bottom bar, with a small dew drop that rests at the left on the feed and travels along as you read a post. It wobbles briefly as it settles. It moves without the wobble for readers who have asked their device for less motion.

## Formatting inside a post

Plain Markdown works: `*italic*`, `**bold**`, `[link text](https://address)`, a blank line for a new paragraph, `> ` at the start of a line for a quotation, `- ` for a list, `## ` for a heading. A single return starts a new line and puts the post in line style. Most posts need none of it. Italics are a slanted version of the post's own font, not a true italic face.

**Invisible characters.** The build checks every post for zero-width marks, no-break spaces and similar. If it finds any, the build log shows a line starting `[jayenn] src/posts/…` with the file, the line number and the character codes. (On GitHub: **Actions** tab → the latest run → **build** → the **Run npm run build** step.) It only warns; it never edits your words. To fix a flagged line, retype it, or paste it as plain text.

## A designed post (scrollytelling or custom)

Make a folder instead of a file: `src/posts/2026-12-09-tide-pool/` with an `index.md` (same header as above) plus any `style.css`, `scene.js`, images. The frame (bar, swipe, footer) wraps it automatically, and its files only load on that post. Ask an AI to design it inside that folder; it should read `AGENTS.md` first.

## The folders

```
jayenn.stream/
├── src/                     ← everything the site is made from
│   ├── posts/               ← YOUR WRITING. One file per post (or one folder for a designed post)
│   │   ├── 2026-11-16-here.md          the Here? post (motto + what the site is)
│   │   ├── 2026-12-01-on-time.md       a plain post
│   │   ├── 2026-12-09-tide-pool/       a designed post: its own folder
│   │   │   ├── index.md                    the writing and header
│   │   │   ├── style.css                   its own look
│   │   │   └── scene.js                    its own effects
│   │   └── posts.11tydata.js           settings shared by all posts (leave alone)
│   ├── _data/
│   │   ├── palettes.json    ← named colour sets posts can use (add your own here)
│   │   └── site.json        ← site name, address, description
│   ├── _includes/           ← page templates (the frame)
│   │   ├── base.njk             every page: head, SEO, fonts, bottom bar
│   │   ├── row.njk              one screen in the feed + the swiped-in post
│   │   ├── post.njk             a post's own page
│   │   └── footer.njk           the end of a post: tags, date, share
│   ├── assets/
│   │   ├── site.css         ← the whole look of the frame
│   │   ├── site.js          ← small extras: swipe, bar colours, keys, search
│   │   └── icons/           ← j.s icons
│   ├── index.njk            the feed (home)
│   ├── subjects.njk         the Subjects page: search, Subjects / Titles
│   ├── subject.njk          one feed per subject
│   ├── post-prompt.njk      the private page with the Copy prompt button (jayenn.stream/post-prompt/)
│   ├── 404.njk              "No words here."
│   └── feed.njk, sitemap.njk, robots.njk, webmanifest.njk   made automatically
├── lib/
│   ├── jayenn.js            shared rules: settings, headings, fonts, the card/continuation split
│   ├── colours.js           generates each post's colours
│   ├── fonts.js             self-hosted fonts: copies files, writes assets/fonts.css
│   └── og.js                makes the link-preview images
├── docs/
│   ├── design.md            the design decisions and why
│   └── post-template.md     copy this to start a post
├── eleventy.config.js       the build: collects posts, makes subjects, checks contrast and invisible characters
├── README.md                how to write, post and change the site
├── AGENTS.md                instructions for any AI working on the site
└── _site/                   the finished website (made by the build; never edit)
```

You'll mostly only ever touch **`src/posts/`**.

## Adding to the pool

- **A palette:** add an entry to `src/_data/palettes.json` with `bg`, `fg`, `muted`, `accent`. Use it in any post with `colours: yourname`.
- **A font:** fonts are served from the site itself (nothing is fetched from Google). To add one, install it once with `npm i @fontsource/font-name` (e.g. `@fontsource/lora`), commit the updated `package.json` and `package-lock.json`, then name it in a post. The build warns if a post names a font that isn't installed.

## Running it on your own computer (optional)

```bash
npm install        # once
npm run serve      # live preview at http://localhost:8080
npm run build      # makes the finished site in _site/
```

## Working with an AI chatbot

Give the chatbot this briefing, then the few files the job touches (see below). Always ask for complete replacement files and only the ones that change.

> You're helping me edit my personal static website, jayenn.stream, built with Eleventy and hosted on GitHub Pages. Read `AGENTS.md`, `README.md` and `docs/design.md` first (pasted below, or at github.com/jayenn-stream/jayenn.stream). They explain the rules and the decisions already made; don't undo them. Describe the change and ask before building anything large. Then give me complete replacement files, only the ones that change, with paths. Don't add dependencies or change the build. Keep text contrast at WCAG AA and keep the site working without JavaScript. I'll upload the files on GitHub and check the build.

Which files to give it:

| Change | Files |
|---|---|
| Looks (colours, spacing, type) | `src/assets/site.css` |
| Behaviour (swipe, bar, search) | `src/assets/site.js`, `src/assets/site.css` |
| Layout of a page | `src/_includes/*.njk`, the page's `src/*.njk`, `src/assets/site.css` |
| A post | the post's `.md` file |

After uploading, check the Actions tab for a green tick, then force-refresh your phone: browsers cache CSS for a few minutes. To undo a change, open the commit in the repo's History and revert it.

## Publishing

Saving to the `main` branch on GitHub triggers a build and publishes to jayenn.stream (GitHub Pages). Nothing else to do.
