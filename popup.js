// Popup Script for Website Password Protector

document.addEventListener('DOMContentLoaded', () => {
  // Navigation Tabs
  const tabBlocklist = document.getElementById('tab-blocklist');
  const tabLogs = document.getElementById('tab-logs');
  const tabSettings = document.getElementById('tab-settings');

  // Panels
  const panelBlocklist = document.getElementById('panel-blocklist');
  const panelLogs = document.getElementById('panel-logs');
  const panelSettings = document.getElementById('panel-settings');

  // Inputs & Buttons
  const siteInput = document.getElementById('site-input');
  const btnAddSite = document.getElementById('btn-add-site');
  const blockedListContainer = document.getElementById('blocked-list-container');
  const logsContainer = document.getElementById('logs-container');
  
  const pinInput = document.getElementById('pin-input');
  const btnSavePin = document.getElementById('btn-save-pin');
  const timeoutSelect = document.getElementById('timeout-select');

  // Tier Status UI
  const tierBadge = document.getElementById('tier-badge');
  const proPromoBanner = document.getElementById('pro-promo-banner');
  const btnOpenUpgrade = document.getElementById('btn-open-upgrade');

  let isProUser = false;
  let protectedSites = [];

  // Tab Navigation Listeners
  tabBlocklist.addEventListener('click', () => {
    tabBlocklist.classList.add('active');
    tabLogs.classList.remove('active');
    tabSettings.classList.remove('active');
    panelBlocklist.classList.remove('panel-hidden');
    panelLogs.classList.add('panel-hidden');
    panelSettings.classList.add('panel-hidden');
  });

  tabLogs.addEventListener('click', () => {
    tabLogs.classList.add('active');
    tabBlocklist.classList.remove('active');
    tabSettings.classList.remove('active');
    panelLogs.classList.remove('panel-hidden');
    panelBlocklist.classList.add('panel-hidden');
    panelSettings.classList.add('panel-hidden');
    loadLogs();
  });

  tabSettings.addEventListener('click', () => {
    tabSettings.classList.add('active');
    tabBlocklist.classList.remove('active');
    tabLogs.classList.remove('active');
    panelSettings.classList.remove('panel-hidden');
    panelBlocklist.classList.add('panel-hidden');
    panelLogs.classList.add('panel-hidden');
  });

  // Initialization
  function initializePopup() {
    chrome.runtime.sendMessage({ action: 'checkProStatus' }, (response) => {
      isProUser = response ? response.isPro : false;
      updateUIForProStatus();
      loadSites();
      loadSettings();
    });
  }

  // Update layout depending on Pro state
  function updateUIForProStatus() {
    if (isProUser) {
      tierBadge.textContent = 'PRO Version';
      tierBadge.className = 'badge-pro';
      proPromoBanner.style.display = 'none';
    } else {
      tierBadge.textContent = 'Free Tier';
      tierBadge.className = 'badge-free';
      proPromoBanner.style.display = 'block';
    }
  }

  // Load and Render Blocked Sites
  function loadSites() {
    chrome.storage.local.get(['protectedSites'], (result) => {
      protectedSites = result.protectedSites || [];
      renderSites();
    });
  }

  function renderSites() {
    blockedListContainer.innerHTML = '';
    if (protectedSites.length === 0) {
      blockedListContainer.innerHTML = '<div class="empty-state">No locked websites configured.</div>';
      return;
    }

    protectedSites.forEach(site => {
      const card = document.createElement('div');
      card.className = 'site-card';

      const name = document.createElement('span');
      name.className = 'site-name';
      name.textContent = site;

      const actions = document.createElement('div');
      actions.className = 'card-actions';

      const btnLockNow = document.createElement('button');
      btnLockNow.className = 'btn-icon';
      btnLockNow.innerHTML = '🔒 Lock';
      btnLockNow.title = 'Lock site session immediately';
      btnLockNow.addEventListener('click', () => {
        chrome.runtime.sendMessage({ action: 'lockSiteNow', url: 'https://' + site }, (response) => {
          showToast(`Locked ${site} session`);
        });
      });

      const btnDelete = document.createElement('button');
      btnDelete.className = 'btn-icon btn-delete';
      btnDelete.innerHTML = '🗑️';
      btnDelete.title = 'Remove site from blocklist';
      btnDelete.addEventListener('click', () => {
        deleteSite(site);
      });

      actions.appendChild(btnLockNow);
      actions.appendChild(btnDelete);

      card.appendChild(name);
      card.appendChild(actions);

      blockedListContainer.appendChild(card);
    });
  }

  // Add Domain Block
  btnAddSite.addEventListener('click', () => {
    let domain = siteInput.value.trim().toLowerCase();
    if (!domain) return;

    // Basic cleaning (strip http/https/www)
    domain = domain.replace(/^(https?:\/\/)?(www\.)?/, '');
    // Remove paths
    domain = domain.split('/')[0];

    if (protectedSites.includes(domain)) {
      showToast('Domain is already blocked');
      return;
    }

    // Free users limit check: max 4 defaults + 3 custom = 7 total domains
    if (!isProUser && protectedSites.length >= 7) {
      showToast('🔒 Limit reached (Max 7 blocked sites on Free). Upgrade to Pro!');
      return;
    }

    protectedSites.push(domain);
    chrome.storage.local.set({ protectedSites }, () => {
      siteInput.value = '';
      renderSites();
      showToast('Website blocked!');
    });
  });

  // Delete Domain Block
  function deleteSite(site) {
    protectedSites = protectedSites.filter(s => s !== site);
    chrome.storage.local.set({ protectedSites }, () => {
      renderSites();
      showToast('Block removed');
    });
  }

  // Load and Render Security Logs
  function loadLogs() {
    chrome.storage.local.get(['securityLog'], (result) => {
      const logs = result.securityLog || [];
      renderLogs(logs);
    });
  }

  function renderLogs(logs) {
    logsContainer.innerHTML = '';
    if (logs.length === 0) {
      logsContainer.innerHTML = '<div class="empty-state">No logs recorded yet.</div>';
      return;
    }

    logs.forEach(log => {
      const card = document.createElement('div');
      card.className = 'log-card';

      const header = document.createElement('div');
      header.className = 'log-header';
      
      const typeSpan = document.createElement('span');
      typeSpan.textContent = log.type;
      typeSpan.className = log.type.includes('Success') ? 'log-success' : 'log-failed';

      const timeSpan = document.createElement('span');
      timeSpan.textContent = log.timestamp;
      timeSpan.style.color = 'var(--text-muted)';

      header.appendChild(typeSpan);
      header.appendChild(timeSpan);

      const desc = document.createElement('div');
      desc.className = 'log-desc';
      desc.textContent = log.description;

      card.appendChild(header);
      card.appendChild(desc);

      if (log.snapshot) {
        const snapBadge = document.createElement('div');
        snapBadge.className = 'snapshot-badge';
        snapBadge.textContent = log.snapshot;
        card.appendChild(snapBadge);
      }

      logsContainer.appendChild(card);
    });
  }

  // Settings: Change PIN
  btnSavePin.addEventListener('click', () => {
    const newPin = pinInput.value.trim();
    if (!newPin) {
      showToast('PIN cannot be empty');
      return;
    }

    chrome.storage.local.set({ masterPassword: newPin }, () => {
      pinInput.value = '';
      showToast('PIN changed successfully');
    });
  });

  // Settings: Timeout Change
  timeoutSelect.addEventListener('change', () => {
    const timeoutVal = parseInt(timeoutSelect.value, 10);
    chrome.storage.local.set({ lockTimeout: timeoutVal }, () => {
      showToast('Timeout updated');
    });
  });

  function loadSettings() {
    chrome.storage.local.get(['lockTimeout'], (result) => {
      if (result.lockTimeout) {
        timeoutSelect.value = result.lockTimeout;
      }
    });
  }

  // Open activation/upgrade page
  btnOpenUpgrade.addEventListener('click', () => {
    chrome.tabs.create({ url: chrome.runtime.getURL('pro_activation.html') });
  });

  // Helper Toast
  function showToast(msg) {
    const toast = document.getElementById('toast-notif');
    toast.textContent = msg;
    toast.classList.add('show');
    setTimeout(() => {
      toast.classList.remove('show');
    }, 2500);
  }

  // Initialize
  initializePopup();
});
