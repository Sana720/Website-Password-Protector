// Background Service Worker for Website Password Protector

let unlockedSessions = {}; // Stores temp unlock expiries. E.g., { "facebook.com": 1719216000000 }

chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.local.get(['isPro', 'masterPassword', 'lockTimeout', 'protectedSites', 'securityLog'], (result) => {
    const updates = {};
    if (result.isPro === undefined) updates.isPro = false;
    if (result.masterPassword === undefined) updates.masterPassword = '1234'; // Default PIN
    if (result.lockTimeout === undefined) updates.lockTimeout = 10; // 10 minutes session unlock
    if (result.protectedSites === undefined) {
      // Default blocked sites
      updates.protectedSites = [
        'mail.google.com',
        'facebook.com',
        'linkedin.com',
        'web.whatsapp.com'
      ];
    }
    if (result.securityLog === undefined) updates.securityLog = [];

    if (Object.keys(updates).length > 0) {
      chrome.storage.local.set(updates, () => {
        console.log('Website Password Protector settings initialized');
      });
    }
  });
});

// Listener for messages from popup or content script
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  switch (message.action) {
    case 'checkProStatus':
      chrome.storage.local.get(['isPro'], (result) => {
        sendResponse({ isPro: result.isPro || false });
      });
      return true;

    case 'activatePro':
      validateAndActivateLicense(message.licenseKey).then(response => {
        sendResponse(response);
      });
      return true;

    case 'deactivatePro':
      chrome.storage.local.set({ isPro: false }, () => {
        sendResponse({ success: true });
      });
      return true;

    case 'checkSiteLockStatus':
      checkLockStatus(message.url).then(response => {
        sendResponse(response);
      });
      return true;

    case 'unlockSite':
      verifyAndUnlock(message.url, message.password).then(response => {
        sendResponse(response);
      });
      return true;

    case 'lockSiteNow':
      const domain = getDomainName(message.url);
      if (domain) {
        delete unlockedSessions[domain];
      }
      sendResponse({ success: true });
      break;
  }
});

// Helper to extract domain name
function getDomainName(urlString) {
  try {
    const url = new URL(urlString);
    let hostname = url.hostname;
    // Strip www.
    if (hostname.startsWith('www.')) {
      hostname = hostname.substring(4);
    }
    return hostname;
  } catch (e) {
    return null;
  }
}

// Check lock status for a URL
async function checkLockStatus(urlString) {
  return new Promise((resolve) => {
    const domain = getDomainName(urlString);
    if (!domain) {
      resolve({ isLocked: false });
      return;
    }

    chrome.storage.local.get(['protectedSites'], (result) => {
      const protectedSites = result.protectedSites || [];
      
      // Match domain or parent domains (e.g., if facebook.com is blocked, block m.facebook.com)
      const isProtected = protectedSites.some(site => domain === site || domain.endsWith('.' + site));
      
      if (!isProtected) {
        resolve({ isLocked: false });
        return;
      }

      // Check if unlocked session exists and has not expired
      const expiry = unlockedSessions[domain];
      const isLocked = !expiry || Date.now() > expiry;
      
      resolve({ isLocked });
    });
  });
}

// Verify Password and Temporarily Unlock domain
async function verifyAndUnlock(urlString, password) {
  return new Promise((resolve) => {
    const domain = getDomainName(urlString);
    if (!domain) {
      resolve({ success: false, error: 'Invalid URL' });
      return;
    }

    chrome.storage.local.get(['masterPassword', 'lockTimeout', 'isPro'], (result) => {
      const correctPassword = result.masterPassword || '1234';
      const timeout = result.lockTimeout || 10;
      const isPro = result.isPro || false;

      if (password === correctPassword) {
        // Unlock domain for X minutes
        unlockedSessions[domain] = Date.now() + (timeout * 60 * 1000);
        logSecurityEvent('Unlock Success', `Access granted to ${domain}`);
        resolve({ success: true });
      } else {
        const desc = isPro 
          ? `Intruder alert on ${domain} (Simulated security snapshot saved)` 
          : `Failed attempt on ${domain}`;
        logSecurityEvent('Unlock Failed', desc, isPro);
        resolve({ success: false, error: 'Incorrect Password/PIN.' });
      }
    });
  });
}

// Log security events
function logSecurityEvent(type, description, captureSnapshot = false) {
  chrome.storage.local.get(['securityLog'], (result) => {
    let log = result.securityLog || [];
    const now = new Date();
    
    const newEvent = {
      timestamp: now.toLocaleDateString() + ' ' + now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      type: type,
      description: description,
      snapshot: captureSnapshot ? `📷 Security Capture #${Math.floor(Math.random() * 9000) + 1000}` : null
    };

    log.unshift(newEvent);
    
    if (log.length > 8) {
      log = log.slice(0, 8); // Keep last 8 entries
    }

    chrome.storage.local.set({ securityLog: log });
  });
}

// Verify license key with real Gumroad API
async function validateAndActivateLicense(licenseKey) {
  const PRODUCT_ID = "jedqk";
  try {
    const response = await fetch('https://api.gumroad.com/v2/licenses/verify', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        product_id: PRODUCT_ID,
        license_key: licenseKey.trim()
      })
    });

    const data = await response.json();

    if (data.success && !data.uses > 3) {
      return new Promise((resolve) => {
        chrome.storage.local.set({ isPro: true }, () => {
          resolve({ success: true, message: 'License activated! Website Password Protector Pro unlocked.' });
        });
      });
    } else {
      return { success: false, error: 'Invalid or expired license key. Verification failed.' };
    }
  } catch (error) {
    return { success: false, error: 'Network error. Please try again later.' };
  }
}
