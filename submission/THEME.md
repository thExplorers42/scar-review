# Theme: Same Fault

The app is built with Forge UI Kit, so it wears the Atlassian Design System's light theme. Diagrams, gallery images, slides and film cards
use the same values. They come from the tokens the screens use (`@atlaskit/tokens`, light theme); the machine-readable copy is
[`tools/theme/tokens.json`](../tools/theme/tokens.json).

## Colours

| Use | Hex | Token |
|---|---|---|
| Background | `#FFFFFF` | `elevation.surface` |
| Grouping area | `#F8F8F8` | `elevation.surface.sunken` |
| Text, headings | `#292A2E` | `color.text` |
| Second line | `#505258` | `color.text.subtle` |
| Small print | `#6B6E76` | `color.text.subtlest` |
| Card border | `#DDDEDD` | `color.border` (`#0B120E24`) on white |
| Lines, arrows, plain boxes | `#7D818A` | `color.border.bold` |
| Primary button, links | `#1868DB` | `color.background.brand.bold`, `color.link` |

Status colours mean the same thing everywhere as the status label in the panel:

| Meaning | Fill | Border | Text |
|---|---|---|---|
| The app at work: Reviewing, Watching | `#E9F2FE` | `#357DE8` | `#1558BC` |
| Something to do: Questions to send | `#FFF5DB` | `#E06C00` | `#9E4C00` |
| It came back: Repeat found | `#FFECEB` | `#E2483D` | `#AE2E24` |
| Good: Ready to decide, Closed as effective | `#EFFFD6` | `#6A9A23` | `#4C6B1F` |
| Someone else's turn: Waiting for supplier, Rest promised | `#FFFFFF` | `#7D818A` | `#292A2E` |

## Type and shape

- **Font:** Atlassian Sans, as in Jira. Fallbacks: the system font, Segoe UI, Helvetica Neue, Arial. Headings weight 653, body 400.
- **Corners:** 6 px on boxes and cards, 4 px on labels. **Borders:** 1 px. **Spacing:** steps of 8 px.

## Do and don't

- **Do** use white backgrounds, left-aligned text, and one status colour per idea. Write a label as the panel writes it.
- **Don't** use gradients, shadows on diagrams, navy backgrounds, a second accent colour, or red for anything but a repeat or an error.
- **Don't** recolour or retouch a real screenshot. Only the frame around it follows this page.

## Where it's applied

- **Mermaid** in README, ARCHITECTURE and DEVPOST, and every diagram PNG and SVG: `node tools/theme/diagrams.mjs <mmdc>`. The `.mmd` files
  are the source; the script keeps the Markdown copies the same. Mermaid ignores a theme value with a hyphen, so its font list has no
  `sans-serif`.
- **Film cards:** `tools/theme/cards.html` → `submission/cards/open.png` and `end.png` (1920 × 1080).
- **Gallery images:** white frame, heading in `#292A2E`, second line in `#505258`, small print in `#6B6E76`.
  Source: `tools/theme/gallery.html` → `submission/devpost/gallery-1` to `gallery-4` and `diagram-how-it-works` (1400 px wide), from production 2.14.0 screenshots.
