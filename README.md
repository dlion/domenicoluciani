Domenico Luciani — Blog
================================

This repository contains my personal blog built with Jekyll (GitHub Pages compatible). It includes a few custom UX features (code toolbar, callouts, mermaid, tag chips, authorship link, pretty RSS, About page with map/timeline) on top of a simple layout.

Use this document as the single place to remember how to configure, write, and publish content.

Quick Start
-----------

- Local run
  - Install Ruby + Bundler, then:
    - `bundle install`
    - `bundle exec jekyll serve`
  - Visit `http://127.0.0.1:4000/` (respects `baseurl` in `_config.yml`).
- Create a new post
  - See the “Post Template” section for a copy‑paste front matter.
- Deploy
  - Push to the default branch on GitHub. The site is GitHub Pages compatible.
  - Optional automation: `.github/workflows/sync-bsky-notes.yml` can import daily notes from Bluesky into `_data/notes.yml` and commit them.

Repository Layout
-----------------

- `_posts/` — dated posts, Markdown + front matter
- `_layouts/` — page layouts (`default`, `post`, `page`)
- `_includes/` — small HTML fragments (related posts, authorship link, etc.)
- `assets/` — CSS/JS/images/fonts
  - `assets/css/main.css` — shared styles. Home, posts, article maps and directory views load their own CSS when present
  - `assets/css/about.css` — styles scoped to the About page (loaded via `extra_css`)
  - `assets/js/main.js` — mobile navigation, in-page scrolling, reading progress and ad loading
  - `assets/js/reading.js` — heading links and footnote labels
  - `assets/js/code.js` — code toolbar on highlighted blocks
  - `assets/js/diagrams.js` — Mermaid rendering and theme changes
  - `assets/js/tags.js` — topic filtering and history navigation
  - `assets/js/about.js` — Leaflet world map for About page (loaded via `extra_js`)
  - `assets/images/` — site images (covers, posts, profile, badges)
- `feed.xml` + `assets/rss.xsl` — valid RSS with a human‑friendly browser view
- `about.md`, `now.md`, `projects.md`, … — site pages

`_config.yml` Reference
-----------------------

Top‑level
- `title` — site title
- `description` — used in `<meta>` and RSS
- `url`, `baseurl` — domain and path (for project sites). Locally the site will be at `http://127.0.0.1:4000/baseurl/`.

Author & social
- `author` — your name
- `author_avatar` — path or absolute URL to the profile image used on posts
- `links` — list of social links (label, url, rel)

Navigation
- `nav` — header links (`title`, `url`) — the active link is automatically highlighted

Writing & build
- `markdown: kramdown` — Markdown engine
- `highlighter: rouge` — code highlighter
- `kramdown.syntax_highlighter_opts.block.line_numbers` — line numbers on code blocks (can be overridden per block)
- `permalink` — pretty URL pattern for posts
- `timezone`, `paginate`, `paginate_path` — self‑explanatory
- `plugins` — GitHub Pages‑compatible plugins already enabled
- `defaults` — default front matter for posts (layout, lang, tags)
- `exclude` / `include` — build include/exclude lists

Homepage hero (optional)
- `hero.image` — URL to hero background image (local or remote)
- `hero.kicker`, `hero.title`, `hero.subtext` — texts visible on the homepage
- `hero.cta_label`, `hero.cta_url` — CTA button/link


About page configuration (`about.*`)
- `about.tagline` — short sentence below your name
- `about.location` — e.g., `Málaga, ES (remote)`
- `about.avatar_pos` — default `object-position` for the avatar (e.g., `50% 50%`)

Structured content now lives under `_data/` so it can be shared across pages:
- `_data/about_photos.yml` — array of images for the photo strip (each item supports `src`, `alt`, `pos`)
- `_data/about_experience.yml` — array of jobs rendered in the Experience timeline
  - `org`, `role`, `from`, `to`, `url`, `summary` as before (use `present` for current roles)
- `_data/about_places.yml` — array of places for the Leaflet world map
  - `name`, `country` (2-letter code), `lat`, `lon`
  - `kind` — one of `living`, `lived`, `visited`

Page Front Matter Options
-------------------------

