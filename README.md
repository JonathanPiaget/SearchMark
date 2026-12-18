# SearchMark

Save pages to the right bookmark folder and find them again in seconds. Works on your browser's own bookmarks, in Chrome and Firefox.

[![GitHub release](https://img.shields.io/github/release/JonathanPiaget/Searchmark.svg?style=flat-square)](https://github.com/JonathanPiaget/Searchmark/releases)
[![License](https://img.shields.io/badge/License-MIT-lightgrey.svg?style=flat-square)](https://opensource.org/licenses/MIT)
[![Data collected](https://img.shields.io/badge/data%20collected-none-brightgreen.svg?style=flat-square)](#privacy)

[<img height="72" src="./.github/assets/chrome-store.svg" alt="Available in the Chrome Web Store">](https://chromewebstore.google.com/detail/searchmark/ojcnjoecdiojbelkehfhibhljjaocfaf) [<img height="72" src="./.github/assets/firefox-addons.svg" alt="Available in the Firefox Addon Store">](https://addons.mozilla.org/firefox/addon/searchmark/)

**[Try the demo on searchmark.ch](https://searchmark.ch)**: the real popup, running on sample bookmarks.

## Why SearchMark?

Once a bookmark tree has grown, putting a page in the right folder takes too many clicks, and so does finding it again. With SearchMark you type a few letters of the folder's name, pick it, and the page is saved there. You find a bookmark the same way, even with a typo.

**Your browser's own bookmarks.** SearchMark reads and writes your browser's bookmarks directly, with no outside app and no copy elsewhere. Your browser keeps storing and syncing them as before. If you uninstall the extension, your bookmarks stay where they are.

**Hands on the keyboard.** Open SearchMark, save a page, find a bookmark: all of it goes fast with keyboard shortcuts, without touching the mouse.

**Respects your privacy.** You can use SearchMark with no account and without sending any data out of your browser. It asks only for the permissions it needs to work, and its code is open source, so all of this can be checked.

## Features

**Save to the Right Folder**
Open the popup with `Ctrl+Shift+X` (`Cmd+Shift+X` on Mac): the current tab's title is pre-filled, ready to edit. Type a few letters of a folder's name, press Enter to pick the folder, Enter again to save.

**Folder Search**
Folders show up as you type, each with its path and the matching letters highlighted, so two folders with the same name are easy to tell apart. Typos and abbreviations are tolerated: "gudie" or "gd" find "Guide" (can be turned off in the settings). Arrow keys move through the results, `Shift+Space` shows a folder's child folders.

**New Folder While Saving**
Type a name that matches no folder and press Enter: the folder is created when you save, and the bookmark goes into it.

**Bookmark Search**
Search every bookmark by title or address, and every folder by title, from one input, or only inside one folder, with or without its subfolders. Inside a folder, one button opens all its bookmarks at once.

**Quick Save**
`Ctrl+Shift+B` (`Cmd+Shift+B` on Mac) saves the current tab to your "See Later" folder without opening the popup. Choose another folder in the settings.

**Clean URLs**
Tracking parameters such as `utm_source`, `fbclid` or `gclid` are removed before saving, with a one-click Restore in the popup. On by default, can be turned off in the settings.

**Already Saved?**
When the current tab is already bookmarked, the popup shows the path of each folder it is in, with a button to delete it.

**Dark Mode**
Auto, light, or dark theme - auto follows your system preference.

**Optional Notifications**
Get a native system notification after saving - opt-in, off by default.

**Multi-language**
English and French, with the architecture in place to add more.

## Privacy

SearchMark declares `data_collection_permissions: none` on Firefox and collects no data anywhere: no analytics, no tracking, no external requests. It only asks for the permissions it needs to work - `bookmarks`, `tabs`, `storage`, and optionally `notifications`.

## Development

### Setup

```bash
pnpm install
pnpm run dev          # Chrome
pnpm run dev:firefox  # Firefox
```

### Available Scripts

- `pnpm run dev` - Start development server
- `pnpm run build` - Build for production
- `pnpm run test` - Run unit tests
- `pnpm run check` - Run linting and formatting
- `pnpm run compile` - Type-check
- `pnpm run zip` - Create distribution package

### Tech Stack

- **Framework**: [WXT](https://wxt.dev/) - Modern web extension framework
- **Frontend**: Vue.js 3 with TypeScript
- **Testing**: Vitest with mocked extension APIs
- **Internationalization**: @wxt-dev/i18n
- **Code Quality**: Biome for linting and formatting

### Code Quality

This project uses [pre-commit](https://pre-commit.com/) hooks.

```bash
pre-commit install          # Install hooks
pre-commit run --all-files  # Run manually
```

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## Support

If you encounter any issues or have questions, please [open an issue](https://github.com/JonathanPiaget/Searchmark/issues).
