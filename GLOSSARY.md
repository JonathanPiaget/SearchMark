# SearchMark

A browser extension that works directly on the browser's native bookmarks: save the current tab into a folder found by typing its name, search bookmarks, and save for later in one keystroke. Nothing is stored outside the browser's bookmark tree and extension storage.

## Language

### Bookmark tree

**Bookmark**:
A node of the browser's bookmark tree that has a URL.
_Avoid_: link, item, entry

**Folder**:
A node of the browser's bookmark tree without a URL. Folders contain bookmarks and other folders.
_Avoid_: directory, parent, node

**Bookmark toolbar**:
The browser's built-in folder shown as the toolbar: "Bookmarks Bar" in Chrome, "Bookmarks Toolbar" in Firefox. It is where the See Later folder is created by default.
_Avoid_: bookmarks bar, toolbar folder, root folder

**Path**:
The titles of a folder's ancestors and of the folder itself, joined with " > ", starting at a child of the bookmark toolbar's level. A bookmark's path is the path of the folder that holds it.
_Avoid_: parentPath, folderPath, breadcrumb, location

**Address**:
A bookmark's URL without its scheme, `www.`, query and fragment, e.g. `github.com/vuejs/core/issues`. Search compares it as the result shows it, not percent-decoded. A URL without `scheme://` (`javascript:`, `data:`) has no address.
_Avoid_: domain, host, site, link

### Saving

**Current tab**:
The active tab of the current browser window. It is what the Save view pre-fills and what Quick Save saves.
_Avoid_: current page, active tab

**Quick Save**:
Saving the current tab into the See Later folder with no further input, from the popup button or the `Ctrl/Cmd+Shift+B` command.
_Avoid_: save for later, one-key save, see later action

**See Later folder**:
The folder Quick Save targets. Either chosen by the user in settings, or created by SearchMark in the bookmark toolbar under the title "See Later" in the current language. SearchMark never renames it; it recognizes it under its title in any supported language.
_Avoid_: quick save folder, read later, default folder

**Existing bookmark**:
A bookmark that points to the current tab's page: same URL, ignoring the scheme (http/https), a leading `www.`, a trailing slash and, when that setting is on, tracking parameters. The Save view lists them so the user can see where the page is already saved and delete it.
_Avoid_: duplicate, already saved, location

**Tracking parameter**:
A query parameter from a closed, known list (`utm_*`, `fbclid`, `gclid`, ...) that identifies where a click came from, not which page is shown. SearchMark removes them from the current tab's URL before it is saved, unless the user turns this off in settings. Existing bookmarks and the badge match the URL both with and without them. The Save view says when it did so and lets the user restore the original URL.
_Avoid_: tracker, utm, url cleaning, canonical URL

**Pending folder**:
A folder named in the Save view that does not exist yet. It is created, inside the scope or else in the bookmark toolbar, only when the bookmark is saved; closing the popup leaves nothing behind. A pending folder cannot share its title (ignoring case) with a folder already in the same place.
_Avoid_: new folder, draft folder, folder to create

### Finding

**Save view** / **Search view**:
The two popup screens, switched with `Alt+←` / `Alt+→`. Save view saves the current tab; Search view browses and searches bookmarks.
_Avoid_: tab, page, mode

**Folder search**:
Typing in the folder picker to find a folder by title. Results show each folder's path with the matching letters highlighted.
_Avoid_: folder filter, autocomplete

**Search**:
Typing in the Search view's single input to find folders by title and bookmarks by title or address, across all bookmarks or, when a scope is set, inside it.
_Avoid_: bookmark filter, bookmark search, global search, filter

**Scope**:
The folder a search is narrowed to, shown as a chip in the input. In the Search view, selecting a folder result sets it and removing the chip clears it. In folder search, pressing "/" on the highlighted folder sets it, Backspace on an empty input moves it to the parent folder and clears it at the bookmark toolbar; a pending folder is created inside the scope.
_Avoid_: folder filter, selected folder, current folder, context, parent

**Fuzzy matching** / **Exact matching**:
The two ways a typed query is compared to a title or an address. Both ignore case and accents ("developpement" finds "Développement"). Fuzzy accepts skipped letters as long as they stay in order, and tolerates typos (a swapped, wrong, extra or missing letter) in each word of the query, the longer the word the more typos; the words of a query may be spread over a bookmark's title and address. Exact requires a substring of the title or of the address. In both modes the matched letters are highlighted in the result's title and URL; for a typo-corrected word the whole word is highlighted. One setting, on by default and changed in Settings, applies to both folder search and search; when a search finds nothing, the empty state offers to switch it on.
_Avoid_: fuzzy search, strict, substring mode

**Typo tier**:
The second pass of fuzzy matching, run on what fuzzysort rejected: each query word must be within its typo budget (0 typos under 5 letters, 1 from 5, 2 from 9) of the start of some word of the title or, for a bookmark, of the address. Its matches rank after fuzzysort's. See `docs/adr/0001-typo-tier-next-to-fuzzysort.md`.
_Avoid_: typo-tolerant matching, typo matcher, second pass

**Recursive**:
Listing a folder's bookmarks including those in its subfolders. User-facing label: "Include subfolders".
_Avoid_: deep, nested, flattened

**Open all**:
Opening at once, each in its own background tab, every bookmark the search matches in the scope, including those past the displayed results. Folders are not opened.
_Avoid_: open folder, bulk open, open tabs

### Settings

**Language**:
The language SearchMark's interface is shown in: either "Auto", which follows the browser's language, or one chosen by the user. The extension's name and its shortcut labels in the browser always follow the browser's language.
_Avoid_: locale, lang, display language

### Public site

**Demo**:
The popup running on the public site for a visitor to try, on the sample bookmarks and never on the visitor's own. What the visitor changes is forgotten when the page is reloaded.
_Avoid_: playground, preview, live example

**Sample bookmarks**:
The made-up bookmark tree and current tab shown wherever SearchMark is presented outside a real browser profile: the demo and the store screenshots. The current tab is searchmark.ch. In the demo, folder titles and the current tab's title are in the page's language; bookmark titles that are brand names stay as they are.
_Avoid_: demo data, fixtures, fake bookmarks

**Fake browser**:
The drawing of a browser window around the demo: a tab showing the sample current tab and a toolbar whose SearchMark icon opens the popup.
_Avoid_: browser mockup, browser frame, window chrome
