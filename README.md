# Reply All Epistle

A static blog for [replyallepistle.com](https://replyallepistle.com). Posts retell Bible stories as fictional reply-all threads, memos, and permit forms. Each one ends with a quotation from the Berean Standard Bible.

The site is [Astro](https://astro.build). It builds to plain HTML, with no database, no accounts, and no tracking scripts. GitHub Actions publishes the `dist/` folder to GitHub Pages.

## Preview locally

```bash
npm install
npm run dev
```

Open the URL Astro prints (usually http://localhost:4321).

```bash
npm test        # checks the email-thread parser
npm run build   # writes the site to dist/
npm run preview # serves dist/ locally
```

## Add a post

1. Create a Markdown file in `src/content/posts/`. The filename is the URL. `ark-ventilation-query.md` becomes `/posts/ark-ventilation-query/`. Use lowercase letters, numbers, and hyphens.
2. Copy the template below. The sample post, `src/content/posts/ark-ventilation-query.md`, is placeholder copy. Edit it or delete it before you point the domain here.
3. Run `npm run dev` and read the thread. `npm test` does not check prose, but the build fails if a header or fence is missing.
4. Commit the file and push to `main`. The deploy workflow publishes it.

```md
---
title: "RE: RE: Ark - Ventilation Query"
date: 2026-12-11
scripture: "Genesis 6:14-16, 22"
bsb: "https://biblehub.com/bsb/genesis/6.htm"
summary: "One or two sentences for the inbox and for link previews."
tags:
  - genesis
  - noah
---

:::email
From: Dale Hargrove <dale.hargrove@floodplain.example>
To: Noah <noah@the-ark.example>
Cc: Filing <filing@floodplain.example>
Subject: Ark - Ventilation Query
Date: 17th of the second month, morning

The message body is Markdown. Leave a blank line between the headers and the body. A single line break stays a line break, so a signature does not run together. A blank line starts a new paragraph.

> Quoted earlier mail is indented like this.
:::

:::email
From: Noah <noah@the-ark.example>
To: Dale Hargrove <dale.hargrove@floodplain.example>
Subject: RE: Ark - Ventilation Query
Date: 17th of the second month, afternoon

A reply. Cc is optional. Stack as many :::email blocks as the thread needs.
:::

## What the text actually says

**14** Paste the Berean Standard Bible verses here. A bold number at the start of a paragraph is styled as a verse number.

**15** The next verse.
```

Frontmatter:

| Field | What it is |
| --- | --- |
| `title` | The inbox subject. Leading `RE:` prefixes are shown in stamp red. |
| `date` | The filing date, `YYYY-MM-DD`. Shown in US English. It does not shift with the reader's time zone. Newest dates are listed first. |
| `scripture` | The reference readers see, such as `Genesis 6:14-16, 22`. |
| `bsb` | The chapter on Bible Hub. The shape is `https://biblehub.com/bsb/<book>/<chapter>.htm`. |
| `summary` | The inbox preview, the RSS description, and the text in a shared link card. |
| `tags` | Short labels on the post. Optional. |

Email headers are `From`, `To`, `Cc`, `Subject`, and `Date`, each on one line. `Cc` can be left out. Put a blank line after the headers, write Markdown, and close the message with a line that is only `:::`.

Anything outside those blocks has to be the closing section, introduced by this heading on its own line:

```md
## What the text actually says
```

That section is rendered on a separate printed page, not as another email. Quote the Berean Standard Bible there. The chapter link comes from `bsb`.

Images, if you need one, go in `public/` and are referenced from Markdown as `/images/name.jpg`.

## Newsletter

`src/components/Newsletter.astro` is a disabled form. It does not collect addresses. When you have an embed from Buttondown or a similar service, replace the contents of that component. Do not add analytics or other tracking scripts.

The form appears on the inbox and on the about page. The about page itself (`src/pages/about.astro`) is placeholder copy.

## Logo

`public/logo.png` is the header mark: the supplied Bible-and-stamp drawing, cropped, with the teal background removed so it sits on the page. `public/logo.jpg` is the original square file, and it is the image used when a link is shared. Replace both if you change the logo. `public/favicon.svg` is a small stand-in for browser tabs.

## Deploy

Pushes to `main` run `.github/workflows/deploy.yml`, which tests, builds, and deploys to GitHub Pages. Pull requests run the same test and build without deploying.

Once, in the GitHub repo:

1. Open **Settings → Pages → Build and deployment**.
2. Set **Source** to **GitHub Actions**.

`public/CNAME` contains `replyallepistle.com`, so the built site asks GitHub Pages to serve that domain. At your DNS host, point the apex at GitHub Pages:

```text
185.199.108.153
185.199.109.153
185.199.110.153
185.199.111.153
```

GitHub Pages will turn on HTTPS after DNS resolves. The site is built with that domain as its canonical URL (`site` in `astro.config.mjs`).

## Colors

Deep teal `#033f4d`, cream `#f8edd6`, stamp red `#b3262b`, muted gold `#b08d5b`. Small gold text uses a darker gold, `#6b4f2a`, so it stays readable on cream.
