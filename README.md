# Shared UI

Audiobook Catalog and Calendar share the CSS, fonts, theme switch and browser theme module in this repository. The package uses Node built-ins at build time and standard DOM APIs in the browser.

## Integration

Import `stylesheet`, `copyAssets`, `themeHead` and `themeSwitch` from `@riccetn/shared-ui` in the app build.

- Write `stylesheet` before the app styles in a CSS file at the site root. Call `copyAssets(outputDirectory)` to put the [fonts and licenses](fonts/README.md) and `shared-ui.js` beside it.
- Render `themeHead(storageKey)` in the head and `themeSwitch` once in the sidebar. Import `installTheme` from `./shared-ui.js` in the browser module and call it with the same storage key. The types are available from `@riccetn/shared-ui/theme`.
- Use `.side` and `.brand` for the sidebar, `.pageTitle` on an h1, `.btn.primary` for the main action and `.seg` for a group of buttons with `aria-pressed`. Native buttons, fields, headings and dialogs have shared defaults.

## Development

Run `npm test` with Node 24 or newer. To preview changes in both apps, run `npm install --no-save --ignore-scripts ../shared-ui` in each app directory and rebuild. Run `npm ci` to return to the pinned release.

## Release

The apps pin identical npm archives in their own `vendor/` directories so CI and deployments can build without a sibling checkout. No registry is required.

1. Update the version in `package.json`, run `npm test`, then run `npm pack` here.
2. Copy the resulting archive into each app's `vendor/`. From each app run `npm install --save-dev ./vendor/riccetn-shared-ui-1.0.0.tgz` using the new filename.
3. Remove the superseded archive, run both app test suites and include the new archive and lockfile in each app's changes.
