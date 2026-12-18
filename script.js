const OWNER = 'Darko-Development';
const API_HEADERS = {
  Accept: 'application/vnd.github+json',
  'X-GitHub-Api-Version': '2022-11-28'
};
const cards = [...document.querySelectorAll('[data-repo]')];
const syncMessage = document.getElementById('sync-message');
const lastUpdated = document.getElementById('last-updated');
const refreshButton = document.getElementById('refresh-releases');
let isRefreshing = false;
let lastRefreshAt = 0;

function safeDate(value) {
  if (!value) return 'Date not provided';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Date not provided';
  return new Intl.DateTimeFormat(undefined, { year: 'numeric', month: 'short', day: 'numeric' }).format(date);
}
function shortAssetName(name) {
  if (!name) return 'Download asset';
  return name.length > 27 ? `${name.slice(0, 23)}…` : name;
}
function setStatus(card, text, kind = 'ok') {
  const status = card.querySelector('[data-role="status"]');
  if (!status) return;
  status.className = `release-state${kind === 'warning' ? ' warning' : kind === 'error' ? ' error' : ''}`;
  status.innerHTML = `<i></i>${text}`;
}
function activateLink(link, href, text) {
  link.href = href;
  link.textContent = text;
  link.classList.remove('is-disabled');
  link.removeAttribute('aria-disabled');
  link.removeAttribute('tabindex');
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
}
function disableLink(link, text) {
  link.href = '#';
  link.textContent = text;
  link.classList.add('is-disabled');
  link.setAttribute('aria-disabled', 'true');
  link.setAttribute('tabindex', '-1');
  link.removeAttribute('target');
}
function setEmpty(card, message, kind = 'warning') {
  card.querySelector('[data-role="version"]').textContent = 'No release yet';
  card.querySelector('[data-role="date"]').textContent = message;
  card.querySelector('[data-role="note"]').textContent = '';
  card.querySelector('[data-role="assets"]').replaceChildren();
  disableLink(card.querySelector('[data-role="primary"]'), 'Awaiting first release');
  setStatus(card, kind === 'error' ? 'API UNAVAILABLE' : 'NO RELEASE', kind);
}
function renderTag(card, repo, tag) {
  const version = card.querySelector('[data-role="version"]');
  const date = card.querySelector('[data-role="date"]');
  const primary = card.querySelector('[data-role="primary"]');
  const archive = `https://github.com/${OWNER}/${repo}/archive/refs/tags/${encodeURIComponent(tag.name)}.zip`;
  version.textContent = tag.name;
  date.textContent = 'Tag found · No release assets published';
  card.querySelector('[data-role="note"]').textContent = 'A source snapshot is available for this tag.';
  activateLink(primary, archive, 'Download source ZIP');
  setStatus(card, 'LATEST TAG', 'warning');
  const assets = card.querySelector('[data-role="assets"]');
  assets.replaceChildren();
  const tagLink = document.createElement('a');
  tagLink.href = `https://github.com/${OWNER}/${repo}/tree/${encodeURIComponent(tag.name)}`;
  tagLink.target = '_blank';
  tagLink.rel = 'noopener noreferrer';
  tagLink.textContent = 'Browse tag ↗';
  assets.append(tagLink);
}
function renderRelease(card, repo, release) {
  const version = card.querySelector('[data-role="version"]');
  const date = card.querySelector('[data-role="date"]');
  const primary = card.querySelector('[data-role="primary"]');
  const assets = card.querySelector('[data-role="assets"]');
  const tag = release.tag_name || release.name || 'Latest release';
  const releaseUrl = release.html_url || `https://github.com/${OWNER}/${repo}/releases`;
  const releaseAssets = Array.isArray(release.assets) ? release.assets : [];
  version.textContent = tag;
  date.textContent = `${release.prerelease ? 'Pre-release' : 'Published'} · ${safeDate(release.published_at || release.created_at)}`;
  card.querySelector('[data-role="note"]').textContent = release.name && release.name !== tag ? release.name : '';
  if (releaseAssets.length === 1 && releaseAssets[0].browser_download_url) {
    activateLink(primary, releaseAssets[0].browser_download_url, 'Download latest build ↓');
    primary.title = releaseAssets[0].name || 'Download latest release asset';
  } else {
    activateLink(primary, releaseUrl, releaseAssets.length ? 'View download options ↗' : 'View latest release ↗');
    primary.title = 'Open the GitHub release page';
  }
  setStatus(card, release.prerelease ? 'PRE-RELEASE' : 'LATEST RELEASE', release.prerelease ? 'warning' : 'ok');
  assets.replaceChildren();
  if (releaseAssets.length > 1) {
    releaseAssets.slice(0, 4).forEach(asset => {
      if (!asset.browser_download_url) return;
      const a = document.createElement('a');
      a.href = asset.browser_download_url;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.textContent = shortAssetName(asset.name);
      a.title = asset.name || 'Download release asset';
      assets.append(a);
    });
    if (releaseAssets.length > 4) {
      const more = document.createElement('a');
      more.href = releaseUrl;
      more.target = '_blank';
      more.rel = 'noopener noreferrer';
      more.textContent = `+${releaseAssets.length - 4} more`;
      assets.append(more);
    }
  }
  const notes = document.createElement('a');
  notes.href = releaseUrl;
  notes.target = '_blank';
  notes.rel = 'noopener noreferrer';
  notes.textContent = 'Release notes ↗';
  assets.append(notes);
}
async function githubJson(url) {
  const response = await fetch(url, { headers: API_HEADERS, cache: 'no-store' });
  if (response.status === 403 || response.status === 429) {
    const error = new Error('GitHub API rate limit reached.');
    error.rateLimit = true;
    throw error;
  }
  if (!response.ok) {
    const error = new Error(`GitHub responded with ${response.status}.`);
    error.status = response.status;
    throw error;
  }
  return response.json();
}
async function loadRepository(card) {
  const repo = card.dataset.repo;
  const base = `https://api.github.com/repos/${OWNER}/${repo}`;
  try {
    const releases = await githubJson(`${base}/releases?per_page=1`);
    if (Array.isArray(releases) && releases.length) {
      const release = releases.find(item => !item.draft);
      if (release) {
        renderRelease(card, repo, release);
        return 'release';
      }
    }
    const tags = await githubJson(`${base}/tags?per_page=1`);
    if (Array.isArray(tags) && tags.length) {
      renderTag(card, repo, tags[0]);
      return 'tag';
    }
    setEmpty(card, 'No published release or tag yet.');
    return 'empty';
  } catch (error) {
    const version = card.querySelector('[data-role="version"]');
    const date = card.querySelector('[data-role="date"]');
    const primary = card.querySelector('[data-role="primary"]');
    const assets = card.querySelector('[data-role="assets"]');
    version.textContent = error.status === 404 ? 'Repository not found' : 'Release feed unavailable';
    date.textContent = error.rateLimit ? 'GitHub API rate limit reached. Try again shortly.' : error.message;
    card.querySelector('[data-role="note"]').textContent = '';
    assets.replaceChildren();
    disableLink(primary, 'Release unavailable');
    setStatus(card, 'CHECK FAILED', 'error');
    return error.rateLimit ? 'limited' : 'error';
  }
}
async function refreshAll() {
  if (isRefreshing) return;
  isRefreshing = true;
  refreshButton.disabled = true;
  refreshButton.innerHTML = 'Refreshing <span class="spin">↻</span>';
  syncMessage.textContent = 'Checking all three GitHub repositories…';
  cards.forEach(card => {
    setStatus(card, 'CHECKING', 'warning');
    if (card.querySelector('[data-role="version"]').textContent === 'No release yet') {
      card.querySelector('[data-role="version"]').textContent = 'Checking GitHub…';
    }
  });
  const results = await Promise.all(cards.map(loadRepository));
  const counts = results.reduce((acc, result) => (acc[result] = (acc[result] || 0) + 1, acc), {});
  const checked = new Date();
  lastUpdated.textContent = `LAST CHECK: ${checked.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
  lastRefreshAt = checked.getTime();
  const live = (counts.release || 0) + (counts.tag || 0);
  if (counts.limited || counts.error) {
    syncMessage.textContent = `${live} of 3 repositories returned release data. GitHub may be rate limiting requests.`;
  } else if (counts.empty === 3) {
    syncMessage.textContent = 'All three repositories are connected. Waiting for the first tags or releases.';
  } else {
    syncMessage.textContent = `${live} of 3 repositories have a published release or tag. Empty repositories will update here when tagged.`;
  }
  refreshButton.disabled = false;
  refreshButton.innerHTML = 'Refresh <span>↻</span>';
  isRefreshing = false;
}
refreshButton.addEventListener('click', refreshAll);
const menuToggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.topnav');
menuToggle.addEventListener('click', () => {
  const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
  menuToggle.setAttribute('aria-expanded', String(!expanded));
  menuToggle.setAttribute('aria-label', expanded ? 'Open navigation' : 'Close navigation');
  nav.classList.toggle('open', !expanded);
});
nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  nav.classList.remove('open');
  menuToggle.setAttribute('aria-expanded', 'false');
  menuToggle.setAttribute('aria-label', 'Open navigation');
}));
document.getElementById('year').textContent = String(new Date().getFullYear());
refreshAll();
// Recheck periodically while the page is open; page loads always fetch fresh data too.
setInterval(() => { if (!document.hidden) refreshAll(); }, 15 * 60 * 1000);
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && Date.now() - lastRefreshAt > 15 * 60 * 1000) refreshAll();
});
