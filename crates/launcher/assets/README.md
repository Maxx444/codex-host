# Application icons

The centered CH artwork has two source files. Keep them together when updating the design.

- `codexhost.png` is the transparent 1220 × 1220 master with 12 pixels of padding above and below. It supplies macOS packaging and the web app.
- `codexhost.ico` contains the approved 16, 20, 24, 32, 40, 48, 64, 96, 128 and 256 pixel frames. The Windows launcher and Inno Setup use this file directly. The launcher provides the desktop, Start menu and taskbar shortcut icons.

Regenerate the desktop shell, tray, macOS Dock, renderer, web, wiki and relay assets from the repository root after replacing the sources.

```sh
npx playwright install chromium
node scripts/release/generate-brand-icons.mjs
```

Use `--channel chrome` or `--channel msedge` to select an installed browser.
The shell uses a copy of the ICO and the tray uses its 32-pixel frame.
The Apple touch icon uses an opaque white background for iOS.
Commit the refreshed assets alongside both sources.
