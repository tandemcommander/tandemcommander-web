# Data Model: Community Forum on the Website

No runtime data. Two kinds of committed content:

## Shared value - `src/_data/site.json`

| Field | Value | Rule |
|---|---|---|
| `community.forumUrl` | `https://tandemcommander.discourse.group/` | the only place in `src/` where the address is written |

## Texts - `src/_data/i18n/{en,cs}.json`

| Key | English | Czech |
|---|---|---|
| `nav.community` | Community | Komunita |
| `hero.ctaCommunity` | Community - discussion forum | Komunita - diskusní fórum |
| `hero.ctaReportBug` | Report a bug | Nahlásit chybu |
| `community.title` | The Tandem Commander community. | Komunita Tandem Commanderu. |
| `community.text` | Tandem Commander has a community forum … Anyone can read it. | Tandem Commander má diskusní fórum … Číst ho může každý. |
| `community.bugQuestion` | Found a bug? | Našli jste chybu? |
| `community.bugLink` | Please report it on GitHub | Nahlaste ji prosím na GitHubu |
| `community.button` | Open the forum | Otevřít fórum |
| `footer.linkForum` | Community forum | Diskusní fórum |

Full wording: spec, "Approved texts". Both catalogs must have the same keys and no empty value; the build fails otherwise.
