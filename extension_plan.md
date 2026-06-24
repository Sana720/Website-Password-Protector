# Extension Plan: Website Password Protector

A privacy extension that locks specific websites (e.g., Gmail, Facebook, LinkedIn, WhatsApp Web) behind a password/PIN protection screen, preventing unauthorized access.

## Architecture Overview

This extension integrates background monitoring and content injection to intercept navigation to locked sites and display a full-page lock screen.

```mermaid
graph TD
    UI[popup.html / popup.js] <--> |chrome.storage.local| Storage[(Local Storage)]
    BG[background.js] <--> |chrome.storage.local| Storage
    CS[content.js] <--> |chrome.runtime| BG
    CS --> |Inject overlay / Block navigation| WebPage[Protected Tab]
```

### Components

1. **`manifest.json`**:
   - Manifest V3 configuration.
   - Permissions needed: `storage`, `tabs`, `declarativeNetRequest` (or content script matching).
   - Content scripts running on `<all_urls>` (or dynamically matches list).

2. **`popup.html` & `popup.js` (Site Manager)**:
   - Add/remove websites to/from the blocked list.
   - Master password setup and recovery key options.
   - Visual logs of unlock attempts.

3. **`background.js` (Security Hub)**:
   - Maintains session unlock state (e.g., once unlocked, site stays accessible for 15 minutes or until browser closes).
   - Validates authentication requests sent from content scripts.

4. **`content.js` (Interception Overlay)**:
   - Executes instantly on matching tabs.
   - Checks with background script if site is currently locked.
   - If locked, completely covers page with an secure lock UI overlay, blocking interaction and hiding original site content.

---

## Features Roadmap

### MVP Features (Free)
- **Lock Core Sites**: Pre-configured support to lock Gmail, Facebook, LinkedIn, and WhatsApp Web.
- **Custom Site Blocking**: Add any domain name (e.g., `reddit.com`) to the custom block list.
- **Master Password/PIN**: Secure password input with a recovery key fallback.
- **Temporary Unlock**: Once unlocked, access remains active for a configurable time (e.g., 5 mins, 1 hour, or session-based).

### Pro Features
- **Advanced Site Categories**: Block entire categories (Social Media, Entertainment, Email) with one toggle.
- **Biometric Unlock**: Support for WebAuthn (TouchID/FaceID) to unlock websites instantly.
- **Attempt Log & Photo Capture**: Log unlock attempts, with webcam snapshot triggers on incorrect password entry.

---

## Technical Specifications

### Data Schema (`chrome.storage.local`)
```json
{
  "passwordHash": "aDFkOTMyNDhh...",
  "recoveryKey": "WXYZ-ABCD-1234",
  "protectedSites": [
    "mail.google.com",
    "facebook.com",
    "linkedin.com",
    "web.whatsapp.com"
  ],
  "sessionStatus": {
    "mail.google.com": { "unlocked": true, "expiresAt": 1719219600000 }
  }
}
```
