# Contract: Community forum in the pages

`FORUM` = `site.community.forumUrl`, `ISSUES` = `site.github.issuesUrl`.

| Place | Pages | Markup | Leads to |
|---|---|---|---|
| Top of the page | home EN, CS | `.hero-cta`, a 2 × 2 grid of equal `a.btn`: download, source, community, bug report (one column below 520 px) | `#download`, repository, `FORUM`, `ISSUES` |
| Block | home EN, CS | `section#community`, right after `section#download` | see below |
| Header menu | all 6 | `a.nav-link`, last text item, after Download | `#community`; on sub-pages `<lang home>#community` |
| Mobile menu | all 6 | `a.mobile-link`, after Download | same as the header menu |
| Footer | all 6 | `a.footer-link` in the contact column, last | `FORUM` |

```text
section#community.section.section--community
  .community-inner
    div
      h2.section-title.section-title--md   community.title
      p.community-text                     community.text  community.bugQuestion  a[ISSUES] community.bugLink "."
    a.btn.btn--secondary                   community.button → FORUM
```

- Icons are decorative (`aria-hidden`); every link's own text names its target.
- No `target`, no script, no frame, no picture or other file from the forum.
- From 860 px the text and the button sit side by side, below that the button goes under the text.
- The header shows the full menu from 1000 px and the hamburger menu below it. `main.css` and `main.js` must use the same width.
