# DARKCORD Website

A no-build static website for the three DARKCORD project repositories. It is designed around the installer’s dark glass / purple glow theme and uses the installer’s original mascot icon and animated space background. The hero includes a responsive, interactive browser-only recreation of the installer window shown in the supplied reference: titlebar/window controls, the four-step route flow, action selection, Discord client selection, license review, simulated folder browsing, and simulated progress. All installer actions are visual only and do not access or change the visitor’s device or Discord installation.

## Included projects

- [DARKCORD](https://github.com/Darko-Development/DARKCORD) — standard Discord desktop
- [DARKCORD-PHOENIX](https://github.com/Darko-Development/DARKCORD-PHOENIX) — Discord Phoenix
- [DARKCORD-MOBILE](https://github.com/Darko-Development/DARKCORD-MOBILE) — mobile

## Live release feeds

The Pages workflow generates `releases-v2.json` with GitHub's authenticated workflow token. It checks the newest published release for each repository and falls back to the newest tag. The browser normally reads that static snapshot; if it is older than 15 minutes, it falls back to GitHub's public API so a newly published release appears without waiting for the next workflow run. The Refresh control always checks the live API, and an open tab refreshes every 15 minutes. The workflow refreshes the snapshot every 15 minutes and also runs on pushes.

This is entirely client-side: no backend, API key, build process, external font, or third-party JavaScript dependency is required. Live API checks use GitHub's unauthenticated rate limit.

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
- `release-feed.js` — live GitHub release/tag integration
- `scripts/update-releases.mjs` — authenticated release snapshot generator
- `releases-v2.json` — generated release/tag snapshot served to the browser
- `EULA.txt` — exact EULA text extracted from `installer-src/assets/license.txt` in the supplied DARKCORD source archive
- `assets/` — the installer mascot icon, the creator’s Discord avatar fallback, Discord client icons, and repaired animated installer background

## EULA scope note

The EULA is included verbatim from the supplied installer archive. Its current text identifies the official repository as `Darko-Development/DARKCORD` and refers to the Software as “Darkcord”; it does not explicitly list the Phoenix and Mobile repositories. Review and update the legal wording before representing it as a separately scoped agreement for all three projects. The agreement is shown on the site as provided, not as legal advice.


## Installer preview

The embedded installer follows the supplied Electron/Svelte navigation: License → Choose an Action → Choose Discord Versions → action progress. The left step rail is a progress indicator, not a clickable menu, matching the original installer. The action choices and the direct Sync Plugins route are preserved.

The Client screen begins with all three Discord versions marked `Not Found`, because a static website cannot inspect the visitor’s machine. Clicking a version selects it with a simulated default resources path. Its Browse control opens a simulated Windows-style folder picker for choosing another path; navigating to a Discord `resources` folder marks that client as available in the preview. No filesystem access occurs. Progress logs and completion states are simulated, and no Discord client, local file, or system setting is changed.

The creator row links to the public GitHub profile `Darko-Development` (display name `Darko`). Its avatar uses the Discord user ID embedded in the original installer and attempts the same Discord profile lookup providers. The avatar from the supplied installer screenshot is bundled as a local fallback if those external providers are unavailable.
