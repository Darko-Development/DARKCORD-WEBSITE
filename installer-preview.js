/*
 * DARKCORD installer browser preview
 *
 * Navigation and UI states mirror the supplied Electron/Svelte installer:
 * License -> Actions -> Discord Versions -> Perform Action.
 * All machine interaction is simulated. This file never reads or writes local
 * files, inspects Discord installations, or changes system settings.
 */
(() => {
  'use strict';

  const root = document.getElementById('installer-preview');
  if (!root) return;

  const stage = document.getElementById('dc-installer-stage');
  const canvas = document.getElementById('dc-star-canvas');
  const pages = [...root.querySelectorAll('[data-page]')];
  const steps = [...root.querySelectorAll('[data-step-indicator]')];
  const actionOptions = [...root.querySelectorAll('[data-action]')];
  const clientToggleButtons = [...root.querySelectorAll('[data-client-toggle]')];
  const backButton = document.getElementById('dc-back');
  const nextButton = document.getElementById('dc-next');
  const licenseAccepted = document.getElementById('dc-license-accepted');
  const progressTitle = document.getElementById('dc-progress-title');
  const progressIcon = document.getElementById('dc-progress-icon');
  const progressFill = document.getElementById('dc-progress-fill');
  const progressTrack = document.getElementById('dc-progress-track');
  const logLines = document.getElementById('dc-log-lines');
  const logDisplay = document.getElementById('dc-log-display');
  const browseOverlay = document.getElementById('dc-browse-overlay');
  const browseTitle = document.getElementById('dc-browse-title');
  const browseList = document.getElementById('dc-folder-list');
  const browseAddress = document.getElementById('dc-folder-address');
  const browseSelected = document.getElementById('dc-folder-selected');
  const browseSelectButton = document.getElementById('dc-browse-select');
  const browseBackButton = document.getElementById('dc-folder-back');
  const browseUpButton = document.getElementById('dc-folder-up');
  const minimizedOverlay = document.getElementById('dc-minimized-overlay');
  const closedOverlay = document.getElementById('dc-closed-overlay');
  const expandedBackdrop = document.getElementById('dc-expanded-backdrop');
  const expandButton = document.getElementById('dc-expand-preview');

  const ownerDiscordId = '1562110903434879088';
  const discordPfpFallback = 'assets/discord-profile-reference.png';
  const ownerProfileCacheKey = 'darkcord_web_preview_discord_avatar_v1';
  const profileAvatar = document.getElementById('dc-owner-avatar');

  const actionInfo = {
    install: {
      label: 'Install',
      pageTitle: 'Install',
      title: 'Install Darkcord',
      icon: '<path d="M18.2498 20.4999C18.664 20.4998 19 20.8355 19 21.2497C19 21.6639 18.6644 21.9998 18.2502 21.9999L5.25022 22.0037C4.836 22.0038 4.5 21.6681 4.5 21.2539C4.5 20.8397 4.83557 20.5038 5.24978 20.5037L18.2498 20.4999ZM11.6482 2.01173L11.75 2.00488C12.1297 2.00488 12.4435 2.28704 12.4932 2.65311L12.5 2.75488L12.499 16.4399L16.2208 12.7196C16.4871 12.4533 16.9038 12.4291 17.1974 12.647L17.2815 12.7197C17.5477 12.986 17.5719 13.4026 17.354 13.6962L17.2814 13.7803L12.2837 18.7769C12.0176 19.043 11.6012 19.0673 11.3076 18.8498L11.2235 18.7772L6.22003 13.7806C5.92694 13.4879 5.92661 13.0131 6.21931 12.72C6.48539 12.4535 6.90204 12.429 7.1958 12.6467L7.27997 12.7192L10.999 16.4329L11 2.75488C11 2.37519 11.2822 2.06139 11.6482 2.01173Z"/>',
      steps: [
        ['Preparing to install Darkcord…', 8],
        ['Checking selected Discord versions…', 18],
        ['Checking the DARKCORD release information…', 31],
        ['Preparing the installer package…', 45],
        ['Extracting simulated installation files…', 61],
        ['Applying the selected installation options…', 78],
        ['Finalizing the installation preview…', 94],
        ['Installation preview completed.', 100]
      ]
    },
    repair: {
      label: 'Repair',
      pageTitle: 'Repair',
      title: 'Repair Darkcord',
      icon: '<path d="M10.5001 7.75146C10.5001 4.57583 13.0745 2.00146 16.2501 2.00146C17.196 2.00146 18.0906 2.23045 18.8794 2.63666C19.0924 2.74632 19.2401 2.95107 19.2771 3.18771C19.314 3.42435 19.2358 3.66441 19.0664 3.83377L16.3006 6.59955L17.3613 7.66021L20.1398 4.88166C20.3081 4.71343 20.5461 4.635 20.7814 4.67029C21.0167 4.70557 21.2213 4.85039 21.3327 5.06057C21.759 5.86423 22.0001 6.7808 22.0001 7.75146C22.0001 10.9271 19.4258 13.5015 16.2501 13.5015C15.7895 13.5015 15.3408 13.4472 14.9104 13.3444L7.54552 20.9633C6.42372 22.1237 4.59212 22.2096 3.36665 21.1592C2.03293 20.016 1.93771 17.9855 3.15859 16.7226L10.6339 8.98949C10.5462 8.5902 10.5001 8.17585 10.5001 7.75146Z"/>',
      steps: [
        ['Preparing the repair operation…', 10],
        ['Checking selected Discord versions…', 24],
        ['Reviewing simulated DARKCORD components…', 41],
        ['Preparing replacement components…', 60],
        ['Restoring the simulated configuration…', 82],
        ['Repair preview completed.', 100]
      ]
    },
    uninstall: {
      label: 'Uninstall',
      pageTitle: 'Uninstall',
      title: 'Uninstall Darkcord',
      icon: '<path d="M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6m5 4v7m4-7v7"/>',
      steps: [
        ['Preparing the uninstall operation…', 10],
        ['Checking selected Discord versions…', 25],
        ['Locating simulated DARKCORD components…', 43],
        ['Preparing the file restoration preview…', 62],
        ['Removing simulated components…', 83],
        ['Uninstall preview completed.', 100]
      ]
    },
    uninject_thirdparty: {
      label: 'Uninject_thirdparty',
      pageTitle: 'Uninstall Vencord/Equicord',
      title: 'Uninstall Vencord/Equicord',
      icon: '<path d="M18.36 6.64a9 9 0 1 1-12.73 0M12 2v10"/>',
      steps: [
        ['Preparing the third-party uninstall preview…', 12],
        ['Checking selected Discord versions…', 28],
        ['Looking for simulated Vencord/Equicord components…', 48],
        ['Preparing cleanup operations…', 71],
        ['Finalizing third-party cleanup preview…', 100]
      ]
    },
    sync_plugins: {
      label: 'Sync_plugins',
      pageTitle: 'Sync Plugins',
      title: 'Sync Plugins',
      icon: '<path d="M23 4v6h-6M1 20v-6h6M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>',
      steps: [
        ['Preparing plugin synchronization preview…', 12],
        ['Loading the simulated plugin list…', 30],
        ['Comparing local and remote plugin states…', 52],
        ['Preparing plugin update operations…', 76],
        ['Plugin synchronization preview completed.', 100]
      ]
    }
  };

  const clients = {
    stable: {
      name: 'Discord', folder: 'Discord', path: '', found: false, selected: false,
      defaultParts: ['C:', 'Users', 'Darko', 'AppData', 'Local', 'Discord']
    },
    ptb: {
      name: 'Discord PTB', folder: 'DiscordPTB', path: '', found: false, selected: false,
      defaultParts: ['C:', 'Users', 'Darko', 'AppData', 'Local', 'DiscordPTB']
    },
    canary: {
      name: 'Discord Canary', folder: 'DiscordCanary', path: '', found: false, selected: false,
      defaultParts: ['C:', 'Users', 'Darko', 'AppData', 'Local', 'DiscordCanary']
    },
    phoenix: {
      name: 'Discord Phoenix', folder: 'DiscordPhoenix', path: '', found: false, selected: false,
      defaultParts: ['C:', 'Users', 'Darko', 'AppData', 'Local', 'DiscordPhoenix']
    }
  };

  // The real installer opens on License. The supplied reference screenshot is
  // already on Mode with License completed, so the preview starts there too.
  let currentStep = 2;
  let selectedAction = 'install';
  let simulationTimer = null;
  let simulationRunId = 0;
  let simulationRunning = false;
  let simulationComplete = false;
  let browseTarget = null;
  let folderPathParts = [];
  let folderHistory = [];
  let expanded = false;
  let starAnimationFrame = null;

  const pathText = parts => parts.join('\\');
  const selectedClientKeys = () => Object.keys(clients).filter(key => clients[key].found && clients[key].selected);
  const selectedClientNames = () => selectedClientKeys().map(key => clients[key].name);

  function setProgress(percent) {
    const bounded = Math.max(0, Math.min(100, Number(percent) || 0));
    if (progressFill) progressFill.style.width = `${bounded}%`;
    if (progressTrack) progressTrack.setAttribute('aria-valuenow', String(bounded));
  }

  function updateStepRail() {
    steps.forEach(step => {
      const number = Number(step.dataset.stepIndicator);
      const active = number === currentStep;
      const complete = number < currentStep;
      step.classList.toggle('is-active', active);
      step.classList.toggle('is-complete', complete);
      step.classList.toggle('is-pending', !active && !complete);
      const numberNode = step.querySelector('.dc-step-num');
      if (numberNode) numberNode.textContent = complete ? '✓' : String(number);
      if (active) step.setAttribute('aria-current', 'step');
      else step.removeAttribute('aria-current');
    });
  }

  function updateClientCard(key) {
    const client = clients[key];
    const card = root.querySelector(`[data-client-card="${key}"]`);
    const toggle = root.querySelector(`[data-client-toggle="${key}"]`);
    const description = root.querySelector(`[data-path-description="${key}"]`);
    if (!client || !card || !toggle) return;

    card.classList.toggle('is-selected', client.selected);
    card.classList.toggle('is-unavailable', !client.found);
    card.classList.toggle('is-available', client.found);
    toggle.disabled = false;
    toggle.setAttribute('aria-pressed', String(client.selected));
    if (description) description.textContent = client.found ? client.path : 'Not Found';
  }

  function updateFooter() {
    const running = simulationRunning;
    backButton.disabled = currentStep === 1 || running;

    if (currentStep === 1) {
      nextButton.textContent = 'Next';
      nextButton.disabled = !licenseAccepted.checked || running;
    } else if (currentStep === 2) {
      nextButton.textContent = 'Next';
      nextButton.disabled = false;
    } else if (currentStep === 3) {
      nextButton.textContent = actionInfo[selectedAction].label;
      nextButton.disabled = selectedClientKeys().length === 0 || running;
    } else {
      nextButton.textContent = simulationComplete ? 'Close' : 'Next';
      nextButton.disabled = !simulationComplete || running;
    }
  }

  function appendLog(text) {
    if (logLines.textContent.trim() === 'Preparing preview…') logLines.textContent = '';
    const line = document.createElement('div');
    line.className = 'dc-log-line';
    line.textContent = text;
    logLines.appendChild(line);
    if (logDisplay) logDisplay.scrollTop = logDisplay.scrollHeight;
  }

  function stopSimulation() {
    simulationRunId += 1;
    if (simulationTimer) {
      clearTimeout(simulationTimer);
      simulationTimer = null;
    }
    simulationRunning = false;
    simulationComplete = false;
  }

  function resetSimulation() {
    stopSimulation();
    setProgress(0);
    logLines.textContent = 'Preparing preview…';
  }

  function startSimulation() {
    resetSimulation();
    simulationRunning = true;
    updateFooter();

    const runId = simulationRunId;
    const info = actionInfo[selectedAction];
    const targets = selectedAction === 'sync_plugins' ? ['Plugin profile'] : selectedClientNames();
    appendLog(`[DARKCORD] ${info.title}`);
    appendLog(`[PREVIEW] Selected targets: ${targets.length ? targets.join(', ') : 'Default plugin profile'}`);
    appendLog('[PREVIEW] Simulation mode enabled — no system changes will be made.');

    const sequence = [...info.steps];
    let index = 0;
    const advance = () => {
      if (runId !== simulationRunId || currentStep !== 4) return;
      if (index >= sequence.length) {
        simulationRunning = false;
        simulationComplete = true;
        setProgress(100);
        appendLog('[PREVIEW] Complete. No files, Discord clients, or settings were changed.');
        updateFooter();
        return;
      }
      const [message, percent] = sequence[index++];
      appendLog(`[${String(percent).padStart(3, ' ')}%] ${message}`);
      setProgress(percent);
      simulationTimer = window.setTimeout(advance, 560);
    };
    simulationTimer = window.setTimeout(advance, 240);
  }

  function renderStep(step, { run = false } = {}) {
    const nextStep = Math.max(1, Math.min(4, Number(step) || 1));
    if (currentStep === 4 && nextStep !== 4) resetSimulation();
    currentStep = nextStep;

    pages.forEach(page => {
      const active = Number(page.dataset.page) === currentStep;
      page.hidden = !active;
      page.classList.toggle('is-active', active);
    });

    updateStepRail();
    if (currentStep === 4) {
      const info = actionInfo[selectedAction];
      progressTitle.textContent = info.pageTitle;
      progressIcon.innerHTML = info.icon;
      if (run) startSimulation();
    }
    updateFooter();
  }

  function setAction(action) {
    if (!actionInfo[action]) return;
    selectedAction = action;
    actionOptions.forEach(option => {
      const selected = option.dataset.action === selectedAction;
      option.classList.toggle('is-selected', selected);
      option.setAttribute('aria-checked', String(selected));
      option.tabIndex = selected ? 0 : -1;
    });
    updateFooter();
  }

  // Action radio group mirrors the original installer, including arrow keys.
  actionOptions.forEach(option => {
    option.addEventListener('click', () => setAction(option.dataset.action));
    option.addEventListener('keydown', event => {
      if (!['ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight'].includes(event.key)) return;
      event.preventDefault();
      const index = actionOptions.indexOf(option);
      const delta = event.key === 'ArrowDown' || event.key === 'ArrowRight' ? 1 : -1;
      const nextIndex = (index + delta + actionOptions.length) % actionOptions.length;
      actionOptions[nextIndex].focus();
      setAction(actionOptions[nextIndex].dataset.action);
    });
  });

  // Clicking a version uses a simulated default resources directory.
  // Browse remains available for choosing another simulated path.
  clientToggleButtons.forEach(button => {
    button.addEventListener('click', () => {
      const key = button.dataset.clientToggle;
      const client = clients[key];
      if (!client) return;
      if (!client.found) {
        client.path = pathText([...client.defaultParts, 'app-1.0.9222', 'resources']);
        client.found = true;
        client.selected = true;
      } else {
        client.selected = !client.selected;
      }
      updateClientCard(key);
      updateFooter();
    });
  });

  Object.keys(clients).forEach(updateClientCard);

  // Simulated Windows folder chooser -------------------------------------------------
  const folderSvg = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6.5A1.5 1.5 0 0 1 4.5 5h5l2 2h8A1.5 1.5 0 0 1 21 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17.5z"/></svg>';
  const fileSvg = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 2.5h8l4 4v15H6z"/><path d="M14 2.5v4h4M9 12h6M9 16h6"/></svg>';

  function closeFolderPicker() {
    browseOverlay.hidden = true;
    browseTarget = null;
    folderPathParts = [];
    folderHistory = [];
  }

  function openFolderPicker(key) {
    if (!clients[key]) return;
    browseTarget = key;
    folderPathParts = [...clients[key].defaultParts];
    folderHistory = [];
    browseTitle.textContent = `Browsing to ${clients[key].name}`;
    renderFolderPicker();
    browseOverlay.hidden = false;
    const cancelButton = document.getElementById('dc-browse-cancel');
    if (cancelButton) cancelButton.focus();
  }

  function directoriesAt(parts) {
    const p = parts.join('\\');
    const known = {
      'C:': ['Users', 'Program Files', 'Program Files (x86)', 'Windows'],
      'C:\\Users': ['Darko', 'Public'],
      'C:\\Users\\Darko': ['AppData', 'Desktop', 'Documents', 'Downloads', 'Pictures'],
      'C:\\Users\\Darko\\AppData': ['Local', 'Roaming'],
      'C:\\Users\\Darko\\AppData\\Local': ['Discord', 'DiscordPTB', 'DiscordCanary', 'DiscordPhoenix', 'Temp'],
      'C:\\Users\\Darko\\AppData\\Local\\Discord': ['app-1.0.9222', 'app-1.0.9201'],
      'C:\\Users\\Darko\\AppData\\Local\\DiscordPTB': ['app-1.0.9222', 'app-1.0.9201'],
      'C:\\Users\\Darko\\AppData\\Local\\DiscordCanary': ['app-1.0.9222', 'app-1.0.9201'],
      'C:\\Users\\Darko\\AppData\\Local\\DiscordPhoenix': ['app-1.0.9222', 'app-1.0.9201'],
      'C:\\Users\\Darko\\AppData\\Local\\Discord\\app-1.0.9222': ['resources'],
      'C:\\Users\\Darko\\AppData\\Local\\Discord\\app-1.0.9201': ['resources'],
      'C:\\Users\\Darko\\AppData\\Local\\DiscordPTB\\app-1.0.9222': ['resources'],
      'C:\\Users\\Darko\\AppData\\Local\\DiscordPTB\\app-1.0.9201': ['resources'],
      'C:\\Users\\Darko\\AppData\\Local\\DiscordCanary\\app-1.0.9222': ['resources'],
      'C:\\Users\\Darko\\AppData\\Local\\DiscordCanary\\app-1.0.9201': ['resources'],
      'C:\\Users\\Darko\\AppData\\Local\\DiscordPhoenix\\app-1.0.9222': ['resources'],
      'C:\\Users\\Darko\\AppData\\Local\\DiscordPhoenix\\app-1.0.9201': ['resources']
    };
    if (p.endsWith('\\resources')) return [];
    return known[p] || [];
  }

  function pushFolderPath(parts) {
    folderHistory.push([...folderPathParts]);
    folderPathParts = [...parts];
    renderFolderPicker();
  }

  function renderFolderAddress() {
    browseAddress.textContent = '';
    folderPathParts.forEach((part, index) => {
      if (index > 0) {
        const separator = document.createElement('i');
        separator.textContent = '›';
        browseAddress.append(separator);
      }
      const crumb = document.createElement('button');
      crumb.type = 'button';
      crumb.textContent = part;
      crumb.addEventListener('click', () => {
        pushFolderPath(folderPathParts.slice(0, index + 1));
      });
      browseAddress.append(crumb);
    });
  }

  function addFolderEntry(name, type = 'File folder', isFile = false) {
    const row = document.createElement(isFile ? 'div' : 'button');
    if (!isFile) row.type = 'button';
    row.className = 'dc-folder-entry';
    const label = document.createElement('span');
    label.className = 'dc-folder-entry-name';
    label.innerHTML = isFile ? fileSvg : folderSvg;
    const text = document.createElement('span');
    text.textContent = name;
    label.append(text);
    const kind = document.createElement('span');
    kind.className = 'dc-folder-entry-type';
    kind.textContent = type;
    row.append(label, kind);
    if (!isFile) row.addEventListener('click', () => pushFolderPath([...folderPathParts, name]));
    browseList.append(row);
  }

  function renderFolderPicker() {
    renderFolderAddress();
    browseList.innerHTML = '';
    const folders = directoriesAt(folderPathParts);
    folders.forEach(name => addFolderEntry(name));

    const current = folderPathParts[folderPathParts.length - 1] || '';
    const fullPath = pathText(folderPathParts).toLowerCase();
    const insideDiscord = fullPath.includes('\\discord');
    const isResources = current.toLowerCase() === 'resources' && insideDiscord;
    const isAppVersion = /^app-\d/i.test(current) && insideDiscord;
    if (isResources) {
      addFolderEntry('app.asar', 'Application archive', true);
      addFolderEntry('discord_desktop_core', 'File folder');
    }
    if (!folders.length && !isResources) {
      const empty = document.createElement('div');
      empty.className = 'dc-folder-empty';
      empty.textContent = 'This folder is empty.';
      browseList.append(empty);
    }

    browseBackButton.disabled = folderHistory.length === 0;
    browseUpButton.disabled = folderPathParts.length <= 1;
    // The real installer accepts either the resources directory itself or its
    // app-version parent (validatePath resolves the parent's resources child).
    const selectedParts = isResources ? folderPathParts : (isAppVersion ? [...folderPathParts, 'resources'] : []);
    const selectedPath = selectedParts.length ? pathText(selectedParts) : '';
    browseSelected.textContent = selectedPath || 'Select a Discord resources folder';
    browseSelectButton.disabled = !selectedPath;
  }

  root.querySelectorAll('[data-browse]').forEach(button => {
    button.addEventListener('click', () => openFolderPicker(button.dataset.browse));
  });

  document.getElementById('dc-browse-cancel').addEventListener('click', closeFolderPicker);
  document.getElementById('dc-browse-close').addEventListener('click', closeFolderPicker);
  browseOverlay.addEventListener('click', event => {
    if (event.target === browseOverlay) closeFolderPicker();
  });
  browseBackButton.addEventListener('click', () => {
    if (!folderHistory.length) return;
    folderPathParts = folderHistory.pop();
    renderFolderPicker();
  });
  browseUpButton.addEventListener('click', () => {
    if (folderPathParts.length <= 1) return;
    pushFolderPath(folderPathParts.slice(0, -1));
  });
  root.querySelectorAll('[data-folder-place]').forEach(button => {
    button.addEventListener('click', () => {
      const place = button.dataset.folderPlace;
      const quickPaths = {
        desktop: ['C:', 'Users', 'Darko', 'Desktop'],
        downloads: ['C:', 'Users', 'Darko', 'Downloads'],
        documents: ['C:', 'Users', 'Darko', 'Documents'],
        'this-pc': ['C:'],
        drive: ['C:']
      };
      pushFolderPath(quickPaths[place] || ['C:']);
      root.querySelectorAll('[data-folder-place]').forEach(item => item.classList.toggle('is-active', item === button));
    });
  });

  browseSelectButton.addEventListener('click', () => {
    if (!browseTarget || browseSelectButton.disabled) return;
    const current = folderPathParts[folderPathParts.length - 1] || '';
    const selectedParts = current.toLowerCase() === 'resources' ? folderPathParts : [...folderPathParts, 'resources'];
    const selectedPath = pathText(selectedParts);
    const client = clients[browseTarget];
    client.path = selectedPath;
    client.found = true;
    client.selected = true;
    updateClientCard(browseTarget);
    closeFolderPicker();
    updateFooter();
  });

  // License acceptance controls whether the first screen can proceed.
  licenseAccepted.addEventListener('change', updateFooter);

  // Footer navigation follows the original Electron routes.
  backButton.addEventListener('click', () => {
    if (backButton.disabled) return;
    if (currentStep === 2) renderStep(1);
    else if (currentStep === 3) renderStep(2);
    else if (currentStep === 4) renderStep(selectedAction === 'sync_plugins' ? 2 : 3);
  });

  nextButton.addEventListener('click', () => {
    if (nextButton.disabled) return;
    if (currentStep === 1) {
      if (!licenseAccepted.checked) return;
      renderStep(2);
    } else if (currentStep === 2) {
      // Sync Plugins skips the Discord-version route in the real installer.
      if (selectedAction === 'sync_plugins') renderStep(4, { run: true });
      else renderStep(3);
    } else if (currentStep === 3) {
      if (selectedClientKeys().length) renderStep(4, { run: true });
    } else if (currentStep === 4 && simulationComplete) {
      closePreview();
    }
  });

  // Window chrome is simulated for the web preview.
  function minimizePreview() { minimizedOverlay.hidden = false; }
  function restorePreview() { minimizedOverlay.hidden = true; }
  function closePreview() {
    closedOverlay.hidden = false;
    minimizedOverlay.hidden = true;
  }
  document.getElementById('dc-minimize').addEventListener('click', minimizePreview);
  document.getElementById('dc-close').addEventListener('click', closePreview);
  document.getElementById('dc-restore').addEventListener('click', restorePreview);
  document.getElementById('dc-reopen').addEventListener('click', () => { closedOverlay.hidden = true; });

  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
    const helper = document.createElement('textarea');
    helper.value = text;
    helper.setAttribute('readonly', '');
    helper.style.position = 'fixed';
    helper.style.opacity = '0';
    document.body.append(helper);
    helper.select();
    const ok = document.execCommand('copy');
    helper.remove();
    return ok;
  }

  const copyLicense = document.getElementById('dc-copy-license');
  copyLicense.addEventListener('click', async () => {
    const text = root.querySelector('.dc-license-scroll pre').textContent;
    try {
      const ok = await copyText(text);
      copyLicense.textContent = ok ? 'Copied!' : 'Copy unavailable';
    } catch { copyLicense.textContent = 'Copy unavailable'; }
    window.setTimeout(() => { copyLicense.textContent = 'Copy'; }, 1400);
  });

  document.getElementById('dc-copy-log').addEventListener('click', async () => {
    const button = document.getElementById('dc-copy-log');
    try {
      const ok = await copyText(logLines.innerText);
      button.textContent = ok ? 'Copied!' : 'Copy unavailable';
    } catch { button.textContent = 'Copy unavailable'; }
    window.setTimeout(() => { button.textContent = 'Copy'; }, 1400);
  });

  // Expand the preview so visitors can inspect/use the full 842×542 window.
  function closeExpanded() {
    expanded = false;
    root.classList.remove('is-expanded');
    expandedBackdrop.hidden = true;
    document.body.classList.remove('dc-preview-expanded');
    expandButton.textContent = 'Expand preview ↗';
    updateScale();
  }
  expandButton.addEventListener('click', () => {
    expanded = !expanded;
    root.classList.toggle('is-expanded', expanded);
    expandedBackdrop.hidden = !expanded;
    document.body.classList.toggle('dc-preview-expanded', expanded);
    expandButton.textContent = expanded ? 'Exit expanded preview ✕' : 'Expand preview ↗';
    updateScale();
  });
  expandedBackdrop.addEventListener('click', closeExpanded);

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      if (!browseOverlay.hidden) closeFolderPicker();
      else if (expanded) closeExpanded();
      else if (!minimizedOverlay.hidden) restorePreview();
    }
    if (event.ctrlKey && event.key === 'ArrowLeft' && !backButton.disabled) backButton.click();
    if (event.ctrlKey && event.key === 'ArrowRight' && !nextButton.disabled) nextButton.click();
  });

  function updateScale() {
    if (!root || !stage) return;
    const width = root.clientWidth || 1;
    const height = root.clientHeight || 1;
    const scale = Math.min(width / 842, height / 542);
    stage.style.setProperty('--dc-scale', String(scale));
  }
  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(updateScale);
    observer.observe(root);
  } else {
    window.addEventListener('resize', updateScale);
  }

  // Original installer shooting-star animation, reproduced on the same layer.
  function startShootingStars() {
    if (!canvas || !canvas.getContext || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const context = canvas.getContext('2d');
    if (!context) return;
    const stars = [];
    const maximum = 16;
    const resize = () => {
      canvas.width = canvas.offsetWidth || 840;
      canvas.height = canvas.offsetHeight || 540;
    };
    resize();
    window.addEventListener('resize', resize);

    const createStar = () => {
      const angle = Math.random() * Math.PI * 0.22 + Math.PI * 0.12;
      const speed = Math.random() * 2 + 0.9;
      return {
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height * 0.65,
        length: Math.random() * 80 + 45,
        speed,
        dx: Math.cos(angle) * speed,
        dy: Math.sin(angle) * speed,
        opacity: Math.random() * 0.55 + 0.4,
        life: 0,
        maxLife: Math.floor(Math.random() * 100 + 60)
      };
    };

    const draw = () => {
      context.clearRect(0, 0, canvas.width, canvas.height);
      if (stars.length < maximum && Math.random() < 0.04) stars.push(createStar());
      for (let index = stars.length - 1; index >= 0; index--) {
        const star = stars[index];
        const t = star.life / star.maxLife;
        const alpha = star.opacity * Math.sin(t * Math.PI);
        const x2 = star.x - star.dx * (star.length / star.speed);
        const y2 = star.y - star.dy * (star.length / star.speed);
        const gradient = context.createLinearGradient(x2, y2, star.x, star.y);
        gradient.addColorStop(0, 'rgba(168, 85, 247, 0)');
        gradient.addColorStop(1, `rgba(233, 213, 255, ${alpha})`);
        context.beginPath();
        context.moveTo(x2, y2);
        context.lineTo(star.x, star.y);
        context.strokeStyle = gradient;
        context.lineWidth = 1.6;
        context.stroke();
        star.x += star.dx;
        star.y += star.dy;
        star.life += 1;
        if (star.life >= star.maxLife) stars.splice(index, 1);
      }
      starAnimationFrame = window.requestAnimationFrame(draw);
    };
    draw();
    return () => {
      if (starAnimationFrame) window.cancelAnimationFrame(starAnimationFrame);
      window.removeEventListener('resize', resize);
    };
  }

  updateScale();
  startShootingStars();

  // Discord identity stays out of the sidebar: the row represents GitHub.
  // The avatar is the Discord PFP fetched with the very same owner ID and
  // provider endpoints used by the original installer, with a screenshot crop
  // as an immediate fallback if those services are blocked by browser CORS.
  function discordCdnAvatar(hash) {
    if (!hash) return '';
    const value = String(hash);
    const extension = value.startsWith('a_') ? 'gif' : 'png';
    return `https://cdn.discordapp.com/avatars/${ownerDiscordId}/${value}.${extension}?size=128`;
  }

  async function fetchProfileJson(url) {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 3500);
    try {
      const response = await fetch(url, {
        signal: controller.signal,
        headers: { Accept: 'application/json' },
        cache: 'no-store'
      });
      if (!response.ok) return null;
      return await response.json();
    } catch {
      return null;
    } finally {
      window.clearTimeout(timeout);
    }
  }

  function avatarUrlFromLookup(data) {
    if (data?.avatar?.id) return discordCdnAvatar(data.avatar.id);
    if (data?.avatar?.link) return data.avatar.link;
    return '';
  }
  function avatarUrlFromJapi(data) {
    const user = data?.data;
    if (user?.avatar) return discordCdnAvatar(user.avatar);
    if (user?.avatarURL) return user.avatarURL;
    return '';
  }
  function avatarUrlFromLanyard(data) {
    const user = data?.data?.discord_user;
    if (user?.avatar) return discordCdnAvatar(user.avatar);
    return '';
  }

  async function loadDiscordAvatar() {
    if (!profileAvatar) return;
    try {
      const cached = window.localStorage.getItem(ownerProfileCacheKey);
      if (cached) profileAvatar.src = cached;
    } catch { /* Storage may be disabled in private browsing. */ }

    const urls = [
      `https://discordlookup.mesalytic.moe/v1/user/${ownerDiscordId}`,
      `https://japi.rest/discord/v1/user/${ownerDiscordId}`,
      `https://api.lanyard.rest/v1/users/${ownerDiscordId}`
    ];
    const results = await Promise.all(urls.map(fetchProfileJson));
    const candidates = [
      avatarUrlFromLookup(results[0]),
      avatarUrlFromJapi(results[1]),
      avatarUrlFromLanyard(results[2])
    ].filter(Boolean);
    if (!candidates.length) return;

    // Try the providers in source order; a failed CDN URL falls back locally.
    for (const url of candidates) {
      const loaded = await new Promise(resolve => {
        const probe = new Image();
        probe.onload = () => resolve(true);
        probe.onerror = () => resolve(false);
        probe.referrerPolicy = 'no-referrer';
        probe.src = url;
      });
      if (!loaded) continue;
      profileAvatar.src = url;
      try { window.localStorage.setItem(ownerProfileCacheKey, url); } catch { /* ignore */ }
      return;
    }
  }

  if (profileAvatar) {
    profileAvatar.addEventListener('error', () => {
      const fallbackUrl = new URL(discordPfpFallback, document.baseURI).href;
      if (profileAvatar.src !== fallbackUrl) profileAvatar.src = discordPfpFallback;
    });
    loadDiscordAvatar();
  }

  // Initial state mirrors the user-provided reference: License complete, Mode active.
  licenseAccepted.checked = true;
  setAction('install');
  renderStep(2);
})();
