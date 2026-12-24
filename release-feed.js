const OWNER = 'Darko-Development';
const cards = [...document.querySelectorAll('[data-repo]')];
const syncMessage = document.getElementById('sync-message');
const lastUpdated = document.getElementById('last-updated');
const refreshButton = document.getElementById('refresh-releases');
const LIVE_SNAPSHOT_MAX_AGE_MS = 15 * 60 * 1000;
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
function setUnavailable(card, message) {
  const version = card.querySelector('[data-role="version"]');
  const date = card.querySelector('[data-role="date"]');
  const primary = card.querySelector('[data-role="primary"]');
  const assets = card.querySelector('[data-role="assets"]');
  version.textContent = 'Release feed unavailable';
  date.textContent = message;
  card.querySelector('[data-role="note"]').textContent = '';
  assets.replaceChildren();
  disableLink(primary, 'Release unavailable');
  setStatus(card, 'CHECK FAILED', 'error');
}
async function fetchStaticReleaseSnapshot() {
  const response = await fetch('releases-v2.json', { cache: 'no-store' });
  if (!response.ok) {
    throw new Error(`Release snapshot responded with ${response.status}.`);
  }
  return response.json();
}
function liveReleaseSnapshot(release) {
  return {
    tag_name: release.tag_name,
    name: release.name,
    html_url: release.html_url,
    published_at: release.published_at,
    created_at: release.created_at,
    prerelease: Boolean(release.prerelease),
    assets: Array.isArray(release.assets)
      ? release.assets.map(asset => ({
          name: asset.name,
          browser_download_url: asset.browser_download_url
        }))
      : []
  };
}
async function githubJson(path) {
  const response = await fetch(`https://api.github.com${path}`, {
    cache: 'no-store',
    headers: {
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28'
    }
  });
  if (!response.ok) {
    throw new Error(`GitHub API responded with ${response.status}.`);
  }
  return response.json();
}
async function fetchLiveRepository(repository) {
  const base = `/repos/${OWNER}/${repository}`;
  const releases = await githubJson(`${base}/releases?per_page=1`);
  const release = Array.isArray(releases) ? releases.find(item => !item.draft) : null;
  if (release) {
    return { source: 'release', release: liveReleaseSnapshot(release) };
  }

  const tags = await githubJson(`${base}/tags?per_page=1`);
  if (Array.isArray(tags) && tags.length) {
    return { source: 'tag', tag: { name: tags[0].name } };
  }
  return { source: 'empty' };
}
async function fetchLiveReleaseSnapshot() {
  const repositories = await Promise.all(
    cards.map(card => fetchLiveRepository(card.dataset.repo))
  );
  return {
    generated_at: new Date().toISOString(),
    repositories: Object.fromEntries(
      cards.map((card, index) => [card.dataset.repo, repositories[index]])
    )
  };
}
function isSnapshotStale(snapshot) {
  const generatedAt = Date.parse(snapshot.generated_at || '');
  return !Number.isFinite(generatedAt) || Date.now() - generatedAt > LIVE_SNAPSHOT_MAX_AGE_MS;
}
async function fetchReleaseSnapshot(forceLive = false) {
  let staticSnapshot;
  let staticError;
  try {
    staticSnapshot = await fetchStaticReleaseSnapshot();
  } catch (error) {
    staticError = error;
  }

  if (forceLive || !staticSnapshot || isSnapshotStale(staticSnapshot)) {
    try {
      return await fetchLiveReleaseSnapshot();
    } catch (error) {
      if (staticSnapshot) return staticSnapshot;
      throw error;
    }
  }
  if (staticSnapshot) return staticSnapshot;
  throw staticError;
}
function loadRepository(card, snapshot) {
  const repo = card.dataset.repo;
  const record = snapshot.repositories?.[repo];
  if (!record) {
    setUnavailable(card, 'No release snapshot was found for this repository.');
    return 'error';
  }
  if (record.source === 'release' && record.release) {
    renderRelease(card, repo, record.release);
    return 'release';
  }
  if (record.source === 'tag' && record.tag) {
    renderTag(card, repo, record.tag);
    return 'tag';
  }
  if (record.source === 'empty') {
    setEmpty(card, 'No published release or tag yet.');
    return 'empty';
  }
  setUnavailable(card, 'The release snapshot has an unsupported format.');
  return 'error';
}
async function refreshAll(forceLive = false) {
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
  let snapshot;
  try {
    snapshot = await fetchReleaseSnapshot(forceLive);
  } catch (error) {
    cards.forEach(card => setUnavailable(card, error.message));
    syncMessage.textContent = 'The release snapshot is unavailable. Try refreshing shortly.';
    refreshButton.disabled = false;
    refreshButton.innerHTML = 'Refresh <span>↻</span>';
    isRefreshing = false;
    return;
  }
  const results = cards.map(card => loadRepository(card, snapshot));
  const counts = results.reduce((acc, result) => (acc[result] = (acc[result] || 0) + 1, acc), {});
  const checked = new Date();
  lastUpdated.textContent = `LAST CHECK: ${checked.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
  lastRefreshAt = checked.getTime();
  const live = (counts.release || 0) + (counts.tag || 0);
  if (counts.error) {
    syncMessage.textContent = `${live} of 3 repositories returned release data. Some snapshot entries are unavailable.`;
  } else if (counts.empty === 3) {
    syncMessage.textContent = 'All three repositories are connected. Waiting for the first tags or releases.';
  } else {
    syncMessage.textContent = `${live} of 3 repositories have a published release or tag. Empty repositories will update here when tagged.`;
  }
  refreshButton.disabled = false;
  refreshButton.innerHTML = 'Refresh <span>↻</span>';
  isRefreshing = false;
}
refreshButton.addEventListener('click', () => refreshAll(true));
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
