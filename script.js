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


/* Fully interactive, browser-only DARKCORD installer concept. No OS or Discord actions are performed. */
(() => {
  const root = document.getElementById('installer-preview');
  if (!root) return;

  const shell = document.getElementById('installer-shell');
  const panels = [...root.querySelectorAll('[data-installer-panel]')];
  const stepButtons = [...root.querySelectorAll('[data-installer-step]')];
  const actionButtons = [...root.querySelectorAll('[data-installer-action]')];
  const clientButtons = [...root.querySelectorAll('[data-installer-client]')];
  const backButton = document.getElementById('installer-back');
  const nextButton = document.getElementById('installer-next');
  const footerNote = document.getElementById('installer-footer-note');
  const licenseCheck = document.getElementById('installer-license-accepted');
  const actionHint = document.getElementById('installer-action-hint');
  const clientPath = document.getElementById('installer-client-path');
  const summaryAction = document.getElementById('installer-summary-action');
  const summaryClient = document.getElementById('installer-summary-client');
  const progressPanel = document.getElementById('installer-demo-progress');
  const progressLabel = document.getElementById('installer-demo-progress-label');
  const progressValue = document.getElementById('installer-demo-progress-value');
  const progressFill = document.getElementById('installer-demo-progress-fill');
  const progressLog = document.getElementById('installer-demo-log');
  const closeMessage = document.getElementById('installer-closed-message');
  const minimizeMessage = document.getElementById('installer-window-message');

  const actionNames = {
    install: 'Install Darkcord',
    repair: 'Repair Darkcord',
    uninstall: 'Uninstall Darkcord',
    thirdparty: 'Uninstall Vencord/Equicord',
    sync: 'Sync Plugins'
  };
  const actionHints = {
    install: 'Install DARKCORD into a detected Discord client.',
    repair: 'Refresh or restore an existing DARKCORD installation.',
    uninstall: 'Remove DARKCORD from the selected Discord client.',
    thirdparty: 'Remove Vencord or Equicord from the selected client.',
    sync: 'Synchronize DARKCORD plugins for the selected client.'
  };
  const clientPaths = {
    'Discord': 'C:\\Users\\Darko\\AppData\\Local\\Discord',
    'Discord PTB': 'C:\\Users\\Darko\\AppData\\Local\\DiscordPTB',
    'Discord Canary': 'C:\\Users\\Darko\\AppData\\Local\\DiscordCanary',
    'Discord Development': 'C:\\Users\\Darko\\AppData\\Local\\DiscordDevelopment'
  };

  let currentStep = 2; // Mirrors the supplied reference screenshot: license complete, Mode active.
  let selectedAction = 'install';
  let selectedClient = 'Discord';
  let demoTimer = null;
  let demoRunning = false;

  function updateFooter() {
    backButton.disabled = currentStep === 1 || demoRunning;
    nextButton.disabled = (currentStep === 1 && !licenseCheck.checked) || demoRunning;
    nextButton.innerHTML = currentStep === 4
      ? 'Run Preview <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 3.5 12 8l-7 4.5Z"/></svg>'
      : 'Next <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h9M8 4l4 4-4 4"/></svg>';
    if (currentStep === 1 && !licenseCheck.checked) {
      footerNote.innerHTML = '<i></i><span>ACCEPT THE LICENSE TO CONTINUE</span>';
    } else if (demoRunning) {
      footerNote.innerHTML = '<i></i><span>RUNNING VISUAL PREVIEW</span>';
    } else {
      footerNote.innerHTML = '<i></i><span>PREVIEW · NO SYSTEM CHANGES</span>';
    }
  }

  function renderStep(step) {
    currentStep = Math.max(1, Math.min(4, step));
    panels.forEach(panel => {
      const active = Number(panel.dataset.installerPanel) === currentStep;
      panel.classList.toggle('is-active', active);
      panel.hidden = !active;
    });
    stepButtons.forEach(button => {
      const buttonStep = Number(button.dataset.installerStep);
      const active = buttonStep === currentStep;
      const complete = buttonStep < currentStep || (buttonStep === 1 && licenseCheck.checked);
      button.classList.toggle('is-active', active);
      button.classList.toggle('is-complete', complete && !active);
      button.setAttribute('aria-current', active ? 'step' : 'false');
      const number = button.querySelector('.installer-step-number');
      number.textContent = complete && !active ? '✓' : String(buttonStep);
    });
    if (currentStep === 4) {
      summaryAction.textContent = actionNames[selectedAction];
      summaryClient.textContent = selectedClient;
    }
    updateFooter();
  }

  function resetDemo() {
    if (demoTimer) {
      clearInterval(demoTimer);
      demoTimer = null;
    }
    demoRunning = false;
    progressPanel.hidden = true;
    progressFill.style.width = '0%';
    progressValue.textContent = '0%';
    progressLabel.textContent = 'Preparing preview…';
    progressLog.textContent = 'Waiting to start…';
    updateFooter();
  }

  function startDemo() {
    if (demoRunning) return;
    resetDemo();
    demoRunning = true;
    progressPanel.hidden = false;
    updateFooter();
    nextButton.disabled = true;
    backButton.disabled = true;
    const label = selectedAction === 'install' ? 'Installing DARKCORD (simulation)…'
      : selectedAction === 'repair' ? 'Repairing DARKCORD (simulation)…'
      : selectedAction === 'uninstall' ? 'Removing DARKCORD (simulation)…'
      : selectedAction === 'thirdparty' ? 'Removing third-party client mod (simulation)…'
      : 'Synchronizing plugins (simulation)…';
    const logs = [
      'Initializing visual installer…',
      `Selected target: ${selectedClient}`,
      `Selected action: ${actionNames[selectedAction]}`,
      'Rendering preview progress…',
      'Demo finished — no system changes were made.'
    ];
    let progress = 0;
    let logIndex = 0;
    progressLabel.textContent = label;
    progressLog.textContent = logs[0];
    demoTimer = setInterval(() => {
      progress = Math.min(100, progress + 5 + Math.floor(Math.random() * 8));
      progressFill.style.width = `${progress}%`;
      progressValue.textContent = `${progress}%`;
      const desiredLog = Math.min(logs.length - 1, Math.floor(progress / 25));
      if (desiredLog !== logIndex) {
        logIndex = desiredLog;
        progressLog.textContent += `\n${logs[logIndex]}`;
      }
      if (progress >= 100) {
        clearInterval(demoTimer);
        demoTimer = null;
        demoRunning = false;
        progressLabel.textContent = 'Preview complete';
        progressLog.textContent += '\nComplete. Your device and Discord were not modified.';
        nextButton.disabled = false;
        backButton.disabled = false;
        nextButton.innerHTML = 'Run Again <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h9M8 4l4 4-4 4"/></svg>';
        footerNote.innerHTML = '<i></i><span>DEMO COMPLETE · NOTHING INSTALLED</span>';
      }
    }, 170);
  }

  actionButtons.forEach(button => button.addEventListener('click', () => {
    if (demoRunning) return;
    selectedAction = button.dataset.installerAction;
    actionButtons.forEach(option => {
      const selected = option === button;
      option.classList.toggle('is-selected', selected);
      option.setAttribute('aria-pressed', String(selected));
    });
    actionHint.textContent = actionHints[selectedAction];
    resetDemo();
  }));

  clientButtons.forEach(button => button.addEventListener('click', () => {
    if (demoRunning) return;
    selectedClient = button.dataset.installerClient;
    clientButtons.forEach(option => {
      const selected = option === button;
      option.classList.toggle('is-selected', selected);
      option.setAttribute('aria-pressed', String(selected));
    });
    clientPath.textContent = clientPaths[selectedClient];
    resetDemo();
  }));

  stepButtons.forEach(button => button.addEventListener('click', () => {
    if (demoRunning) return;
    const requested = Number(button.dataset.installerStep);
    if (requested > 1 && !licenseCheck.checked) {
      renderStep(1);
      return;
    }
    resetDemo();
    renderStep(requested);
  }));

  licenseCheck.addEventListener('change', () => {
    stepButtons[0].classList.toggle('is-complete', licenseCheck.checked && currentStep !== 1);
    updateFooter();
  });

  backButton.addEventListener('click', () => {
    if (currentStep > 1 && !demoRunning) {
      resetDemo();
      renderStep(currentStep - 1);
    }
  });
  nextButton.addEventListener('click', () => {
    if (demoRunning) return;
    if (currentStep === 1) {
      if (!licenseCheck.checked) return;
      renderStep(2);
      return;
    }
    if (currentStep === 4) {
      startDemo();
      return;
    }
    resetDemo();
    renderStep(currentStep + 1);
  });

  document.getElementById('installer-minimize').addEventListener('click', () => {
    root.classList.add('is-minimized');
    document.getElementById('installer-window-message-text').textContent = 'The installer preview has been minimized.';
  });
  document.getElementById('installer-restore').addEventListener('click', () => root.classList.remove('is-minimized'));
  document.getElementById('installer-close').addEventListener('click', () => {
    root.classList.add('is-closed');
    root.classList.remove('is-minimized');
  });
  document.getElementById('installer-reopen').addEventListener('click', () => root.classList.remove('is-closed'));

  // Add a subtle pressed/active keyboard behavior to the fake window itself.
  root.addEventListener('keydown', event => {
    if (event.key === 'Escape' && root.classList.contains('is-minimized')) root.classList.remove('is-minimized');
  });

  renderStep(2);
})();
