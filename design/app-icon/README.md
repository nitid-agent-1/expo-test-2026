# App icon

Concept 1, "speech bubble + waveform", in the My Family Planning palette.

- `app-icon.svg` is the master artwork (1024×1024).
- `variants.mjs` defines every variant the app uses: the iOS light, dark and
  tinted icons and the Android adaptive icon background, foreground and
  monochrome (themed) layers.
- `export.cjs` renders them to PNG with Playwright (Chromium):

```bash
node design/app-icon/export.cjs "$PWD/design/app-icon" "$PWD/assets"
```

That writes `icon.png`, `ios-icon-dark.png`, `ios-icon-tinted.png` and
`android-icon-*.png` into `assets/`, which `app.json` points to. The iOS images
have no transparency (iOS rounds the corners itself); the Android foreground
and monochrome layers keep the glyph inside the adaptive icon's safe circle.
