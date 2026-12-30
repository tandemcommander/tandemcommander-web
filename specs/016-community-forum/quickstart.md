# Quickstart: validating the community forum links

## Automated

```bash
npm test          # includes tests/community.build.test.js
npm run build     # regenerates public/; fails on a missing translation
```

Expected: all tests pass and `git diff --stat public/` shows only the HTML pages, `css/main.css` and `js/main.js`.

## In the browser (`npm run dev`)

1. `/` and `/cs/`: the four buttons at the top have the same size in a 2 × 2 grid; the community button opens the forum, the bug button GitHub Issues.
2. "Community" / "Komunita" in the menu jumps to the block after the downloads; its button opens the forum, the bug link opens GitHub Issues.
3. `/releases/`, `/privacy/` and their Czech versions: the menu item leads to the block on the home page in the same language; the footer has the forum link under Contact / Kontakt.
4. Widths 320, 360, 859, 999, 1000, 1100 and 1280 px, both themes: no horizontal scrolling caused by the header, the button or the block; no wrapped menu item. Below 1000 px the hamburger menu is used.
5. Network panel: loading any page makes no request to `discourse.group`.
6. Keyboard: Tab reaches every new link and shows the focus outline.

## Outside the website (author)

- The forum's interface is Czech for everyone; consider letting visitors get it in their browser's language.
- Keep "Outbound clicks" off in Google Analytics, otherwise forum clicks would be counted.