Common page fields (e.g., `about.md`, `now.md`, `projects.md`)
- `layout` — `page` or `default` (use `page` to get the page header)
- `title` — page title
- `description` — optional subtitle under the page title (used by SEO too)
- `permalink` — fixed URL (useful for top‑level pages)
- `extra_css` — list of CSS files (no extension) from `assets/css/` to load only on this page
- `cdn_css`, `cdn_js` — list of absolute URLs to load CSS/JS from CDNs (used by the About page for Leaflet)
- `extra_js` — list of JS files (no extension) from `assets/js/` to load only on this page
- `hide_progress` — set to `true` to hide the reading progress bar on that page

About page specific
- The About page (`about.md`) already sets `extra_css: [about]`, and for the map it sets `cdn_css: [leaflet.css]`, `cdn_js: [leaflet.js]`, `extra_js: [about]`.

Post Front Matter Options
-------------------------

Minimal post template

```yaml
---
layout: post
title: "Post title"
description: "Short teaser used in lists and RSS"
# Optional hero image (local or remote). You can use either field:
cover: "/assets/images/covers/example.jpg"  # or
image: "https://images.pexels.com/photos/…/pexels-photo.jpeg"
# Optional
image_alt: "Accessible alt"
image_caption: "Optional caption under the hero"
tags: [engineering]
# Publish controls
date: 2025-05-12 10:00:00   # optional; default is the date in the filename
published: true             # set to false to keep it out of the site even if pushed
# Optional discuss links
hn_url: "https://news.ycombinator.com/item?id=…"
reddit_url: "https://www.reddit.com/r/…/comments/…"
# If you update the article later
updated: 2025-05-10
---
```

Notes
- Hero image: local paths are resolved via `relative_url`. Remote Unsplash/Pexels images get automatic `srcset` for responsive loading.
- The post footer will show:
  - Tags (as hashtag links)
  - Discuss links (HN/Reddit) if defined
  - Share links
  - A “Subscribe via RSS” link
  - The authorship link and Ko-fi link
- Reading time and date are automatically computed.

Drafting and publishing articles
--------------------------------

Run these commands from the repository root. **You can go straight to `publish`.** It runs the same validation as `check` before moving the draft. If validation fails, fix the reported errors in the draft and run `publish` again.

### Create and preview a draft

Only the title is required to create a draft. You can also pass `--description`, `--tags` and `--cover /assets/images/covers/example.jpg`.

```sh
scripts/new-post.sh "CI/CD & observability" --description "Tracing a release" --tags ci,go
```

