# Site design

The rules every page of the site follows, so a new page (pricing, refunds) fits the home page without a new design pass. Values live in the code; this note says where, and why.

## Intention

- Two visitors equally: the keyboard-first power user and the person who just loses bookmarks. No jargon, nothing hidden from the expert.
- Sober and precise: the page is nearly colourless, so the demo is the one focal point.
- Fast, trustworthy, made with care. No remote asset (font, script, image), no tracking.

## Where the values are

- Colours, type sizes, spacing scale and the focus ring: the custom properties of `:root` in `src/layouts/Layout.astro`. Use them; a new page adds no colour or size of its own.
- Fonts: `fonts` in `astro.config.ts` (self-hosted files in `src/fonts/`), the fallback faces at the top of `Layout.astro`.
- The fake browser's own surfaces and shadows: the custom properties of `.fake-browser` in `src/components/Demo.astro`.
- Texts: `src/strings/en.ts` and `fr.ts`, every string in both.

## Type

- One family: Atkinson Hyperlegible Next for headlines and text, Atkinson Hyperlegible Mono for labels (point titles, footer, small controls).
- Four sizes only: display, lead, body, small (`--size-*`).
- Text blocks are capped at about 70 characters per line (32 to 34rem). The home page's tagline is the exception on wide screens, where it spans the page under the title.
- The fallback faces are measured on today's headings: when a heading's text changes, check that the swap at load does not move it.

## Colour

- Neutral greys for the ground, the ink and the dim text, in a light and a dark theme.
- The popup's violet appears on the page only as the keyboard focus ring (`--accent`).
- The popup's yellow (`--highlight`) is the page's own accent: the numbers of the home page's points, the 404 page's number and the text selection. Use it sparingly.
- Links are ink and underlined.
- A link that opens a new tab carries an arrow, which slides on hover.

## Space and layout

- One spacing scale (`--space-1` to `--space-7`, 8 to 96 px) and three named gaps: under a title, between blocks, between sections.
- Wide screens: the title and tagline across the page, then the text column beside the demo, stretched to the window's height; narrow screens: one centred column in document order.
- Keep the document order logical: tab order follows it (the home page reorders only through `reading-flow`).

## Themes

- Light and dark follow the system by default; the theme switch in the footer overrides it for the page and the demo's popup together.
- The footer keeps destinations on the left and preferences on the right: language and theme share one pill, so a setting never reads as a link.
- Every new style uses `light-dark()` or the tokens, and is checked in both themes.

## The fake browser

- It shows only what a real browser shows: no invented marker or highlight to point at a result (the badge on the toolbar icon is the extension's own).
- Every control that looks clickable works as in Chrome; one with no honest behaviour (the menu, the padlock) stays drawn and inert.
- It embeds the real popup and settings page: a behaviour the extension does not have is a bug in the demo, not a feature.
- Beside the text, the window is shorter than the popup can grow: a long popup hangs below the window, as in Chrome, and the page keeps room for it above the footer.
- A line above the window says the demo is interactive and what to try; it follows the popup, open or closed, and stays outside the window.
- Below 40rem it gives way to a still picture of the popup (`src/components/PopupPicture.astro`), one per language and theme, captured from the demo by `just site-popup`: recapture it when the popup or the sample bookmarks change.

## Motion

- Nothing moves on its own: no autoplay, no entrance, no effect that follows the pointer.
- The exceptions mirror the browser (the reload's circle), answer a hover (the store buttons' lift, the arrow of a link that opens a new tab) or show that the demo can be used (its hint's icon, and the toolbar icon while the popup is closed, for a few seconds each time the demo comes into sight and once more if it is left untouched, until the visitor uses it); all stop under `prefers-reduced-motion`, and animate only transforms (`translate`, `transform`) and `opacity`.

## Checking a page

- 375 and 1280 px, light and dark, `/` and `/fr/`, Chromium and Firefox.
- Keyboard only: every control reachable, the focus ring visible.
- No horizontal scroll at 375 px.
