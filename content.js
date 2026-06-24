// Content script for Website Password Protector

(function() {
  const currentUrl = window.location.href;

  // Immediately hide body content to prevent flash of content before checking lock status
  const hideStyle = document.createElement('style');
  hideStyle.id = 'temp-hide-style';
  hideStyle.textContent = 'html { display: none !important; }';
  document.documentElement.appendChild(hideStyle);

  // Send request to background to check if this site is locked
  chrome.runtime.sendMessage({ action: 'checkSiteLockStatus', url: currentUrl }, (response) => {
    if (response && response.isLocked) {
      // Keep hidden and build lock screen
      buildLockScreen();
    } else {
      // Remove temporary hide style
      if (hideStyle.parentNode) {
        hideStyle.parentNode.removeChild(hideStyle);
      }
    }
  });

  function buildLockScreen() {
    // Load Outfit font
    const fontLink = document.createElement('link');
    fontLink.rel = 'stylesheet';
    fontLink.href = 'https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&display=swap';
    document.head.appendChild(fontLink);

    // Apply strict CSS styles to hide site body children and configure overlay
    const lockStyle = document.createElement('style');
    lockStyle.id = 'permanent-lock-style';
    lockStyle.textContent = `
      body > *:not(#password-lock-overlay-container) {
        display: none !important;
      }
      html {
        display: block !important;
        background: #0f0c1b !important;
      }
      body {
        display: block !important;
        background: #0f0c1b !important;
        margin: 0 !important;
        padding: 0 !important;
        overflow: hidden !important;
      }
      #password-lock-overlay-container {
        position: fixed !important;
        top: 0 !important;
        left: 0 !important;
        width: 100vw !important;
        height: 100vh !important;
        background: #0f0c1b !important;
        z-index: 2147483647 !important;
        display: flex !important;
        justify-content: center !important;
        align-items: center !important;
        color: #f3f4f6 !important;
        font-family: 'Outfit', sans-serif !important;
      }
      .lock-card {
        width: 380px !important;
        background: rgba(255, 255, 255, 0.05) !important;
        border: 1px solid rgba(255, 255, 255, 0.08) !important;
        border-radius: 16px !important;
        padding: 28px !important;
        text-align: center !important;
        box-shadow: 0 10px 30px rgba(0,0,0,0.5) !important;
        backdrop-filter: blur(10px) !important;
      }
      .lock-icon {
        font-size: 40px !important;
        margin-bottom: 12px !important;
      }
      .lock-title {
        font-size: 20px !important;
        font-weight: 700 !important;
        margin-bottom: 6px !important;
        background: linear-gradient(135deg, #a78bfa 0%, #8b5cf6 100%) !important;
        -webkit-background-clip: text !important;
        -webkit-text-fill-color: transparent !important;
      }
      .lock-desc {
        font-size: 13px !important;
        color: #9ca3af !important;
        margin-bottom: 20px !important;
        line-height: 1.4 !important;
      }
      .input-group {
        margin-bottom: 16px !important;
      }
      .pin-input {
        width: 100% !important;
        background: rgba(0, 0, 0, 0.3) !important;
        border: 1px solid rgba(255, 255, 255, 0.08) !important;
        border-radius: 8px !important;
        padding: 10px 12px !important;
        color: #fff !important;
        font-size: 15px !important;
        text-align: center !important;
        letter-spacing: 2px !important;
        outline: none !important;
        box-sizing: border-box !important;
      }
      .pin-input:focus {
        border-color: #8b5cf6 !important;
        box-shadow: 0 0 8px rgba(139, 92, 246, 0.3) !important;
      }
      .btn-verify {
        width: 100% !important;
        background: linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%) !important;
        color: #fff !important;
        border: none !important;
        border-radius: 8px !important;
        padding: 10px !important;
        font-size: 13px !important;
        font-weight: 600 !important;
        cursor: pointer !important;
      }
      .btn-verify:hover {
        filter: brightness(1.1) !important;
      }
      .btn-biometric {
        margin-top: 10px !important;
        width: 100% !important;
        background: rgba(255, 255, 255, 0.05) !important;
        border: 1px solid rgba(255, 255, 255, 0.08) !important;
        color: #f59e0b !important;
        border-radius: 8px !important;
        padding: 10px !important;
        font-size: 12px !important;
        font-weight: 500 !important;
        cursor: pointer !important;
        display: none; /* Shown for Pro users */
        align-items: center !important;
        justify-content: center !important;
        gap: 6px !important;
      }
      .btn-biometric:hover {
        background: rgba(255, 255, 255, 0.08) !important;
      }
      .err-msg {
        color: #ef4444 !important;
        font-size: 12px !important;
        margin-top: 8px !important;
        font-weight: 500 !important;
        display: none !important;
      }
      .loader {
        display: none;
        width: 16px;
        height: 16px;
        border: 2px solid #fff;
        border-radius: 50%;
        border-top-color: transparent;
        animation: spin 1s linear infinite;
        margin: 0 auto 10px;
      }
      @keyframes spin {
        0% { transform: rotate(0deg); }
        100% { transform: rotate(360deg); }
      }
    `;
    document.head.appendChild(lockStyle);

    // Build the overlay HTML structure
    const overlay = document.createElement('div');
    overlay.id = 'password-lock-overlay-container';

    const card = document.createElement('div');
    card.className = 'lock-card';

    const icon = document.createElement('div');
    icon.className = 'lock-icon';
    icon.textContent = '🔒';

    const title = document.createElement('div');
    title.className = 'lock-title';
    title.textContent = 'Access Restricted';

    const desc = document.createElement('div');
    desc.className = 'lock-desc';
    desc.textContent = `This website is locked for security. Please enter the master password/PIN to unlock access.`;

    const loader = document.createElement('div');
    loader.className = 'loader';

    const inputGroup = document.createElement('div');
    inputGroup.className = 'input-group';

    const pinInput = document.createElement('input');
    pinInput.type = 'password';
    pinInput.className = 'pin-input';
    pinInput.placeholder = 'Enter Password';

    // Verify button
    const verifyBtn = document.createElement('button');
    verifyBtn.className = 'btn-verify';
    verifyBtn.textContent = 'Unlock Website';

    // Biometric mock button
    const bioBtn = document.createElement('button');
    bioBtn.className = 'btn-biometric';
    bioBtn.innerHTML = '👤 Mock Fingerprint Scanner';

    const errMsg = document.createElement('div');
    errMsg.className = 'err-msg';

    inputGroup.appendChild(pinInput);
    card.appendChild(icon);
    card.appendChild(title);
    card.appendChild(desc);
    card.appendChild(loader);
    card.appendChild(inputGroup);
    card.appendChild(verifyBtn);
    card.appendChild(bioBtn);
    card.appendChild(errMsg);
    overlay.appendChild(card);

    document.body.appendChild(overlay);

    // Remove the temp-hide-style immediately now that overlay is loaded
    if (hideStyle.parentNode) {
      hideStyle.parentNode.removeChild(hideStyle);
    }

    // Check Pro status to show/hide biometric lock
    chrome.runtime.sendMessage({ action: 'checkProStatus' }, (res) => {
      if (res && res.isPro) {
        bioBtn.style.display = 'flex';
      }
    });

    // Verification listeners
    const handleUnlock = () => {
      const password = pinInput.value;
      if (!password) return;

      verifyBtn.disabled = true;
      verifyBtn.textContent = 'Verifying...';
      errMsg.style.display = 'none';

      chrome.runtime.sendMessage({ action: 'unlockSite', url: currentUrl, password: password }, (res) => {
        if (res && res.success) {
          // Remove lock overlay and restore page
          overlay.remove();
          lockStyle.remove();
        } else {
          verifyBtn.disabled = false;
          verifyBtn.textContent = 'Unlock Website';
          pinInput.value = '';
          errMsg.textContent = res ? res.error : 'Incorrect Password';
          errMsg.style.display = 'block';
        }
      });
    };

    verifyBtn.addEventListener('click', handleUnlock);
    pinInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') handleUnlock();
    });

    // Biometric scanner click simulation
    bioBtn.addEventListener('click', () => {
      bioBtn.style.display = 'none';
      loader.style.display = 'block';
      desc.textContent = 'Scanning Fingerprint...';

      setTimeout(() => {
        // Authenticate automatically (mock touch ID validation success)
        chrome.storage.local.get(['masterPassword'], (result) => {
          const pass = result.masterPassword || '1234';
          chrome.runtime.sendMessage({ action: 'unlockSite', url: currentUrl, password: pass }, (res) => {
            if (res && res.success) {
              overlay.remove();
              lockStyle.remove();
            } else {
              loader.style.display = 'none';
              bioBtn.style.display = 'flex';
              desc.textContent = 'Biometric scan failed. Use master PIN.';
            }
          });
        });
      }, 1500);
    });
  }
})();
