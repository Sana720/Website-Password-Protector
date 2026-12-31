# Privacy Policy for Website Password Protector

*Last updated: December 31, 2026*

Your privacy is important to us. This Privacy Policy explains how **Website Password Protector** ("the Extension"), operated by **Sana Ahmad (`ahmadblogs.com`)**, handles your data.

## 1. Data Collection & Local Processing
All core website locking features run **100% locally** inside your Google Chrome browser:
* **Local Credentials & Rules:** Your Master PIN, per-site custom PINs, and security recovery answers are hashed locally using salted SHA-256 (`Web Crypto API`) and stored in Chrome's `storage.local` / `storage.sync` along with your protected site rules, whitelist exceptions, schedules, daily quotas, and security logs. This data is never transmitted to our servers.
* **Biometric Unlock (Touch ID / Windows Hello):** Biometric verification uses your operating system's native WebAuthn platform authenticator locally. No biometric data is ever accessed, stored, or transmitted by the Extension or any server.
* **No Browsing History or Tracking:** The Extension does not collect, log, or transmit your browsing history. There are no analytics trackers, ads, or third-party tracking scripts.

## 2. Pro License Verification & Payments (`ahmadblogs.com`)
If you choose to upgrade to **Website Password Protector Pro**:
* **License Verification:** The Extension communicates over HTTPS with our first-party server (`https://www.ahmadblogs.com/api/license/activate` and `/validate`) solely to activate and periodically validate your Pro license key. For this purpose, it transmits your **license key**, a randomly generated **device ID**, the **product ID**, and your **purchase email address** (entered manually or retrieved via `identity.email` if signed into Chrome).
* **Payments:** Purchases are processed externally on `https://www.ahmadblogs.com/products/website-password-protector` via **PayPal** or **Cashfree**. The Extension itself never collects, processes, or stores credit card, UPI, or financial details.

## 3. Permissions Used
* **`storage`**: Saves hashed PINs, site rules, schedules, preferences, and local security logs.
* **`tabs`**: Checks active tab URLs against your protection rules, enforces Auto-Lock on Tab Switch/Close, tracks daily site time quotas, and applies Panic Lock / Snooze updates.
* **`alarms`**: Runs the Snooze auto-resume timer, daily site quota ticker, and periodic background license validation.
* **`idle`**: Automatically re-locks unlocked sites when your computer goes idle or locks.
* **`activeTab`**: Reads the current tab's domain in the popup for 1-click locking.
* **`identity` & `identity.email`**: Optionally pre-fills your signed-in Chrome profile email during Pro license activation and validation.
* **Host Permissions (`<all_urls>` and `ahmadblogs.com`)**: `<all_urls>` allows the content script to display the lock overlay on websites you choose to protect; `ahmadblogs.com` is used strictly for Pro license verification.

## 4. Data Retention & Deletion
Local data remains in your browser until you clear extension data or uninstall the Extension. To request deletion of any Pro license activation record (`customerEmail` / `deviceId`) stored on `ahmadblogs.com`, contact us at **saahmed311@gmail.com**.

## 5. Changes to This Policy
We may update this Privacy Policy from time to time. Updates will be published in this repository and linked on our Chrome Web Store listing.

## 6. Contact
For privacy questions or support, contact **saahmed311@gmail.com** or visit **https://www.ahmadblogs.com/contact**.
