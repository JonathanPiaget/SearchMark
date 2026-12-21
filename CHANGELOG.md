# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.24.1]

### Fixed

- A page already bookmarked is recognised when its address differs only by `www.`, `http`/`https` or a trailing slash

## [1.24.0]

### Added

- The popup and the settings page can be used with a screen reader: the folder picker reads the highlighted folder and announces the folder entered, left or expanded, the search view announces the number of results, and the search field and icon buttons have a name

### Changed

- Keyboard focus is shown with the same visible outline on every control of the popup and the settings page
- Faint text and accent colours have more contrast, in the light and the dark theme
- The confirmation and the keyboard shortcuts help keep the focus inside them while they are open
- The folder field's clear button is easier to hit
- Settings: the steam on the coffee button stops on its own and plays again on hover

### Fixed

- Search view: after a confirmed delete, the focus stays in the results instead of being lost
- The popup no longer takes the focus back to the folder field once another control has it
- Theme switch: the circular reveal starts from the centre of the button, and no longer clips the next switch

## [1.23.0]

### Added

- Search view: bookmarks are found by their address as well as their title, so typing "github" finds every bookmark saved on github.com. With fuzzy search on, the words of a search may be spread over the title and the address. The matched letters are highlighted in the result's URL

### Changed

- The extension's name and summary in the stores and in the browser's extension list now say what it does: "SearchMark: Save and Find Bookmarks"

## [1.22.0]

### Added

- Search view: a folder can be deleted with the trash button on its row, which replaces the chevron. The confirmation names the folder and counts the bookmarks and subfolders deleted with it. The browser's own root folders cannot be deleted

## [1.21.0]

### Added

- Search view: when the search is scoped to a folder, an "Open all" button opens every matching bookmark in its own background tab, including those past the displayed results. A confirmation is asked from 15 tabs

## [1.20.1]

### Fixed

- A page bookmarked with its tracking parameters is now recognised as already saved, in the toolbar badge and in the save view

## [1.20.0]

### Changed

- The save view no longer shows the URL field: the current page's URL is saved as is
- Removed tracking parameters are now listed just above the Save button, with a shield icon and the Restore / Remove link

### Fixed

- Firefox: the quick-save shortcut next to "See Later" is shown with key symbols (⌘⇧B) instead of plain text

## [1.19.0]

### Added

- Blank pages (new tab, about:blank) can no longer be bookmarked: the Save button and the quick-save shortcut show "Nothing to save on this page" instead
- When a search finds nothing, a "Retry with typo tolerance" link runs it again with typo-tolerant matching

### Changed

- Typo-tolerant search is now a setting shared by the folder picker and the search view; the toggle button inside the search inputs is gone
- "See Later" is now a text link under the Save button instead of a separate button
- The folder field placeholder now says "Search or create a folder..."

### Fixed

- Settings changed in the options page (typo-tolerant search, URL cleaning) apply to an open popup immediately
- Tab labels no longer animate their weight when switching between Save and Search

## [1.18.1]

### Fixed

- Firefox: saving a bookmark into a newly created folder no longer fails with "Error saving bookmark"

## [1.18.0]

### Added

- Create a folder straight from the folder picker when saving: type a name and press Enter when nothing matches, or Shift+Enter to force a new folder. The folder is created on save and the bookmark goes into it
- Type "/" in the folder picker to enter the highlighted folder: the search is limited to that folder and a new folder is created inside it. Header hints show the available keys

## [1.17.0]

### Added

- Tracking parameters (utm_*, fbclid, gclid, ...) are removed from the URL when saving a bookmark; the popup lists the removed parameters with a Restore button to keep them. Can be turned off in the settings

### Fixed

- Bookmark items in the search view show the full title, URL and folder path as separate tooltips
- French settings: shorter "Réinitialiser" button so the "See Later" folder label no longer wraps

## [1.16.0]

### Added

- Search view now finds folders as well as bookmarks from a single input; selecting a folder result narrows the search to that folder, shown as a removable chip
- Folder results show a chevron to signal they can be drilled into
- Fuzzy search toggle is now an icon button inside the search inputs

## [1.15.0]

### Added

- Language setting in the options page: Auto (browser language), English or French, applied immediately to the popup and settings

### Fixed

