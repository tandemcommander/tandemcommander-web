# Contract: "What's new" section markup (home page, both languages)

Replaces the structure of specs/012-whats-new-showcase/contracts/showcase-ui.md where they differ.

```text
section#new.section.band.section--roomy
  .section-head            kicker · title · lead (whatsNew.lead, reworded)
  .whats-new-current       "Version 0.5.0 · <date>" + summary of the current main release
  .showcase[data-showcase] (only if featured or other is non-empty)
    article.showcase-block#<anchor>        one per featured item, list order
      .showcase-text
        .showcase-head   h3.showcase-title + a.version-chip.version-chip--link[.version-chip--new]
                         ("0.5.0" → <lang>/releases/#v0.5.0; after the title, wraps below it)
        p.showcase-body
      .gallery-shots (galleryShots macro, wide)          picture, opens in PhotoSwipe
    section.showcase-more                                 (only if other is non-empty)
      h3.showcase-more-title   whatsNew.more ("More novelties" / "Další novinky")
      ul.showcase-list > li.showcase-item#<anchor>        one per other item, list order
        span.showcase-head(--item) > strong.showcase-item-title + a.version-chip…
        span.showcase-item-text  ["See it →" - only if no panel/earlier item shows that picture]
  .release-shots--home     screenshots of the current main release (unchanged)
  p.showcase-history       "All releases →" (unchanged)
```

- **Chip**: text = bare version; `aria-label` = `whatsNew.versionLabel` with `{version}`;
  `--new` (accent) when the item belongs to the current main release.
- **Anchors**: `new-<id>` (current main release), `new-<version>-<id>` (older).
- **Viewer**: `[data-showcase]` is one PhotoSwipe set (panels + "See it" links); chips are plain
  links and never open the viewer. The viewer shows the novelty's title and text, never the
  scene's caption (author's correction, 2026-12-25).
- **Retired**: `.showcase-lead`, `whatsNew.leadCta`, `whatsNew.alsoIn`, the 3-panel cap.
- **Layout**: panels as in spec 012 (text left, gallery-sized picture right, stacked < 860 px); no
  scroll box, no horizontal scroll at 360 px.