Write the article in `_drafts/ci-cd-observability.md`. To preview it locally, run the following command and open [localhost:4000](http://localhost:4000/). Stop the server with Ctrl+C when finished.

```sh
bundle exec jekyll serve --drafts --host 127.0.0.1 --livereload
```

### Publish when ready

```sh
ruby scripts/post.rb publish _drafts/ci-cd-observability.md
```

On success, the script moves the draft to `_posts/YYYY-MM-DD-ci-cd-observability.md` and prints the path. Review and commit the post and its assets, then push to `gh-pages` to deploy. The script runs no Git commands.

### Optional dry run

Use `check` while editing to see validation errors or confirm the destination path without changing any files.

```sh
ruby scripts/post.rb check _drafts/ci-cd-observability.md
```

Both commands check that the draft has valid YAML, `layout: post`, a title, a description, a nonempty list of tags and a body. They reject drafts marked `published: false` or `draft: true`, missing local covers under `assets/` and existing destination files. Remote cover URLs are checked for format only.

### Choose a publication date

Both commands default to today's date in Madrid. Append `YYYY-MM-DD` to either command to choose another date. If the front matter includes `date`, its calendar day must match the chosen date.

```sh
ruby scripts/post.rb check _drafts/ci-cd-observability.md 2027-01-15
```

For a future post, trigger a new build on or after the publication time. Setting the date alone does not schedule a build.

Short dated pages
-----------------
For short entries in `_posts/`, set `layout: page` and choose a `kind` from `_data/page_kinds.yml`.
The kind controls the label and illustration. It defaults to `personal`. Existing tags and URLs are independent.
An optional `cover` appears alongside the title. The opening paragraph is the lead, so keep `description` for metadata.
Standalone pages and monthly bookmarks keep their regular layout.

Writing Features
----------------

### 1) Code blocks (Rouge)
- Use triple backticks with a language:
  ```go
  func main() { println("hi") }
  ```
- Line numbers are enabled globally. To disable them for a specific block you can wrap code in backticks without a language or set site‑wide in `_config.yml`.
- The site adds a code toolbar with:
  - Language label
  - Collapse/expand toggle
  - Copy button

### 2) Callouts
Styled admonitions via Markdown blockquotes + Kramdown attribute list:
```
> **Tip — Title**
> Body text here.
{: .callout .info}
```
Available variants: `.info`, `.warn`, `.error`, `.success`.

### 3) Headings anchors
`h2`/`h3`/`h4` get an inline link icon. Clicking a heading (or the icon) copies/scrolls to the anchored section.

### 4) External media
Use a standalone include with blank lines around it. The original link works in RSS and without JavaScript. The browser only contacts the provider when the reader opens the preview.

    {% include embed.html provider="YouTube" id="Gq0UuH5bqmA" title="ItalianCoders" %}

Other providers are Instagram (post shortcode), Credly (badge UUID) and asciinema (recording ID). For tweets, quote the text and link to the original.

### 5) Mermaid diagrams
- Use a fenced code block labelled `mermaid`:
  ```mermaid
  flowchart TD
    A --> B
  ```
- They are converted on the client and re‑rendered when switching theme (light/dark).

### 6) Images

Push original images and content to `gh-pages`. [GitHub Actions](_docs/pages.md) generates responsive WebP files before Jekyll builds the site. Leave `assets/previews/` and `_data/previews.json` out of Git. The gallery uses 480 and 900 pixel crops and opens the full web image in the viewer.

Local previews are optional. Run `ruby scripts/prepare-images.rb` with Ruby 3.4 and ImageMagick 7 to refresh them after changing images. New paths fall back to originals when no preview is available.

- Place post images under `assets/images/posts/` and reference them with Liquid so `baseurl` is respected:
  `![alt]({{ '/assets/images/posts/my.png' | relative_url }})`
- The hero image accepts local or remote paths (see front matter above).

Tags System
-----------
- Post footer shows tags as pills (links to the Tags page filtered by `?t=slug`).
- `tags.md` renders a chips row (All + individual tags). Clicking a chip filters sections. `?t=slug` selects the initial tag.

Pretty RSS (Browser View)
------------------------
- `feed.xml` is a standard RSS 2.0 feed readable by any reader.
- Browsers will apply `assets/rss.xsl` and render a minimal, light‑themed list with title, date and description, plus subscription links (Feedly, Inoreader, NewsBlur, Follow, direct RSS/source).

Post footer
-----------
- Posts use plain links for Ko-fi and the human authorship attribution. Edit `_includes/kofi-button.html` and `_includes/human-badge.html` to change them.

About Page — Special Features
-----------------------------
- Avatar + bio area (two‑column on small screens and up).
- Photo strip (1/2/3 columns responsive). Each image supports an optional `pos` to adjust the crop.
- Experience timeline: shows all entries defined in `_data/about_experience.yml`.
- World map (Leaflet) of places sourced from `_data/about_places.yml`.
  - `kind: living` shows a larger pulsing marker.
  - `kind: lived` shows a larger amber marker.
  - `kind: visited` shows a blue marker.
  - The map loads near the viewport. MapLibre GL Leaflet draws OpenFreeMap Positron or Dark with the site theme. OpenStreetMap raster tiles are the fallback when WebGL 2 or the vector renderer is unavailable.
  - City and country searches filter the list and map together. Photo links appear for place names found in the photo location metadata.

Post Template (Copy‑Paste)
-------------------------

```markdown
---
layout: post
title: "My Post"
description: "Why it matters"
cover: "/assets/images/covers/example.jpg"  # or `image: <https url>`
image_alt: "Descriptive alt"
image_caption: "Optional caption"
tags: [engineering]
hn_url: ""
reddit_url: ""
updated: 2025-05-10
---

Intro paragraph…

> **Tip — Keep it small**
> Small callouts are nice.
{: .callout .info}

```go
package main
func main() { println("hello") }
```

```mermaid
flowchart LR
  A --> B
```
```

Tips & Conventions
------------------
- Prefer local images in `assets/images/covers` and `assets/images/posts` to avoid remote breakage. For Unsplash/Pexels covers, the layout adds a responsive `srcset`.
- Use meaningful `description` for better SEO and for the RSS.
- Use 1–3 tags per post (macro tags are better than many micro‑tags).
- If a page needs custom styling/JS (e.g., About), use `extra_css`, `extra_js`, `cdn_css`, `cdn_js` in the page’s front matter.

Troubleshooting
---------------
- “Image paths broken locally” — remember to wrap paths with `{{ '…' | relative_url }}` in Markdown.
- “Mermaid renders as text after theme switch” — handled automatically; ensure the fenced block uses `mermaid`.
- Clean build: `bundle exec jekyll clean && bundle exec jekyll serve`.

Local checks
------------

Run `JEKYLL_ENV=production bundle exec jekyll build`, then `bundle exec ruby tests/site.rb` and `node tests/search.cjs`. Each manual entry in `_data/notes.yml` needs a unique immutable slug in `id`. Keep that ID when changing dates. For new local covers add the actual pixel dimensions to `_data/cover_sizes.yml`; unknown sizes are omitted. External images can set both social_image_width and social_image_height.

Bluesky Notes Sync
------------------
- Script: `scripts/sync_bsky_notes.rb`
- Workflow: `.github/workflows/sync-bsky-notes.yml`
- Expected posting pattern: include `#notes` in each Bluesky post you want imported.
- Mood mapping (first hashtag after `#notes`): `#updates -> 🌱`, `#ideas -> 💭`, `#reminder -> ✍️` (fallback: `🌱`).
- All hashtags except `#notes` are added to `tags`.
- Image embeds in Bluesky posts are appended to note content as Markdown images.
- Reruns are idempotent: existing `bsky-*` notes are updated in place (same post id) instead of duplicated.
- Daily window defaults to “yesterday” in `TARGET_TIMEZONE` (workflow default: `Europe/Madrid`).
- Useful env vars:
  - `BLUESKY_HANDLE` (required)
  - `TARGET_TIMEZONE` (optional, default `UTC`)
  - `REQUIRED_TAG` (optional, default `notes`)
  - `SYNC_DATE` (optional manual backfill, format `YYYY-MM-DD`)
  - `DRY_RUN=1` (optional, fetch/transform without writing `_data/notes.yml`)
- Optional repository secret:
  - `GH_PAGES_TOKEN` (PAT used for `git push` so downstream workflows, including Pages workflows, can be triggered reliably)

License & Notes
---------------
- The source of the blog is yours. Third‑party libraries used: Leaflet, MapLibre GL JS and MapLibre GL Leaflet (CDN) for the map and Mermaid (CDN) for diagrams. The RSS view uses a small XSLT bundled in the repo.

---
This README is intentionally thorough so you can quickly recall how to use every feature without digging through templates.

### Pre-deployment layout checks

After building, serve `_site` on 127.0.0.1:4000. With Google Chrome installed, run:

```sh
layout_dir=$(mktemp -d)
npm install --prefix "$layout_dir" --ignore-scripts playwright-core@1.66.0
NODE_PATH="$layout_dir/node_modules" node tests/layout.cjs
```

The Pages build checks three widths, heading visibility, the fallback for the embedded tweet,
filter resets, photo history and clipboard feedback. The test blocks external requests.
The live social widget still needs a browser check when its provider changes.

### Weekly external link check

In GitHub Actions, open **Check external links** and select **Run workflow** to check immediately. It also runs on Mondays at 05:23 UTC and when the checker changes. Open the run summary or download the external-links artifact within 30 days.

The report groups outbound links by generated page. Ignore the link-sources prefix when locating the page. Share actions, internal URLs and fragments are excluded. Responses 401, 403 and 429 are inconclusive and ignored. Confirm failures manually before editing historical content. This job is independent of Pages.