- Popup and settings no longer flash white before applying the dark theme

## [1.14.0]

### Added

- Theme toggle in the popup now cycles through Auto, Light and Dark
- Save button and confirm dialog now show their Enter / Esc key hints
- See Later tooltip now shows the quick-save shortcut

### Changed

- Search now ignores accents and tolerates a few typos, in both exact and fuzzy modes
- Fuzzy matches now highlight every exact occurrence of the query
- Reworded English and French strings for consistency (sentence case, plural forms, French typography)

## [1.13.4]

### Fixed

- Saving a bookmark right after the popup opens no longer fails when no folder is selected yet
- Folder dropdown now grows the popup as you type or expand folders, instead of being clipped
- Search results now show the folder path for bookmarks whose top-level folder has no title

## [1.13.3]

### Changed

- Redrawn extension icon, clearer at small sizes
- Folder dropdown now shows at most 50 matches, keeping the popup fast with large bookmark trees

### Fixed

- Fuzzy bookmark search in the Search view no longer stops after ten matches

## [1.13.2]

### Fixed

- Folder search input now reliably gets focus when the popup opens on Firefox
- Quick-save no longer creates a duplicate See Later folder when one already exists

## [1.13.1]

### Changed

- Faster folder loading when opening the popup

### Fixed

- Quick-save shortcut now saves to your chosen See Later folder instead of always using the bookmarks toolbar
- Settings page now shows the currently saved See Later folder, with a properly styled clear button

## [1.13.0]

### Added

- Settings toggle to turn native notifications on or off

### Changed

- Notifications are now an optional permission, requested only when you enable them

## [1.12.0]

### Added

- Discoverable keyboard shortcuts panel in the popup
- Keyboard navigation into expanded subfolders in the folder selector

### Changed

- Success/error feedback now uses native OS notifications instead of in-page toasts

### Removed

- Content script and the `<all_urls>` host permission, for a smaller permission footprint

## [1.11.0]

### Added

- Switch between the Save and Search views with Alt+Arrow keys
- Settings page now shows the active keyboard shortcut with a link to the rebind page
- Folder search input auto-focuses when switching views
- Circular view-transition animation when toggling the theme

### Fixed

- Folder input flicker when switching views
- Missing favicon on the settings page tab
- Clear button now uses the Lucide X icon for visual consistency

## [1.10.0]

### Added

- Navigate search results with arrow keys directly from the search field

### Fixed

- Folder dropdown not scrolling to top when re-focusing the bookmark toolbar option
- Loading flicker on Firefox by deferring the initial bookmark load

## [1.9.0]

### Added

- Bookmark toolbar pinned as a quick option in the folder selector when saving
- Tooltip explaining how the fuzzy search toggle works
- Crossed magnifier icon for the "no results" state
- Key icons shown alongside the Shift/Space labels in the expand hint

### Changed

- Replaced emoji icons with the Lucide icon set throughout the popup
- Redesigned theme color tokens for a more consistent look in light and dark modes

### Fixed

- Match count footer now uses the match count as its denominator instead of the total folder count

## [1.8.0]

### Added

- Folder dropdown header redesigned with kbd-style shortcut keys for navigation hints
- Results footer in folder dropdown showing the match count and navigation key hints

### Fixed

- Popup now grows to fit the folder dropdown so all results stay reachable

## [1.7.1]

### Fixed

- Toolbar badge not appearing on Firefox (MV2 uses `browserAction` API instead of `action`)

## [1.7.0]

### Added

- Toolbar icon badge indicates when the current page is already bookmarked
- Enlarged extension icon artwork for better visibility

## [1.6.0]

### Added

- Delete bookmarks directly from search results
- Full folder path displayed in search results (e.g., "Bookmarks Bar > Dev > Frontend")
- Folder path tooltip on hover for bookmark cards
- Hover effects on SeeLaterButton and ThemeToggle icons

## [1.5.1]

### Fixed

- Clear button now only visible when there's a search query (was showing unnecessarily)

## [1.5.0]

### Added

- Fuzzy search for folder selection with toggle option
- Fuzzy search for bookmarks search
- Clear button for bookmark search input
- Clear selection button in FolderSelector

### Fixed

- Folder dropdown scroll lag by using Vue template refs
