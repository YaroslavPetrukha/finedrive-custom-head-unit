# The site

Static pages, made by one script with no packages to install.

```bash
node site/build.mjs            # writes site/dist
node site/check.mjs            # links, headings, labels, texts
node site/tools/shots.mjs      # screenshots, needs Playwright
```

- Texts: `content/`. Short labels: `site/strings/`. Look: `site/src/`. Page parts: `site/lib/`.
- Address, folder and the switch for search engines: `site/config.json`, only there. Links in `README.md` follow it at the next build; in texts write `{{repo}}`. With `published: false` every page asks search engines to stay away.
- Photos and films: `site/media.json`. A missing file leaves no gap: its place is not drawn.
- After changing Korean text run `site/tools/fonts.sh FOLDER`, then `site/tools/fonts.sh --check`. The first screens are drawn by `site/tools/prerender-hero.mjs`; run it after changing `demo/`.
- Nothing here publishes the site. That is a separate decision of the owner.
