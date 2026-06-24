// Pro Activation Script for Website Password Protector

document.addEventListener('DOMContentLoaded', () => {
  const activationPanel = document.getElementById('activation-panel');
  const successPanel = document.getElementById('success-panel');
  const licenseInput = document.getElementById('license-input');
  const btnActivate = document.getElementById('btn-activate');
  const btnDeactivate = document.getElementById('btn-deactivate');
  const errorMessage = document.getElementById('error-message');

  // Check current status on page load
  function checkStatus() {
    chrome.runtime.sendMessage({ action: 'checkProStatus' }, (response) => {
      if (response && response.isPro) {
        activationPanel.style.display = 'none';
        successPanel.style.display = 'block';
      } else {
        activationPanel.style.display = 'block';
        successPanel.style.display = 'none';
      }
    });
  }

  // Handle Activation
  btnActivate.addEventListener('click', () => {
    const key = licenseInput.value.trim();
    if (!key) {
      showError('Please enter a license key.');
      return;
    }

    errorMessage.textContent = 'Verifying key...';
    errorMessage.className = 'message';

    chrome.runtime.sendMessage({ action: 'activatePro', licenseKey: key }, (response) => {
      if (response && response.success) {
        licenseInput.value = '';
        errorMessage.textContent = '';
        checkStatus();
      } else {
        showError(response ? response.error : 'Activation failed.');
      }
    });
  });

  // Handle Deactivation
  btnDeactivate.addEventListener('click', () => {
    chrome.runtime.sendMessage({ action: 'deactivatePro' }, (response) => {
      if (response && response.success) {
        checkStatus();
      }
    });
  });

  function showError(msg) {
    errorMessage.textContent = msg;
    errorMessage.className = 'message error';
  }

  // Init
  checkStatus();
});
