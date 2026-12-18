# DARKCORD Website

A no-build static website for the three DARKCORD project repositories. It is designed around the installer’s dark glass / purple glow theme and uses the installer’s original mascot icon and animated space background. The hero includes a responsive, interactive browser-only clone of the installer window shown in the supplied reference: titlebar/window controls, four clickable steps, action selection, Discord client selection, license review, summary, and simulated progress. All installer actions are visual only and do not access or change the visitor’s device or Discord installation.

## Included projects

- [DARKCORD](https://github.com/Darko-Development/DARKCORD) — standard Discord desktop
- [DARKCORD-PHOENIX](https://github.com/Darko-Development/DARKCORD-PHOENIX) — Discord Phoenix
- [DARKCORD-MOBILE](https://github.com/Darko-Development/DARKCORD-MOBILE) — mobile

## Live release feeds

`script.js` queries GitHub's public REST API for each repository. It first checks the newest published release (`/releases?per_page=1`); when there is no published release, it checks the repository tags (`/tags?per_page=1`). The website shows the release tag, date, release page, and available asset links. If a repository has no published release, it falls back to the newest tag and offers a source ZIP. If there is no tag yet, it shows an awaiting-release state. The Refresh control rechecks all three feeds, and an open tab refreshes every 15 minutes.

This is entirely client-side: no backend, API key, build process, external font, or third-party JavaScript dependency is required. The GitHub API's unauthenticated rate limit applies.

## Publish with GitHub Pages

1. Create a separate public repository for the website (for example, `DARKCORD-WEBSITE`).
2. Upload the **contents** of this folder to the repository's root. Keep the `.github` folder and `.nojekyll` file.
3. In the website repository, open **Settings → Pages** and set the build and deployment source to **GitHub Actions**.
4. Push to `main` (or `master`). The included workflow deploys the site.
5. GitHub will show the published URL under **Settings → Pages**.

The three tool repositories do not need to contain the website code. Publishing new releases or tags in any of those repositories updates the corresponding website card automatically; the website itself does not need another commit.

## Editing

- `index.html` — page content and EULA presentation
- `styles.css` — visual design and responsive layout
- `script.js` — live GitHub release/tag integration
- `EULA.txt` — exact EULA text extracted from `installer-src/assets/license.txt` in the supplied DARKCORD source archive
- `assets/` — the installer mascot icon, creator profile avatar, and repaired animated installer background

## EULA scope note

The EULA is included verbatim from the supplied installer archive. Its current text identifies the official repository as `Darko-Development/DARKCORD` and refers to the Software as “Darkcord”; it does not explicitly list the Phoenix and Mobile repositories. Review and update the legal wording before representing it as a separately scoped agreement for all three projects. The agreement is shown on the site as provided, not as legal advice.


## Interactive installer preview

The hero preview opens on the same Mode screen shown in the provided installer screenshot. Visitors can switch between License, Mode, Client, and Install; choose any listed action and Discord client; minimize or close/reopen the mock window; and run a short progress animation. The demo is intentionally non-functional with respect to the operating system: it never scans paths, invokes commands, modifies Discord, or installs/uninstalls software.
