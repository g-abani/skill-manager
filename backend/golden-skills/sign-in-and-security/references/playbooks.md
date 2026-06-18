# Sign-In and Security — Playbooks Reference

## Table of Contents

- [A — Email + Password Sign-In](#a--email--password-sign-in)
- [B — Verification Code Issues](#b--verification-code-issues)
- [C — Two-Step Verification / Adobe Account Access App](#c--two-step-verification--adobe-account-access-app)
- [D — Passkeys](#d--passkeys)
- [E — Social Sign-In](#e--social-sign-in)
- [F — QR-Code Sign-In](#f--qr-code-sign-in)
- [G — Web Works, App Fails](#g--web-works-app-fails)
- [H — Wrong Account / Auto Sign-In / Preselected Email](#h--wrong-account--auto-sign-in--preselected-email)
- [I — Wrong or Unreachable Email](#i--wrong-or-unreachable-email)
- [J — Account Recovery (Lost Factors)](#j--account-recovery-lost-factors)
- [K — Company / School-Managed Identities](#k--company--school-managed-identities)
- [L — Account Locked / Temporarily Disabled / Deactivated](#l--account-locked--temporarily-disabled--deactivated)
- [M — Acrobat Sign-Specific Sign-In Issues](#m--acrobat-sign-specific-sign-in-issues)
- [N — App UI Blocked](#n--app-ui-blocked)
- [O — Sign-In Button / Page Not Responding](#o--sign-in-button--page-not-responding)
- [P — Forced Password Reset Loop](#p--forced-password-reset-loop)
- [Q — Wrong Entrypoint / Only Sign-Up Shown](#q--wrong-entrypoint--only-sign-up-shown)

---

## A — Email + Password Sign-In

**Use when:** user forgot password, password is incorrect, or they need to reset or change it.

### Forgot / wrong password (self-service reset)
1. Go to `https://account.adobe.com`
2. Select **Get help signing in**
3. Select **Reset your password**
4. Enter the email address associated with the account
5. Verify identity using an available method (email code, SMS, Adobe Account Access app)
6. Set a new password

### Already signed in — change password
1. Go to `https://account.adobe.com`
2. Open **Sign-in and security → Password → Change**
3. Enter current password, then new password

### Important rules
- If the user is being asked for their **old password**, confirm whether they are in the
  **change-password flow** rather than the **forgot-password flow**. These are different paths.
- If two-step verification is enabled, the reset flow will require an additional verification
  step — this is expected.
- A recently changed password that is not being accepted may need a browser cache clear or
  sign-out/sign-in cycle on each device.

**Sources:**
- https://helpx.adobe.com/account/individual/sign-in-and-security/security-and-recovery/reset-adobe-password.html
- https://helpx.adobe.com/account/individual/sign-in-and-security/sign-in-methods/sign-in-to-adobe-account.html

---

## B — Verification Code Issues

**Use when:** email code or SMS code not arriving, code expired, code needs resend, rate limit
hit, or user wants to switch code delivery channel.

### Code not arriving — email
1. Check spam / junk folder
2. Confirm the email address shown matches the account email
3. Use **Resend** — wait at least 2 minutes before requesting again
4. If another factor is available, use **Choose another way to sign in**

### Code not arriving — SMS
1. Confirm the phone number shown matches the number on file
2. Use **Resend** — wait at least 2 minutes before requesting again
3. If the number is wrong or inaccessible, switch to email or another method if available

### Code expired
1. Do not enter the old code
2. Request a **new** code via Resend
3. Use only the **most recently sent** code — earlier codes are invalidated

### Rate-limited / throttled ("too many codes sent" / "wait 15 minutes")
1. Stop requesting new codes immediately — additional requests extend the wait
2. Wait out the full throttle window (typically 15–30 minutes)
3. After waiting, request **one** fresh code and use only that one
4. If another factor exists, switch to it now instead of waiting

### Rate-limited AND no code ever arrived
This combination — the system shows a throttle message but the user never received a single
code — indicates a delivery failure, not a retry problem. Waiting out the throttle will not
fix it.

Resolution:
1. Confirm the email address or phone number shown on-screen is correct
2. If correct but delivery never worked: switch to another factor immediately if one is
   available — do not keep requesting codes on the failing channel
3. If no other factor is available and delivery is confirmed broken: escalate to Adobe
   Support — this requires investigation of the IMS code-dispatch pipeline for that account
4. Do not tell the user to keep waiting through repeated throttle windows

### Error before code is sent (pre-send failure)
**Use when:** the user has correct email or phone on file, has not been throttled, and sees
an error message before any code is dispatched — not a "code not received" issue but a
failure earlier in the pipeline.

**Signals:** error appears immediately after requesting a code, before any wait; the error
is not a throttle or rate-limit message; the user confirms the contact details shown are correct.

Resolution:
1. Confirm the email address or phone number displayed on the verification screen matches
   what the user expects — a mismatch here is the most common cause
2. Try a different sign-in method if one is available (**Choose another way to sign in**)
3. Try the sign-in flow from a different browser or device — a corrupted browser session
   can trigger IMS errors before dispatch
4. If the error persists across browsers and devices with confirmed correct details: this
   indicates a back-end issue with the account's verification pipeline — escalate to Adobe
   Support; do not advise the user to keep retrying

### Switching code channel
On the verification screen, look for **"Choose another way to sign in"** or **"Use another
method"** and select email from there.

**If email appears as an option:** select it — a code will be sent to the account email
address. Continue with the sign-in.

**If email does not appear as an option:**
Email is not currently configured as a verification method on this account. The available
methods during a live sign-in are fixed to what was set up beforehand — support cannot
redirect the challenge to an unconfigured channel.

Options:
1. Complete sign-in using the phone code, then go to `https://account.adobe.com` →
   **Sign-in and security → Two-step verification** to add email as a method for future
   sign-ins
2. If the phone code itself isn't arriving, treat as **Code not arriving — SMS** above
   first to restore access, then add email as a factor afterward

**Sources:**
- https://helpx.adobe.com/account/individual/sign-in-and-security/security-and-recovery/cant-sign-in-to-adobe-account.html

---

## C — Two-Step Verification / Adobe Account Access App

**Use when:** user is prompted for a second factor; push approval or code app is failing;
phone on file is wrong; user lost access to the second factor.

### Adobe Account Access app — standard flow
1. When the sign-in screen shows the approval request, open the Adobe Account Access app
   on the registered device
2. Approve the push notification
3. If no push notification appears, tap **Use an app to generate codes** on the sign-in screen
4. Enter the 6-digit code shown in the app

### Adobe Account Access app — no prompt appearing
- Force-close and reopen the app
- Check that notifications are enabled for the app in device settings
- If code-generation mode is not offered, use **Select another way to sign in** and choose
  email if available

### Authenticator app (third-party)
1. Open the authenticator app (Google Authenticator, Microsoft Authenticator, etc.)
2. Find the Adobe entry and enter the current 6-digit code
3. Codes rotate every 30 seconds — enter promptly
4. If the code is rejected repeatedly, check that the device clock is synced

### Old phone number shown on verification screen
- If the user can still receive codes on that number, use it to complete sign-in, then update
  the number in account settings
- If the number is inaccessible: check for another method under **Select another way to sign in**
- If no other factor exists, move to Playbook J (Account Recovery)

### Lost phone / no access to second factor
1. On the verification screen, select **Select another way to sign in**
2. Choose email code if the account email is accessible
3. If no factor remains, move to Playbook J (Account Recovery)

### Company / school-managed 2SV
- 2SV policy may be enforced by the org admin or the customer's identity provider (IdP)
- Do not promise self-service removal of phone or 2SV for org-managed accounts
- Route to Playbook K (Company / School-Managed) if org controls authentication

**Sources:**
- https://helpx.adobe.com/account/individual/sign-in-and-security/sign-in-methods/cant-sign-in-using-adobe-account-access-app.html
- https://helpx.adobe.com/x-productkb/global/about-adobe-authenticator-app.html
- https://helpx.adobe.com/enterprise/using/authentication-settings.html

---

## D — Passkeys

**Use when:** user wants to set up, use, or remove a passkey; passkey sign-in is failing.

### Setting up a passkey
1. Sign in to `https://account.adobe.com`
2. Go to **Sign-in and security → Passkeys**
3. Select **Add**
4. Complete device authentication: device PIN, fingerprint, Face ID, another nearby device,
   or a USB security key

### Signing in with a passkey
1. Enter email at the Adobe sign-in page
2. Select **Sign in with passkey**
3. Complete the device authentication prompt

### Passkey sign-in failing
1. Try again — transient failures can occur
2. Fall back to **email + password** (Playbook A) to regain access
3. Once signed in, remove the failed passkey from **Sign-in and security → Passkeys** and
   re-enroll it

### Removing a passkey
- Go to `https://account.adobe.com` → **Sign-in and security → Passkeys**
- Select the passkey to remove and delete it
- **Important:** removing from Adobe does not delete the passkey credential from the device
  or platform — the device-side credential must be removed separately via device settings

**Sources:**
- https://helpx.adobe.com/manage-account/using/secure-sign-in-with-passkey.html
- https://helpx.adobe.com/account/individual/sign-in-and-security/sign-in-methods/use-passkeys-signing-in-to-adobe-account.html
- https://helpx.adobe.com/account/individual/sign-in-and-security/sign-in-methods/remove-saved-passkey.html

---

## E — Social Sign-In

**Use when:** user signs in with Google, Facebook, Apple, Microsoft, LINE, or Kakao; social
sign-in is failing; the email already exists; the user never set an Adobe password.

### Standard social sign-in
1. Go to `https://account.adobe.com`
2. Select **More sign-in options**
3. Choose the social provider
4. Complete the provider's own authentication

### Browser doesn't open from the Adobe desktop app
1. Open a browser and go to `https://account.adobe.com` directly
2. Sign in using the same social provider
3. Return to the Adobe app — it should pick up the authenticated session

### "Email already exists" on social sign-in
- This appears when an Adobe ID already exists with the same email as the social account
- The user needs to sign in with the existing Adobe password first, then link the social
  account under Sign-in and security settings

### "Email already exists" on email/password account creation
This is a different scenario from the social case above — the user is trying to create a
brand-new Adobe account with an email that already has one registered.

Resolution:
1. Confirm that the user is trying to **create** a new account, not sign in to an existing one
2. Direct them to sign in instead: go to `https://account.adobe.com` and use the existing
   account with that email address
3. If they do not remember the password for the existing account, use Playbook A
   (forgot-password flow) to regain access
4. If they are certain they have never created an Adobe account with that email, the address
   may have been used in a trial sign-up or a linked social account — still direct them to
   the forgot-password path to recover access to the existing record

### Social provider account lost or inaccessible
- If the user has an Adobe password, use email + password sign-in (Playbook A) instead
- If the account is social-only (`HAS_ADOBE_PASSWORD=false`) and the social provider is
  permanently lost, self-service recovery is not possible — escalate to Adobe Support

### Social sign-in disabled by org policy
- Common in company/school contexts
- The user must sign in with a password instead — guide to Playbook A
- Do not promise to re-enable social sign-in; this is controlled by the org admin

### Security note
Social sign-in typically skips two-step verification. For accounts with sensitive content or
paid subscriptions, encourage adding a password and enabling 2SV as a backup.

**Sources:**
- https://helpx.adobe.com/account/individual/sign-in-and-security/security-and-recovery/cant-sign-in-with-social-accounts.html

---

## F — QR-Code Sign-In

**Use when:** Adobe app is showing a QR code instead of the standard sign-in form; QR
verification is not completing.

### What this means
A QR code on the sign-in screen usually indicates an **outdated OS or Adobe app authentication
surface** — not a bad password or locked account.

### Resolution
1. On a phone or tablet, scan the QR code displayed on the Adobe app
2. Alternatively, copy the URL from the QR code into an up-to-date browser
3. Sign in with email and password (or social) in that browser
4. Return to the Adobe app and wait for sign-in to complete
5. After access is restored, update the OS and Adobe app to the latest versions to prevent
   recurrence

**Sources:**
- https://helpx.adobe.com/account/individual/sign-in-and-security/sign-in-methods/adobe-apps-request-qr-code-for-sign-in.html

---

## G — Web Works, App Fails

**Use when:** sign-in succeeds in a browser but not in the desktop or mobile app; the Adobe
document says the user is signed in but it is frozen or unresponsive.

### Interpretation
If `WEB_SIGNIN_WORKS=yes`, treat this as an **app session / cached credentials / auth-surface
issue** first — not a credential problem. Do not prescribe password resets.

### Resolution path
1. **Sign out of the app completely** — not just close it; find Sign Out in the app's account
   or help menu
2. Quit the app fully, then reopen and sign in fresh
3. If the app pre-fills the wrong account email, clear the cached session:
  - On desktop: sign out all accounts, then sign in with the correct one
  - On mobile: under app settings, find the Adobe account and sign out
4. If the app still fails after a fresh sign-in:
  - Check for app updates — an outdated app may fall back to QR-code sign-in (see Playbook F)
  - On desktop, check whether the Creative Cloud app is signed in with the same account
5. If a PDF or document shows as signed in but is frozen, close the document and reopen it;
   the web sign-in token may need time to propagate to the document surface

### Do not
- Repeatedly reset the password when browser sign-in already works
- Reclassify this as an account-management issue before ruling out the app/session cause

**Sources:**
- https://helpx.adobe.com/account/individual/sign-in-and-security/sign-in-methods/adobe-apps-request-qr-code-for-sign-in.html

---

## H — Wrong Account / Auto Sign-In / Preselected Email

**Use when:** app or browser keeps opening a different account; the sign-in page is stuck on
the wrong email; user cannot reach the account chooser.

### Interpretation
Treat this as a **cached session or account/profile picker** problem first — not an
email-change request. Only escalate to account-management if the user is trying to permanently
change the identity record after they can sign in.

### Resolution path — browser
1. Clear browser cookies and site data for adobe.com and adobelogin.com, or use a private /
   incognito window
2. Go to `https://account.adobe.com`, which should now show an unforced sign-in
3. Sign in with the correct email and password

### Resolution path — desktop app
1. Open the Creative Cloud desktop app
2. Click the profile/account icon → **Sign out**
3. Quit the Creative Cloud app completely (including background processes)
4. Relaunch and sign in with the correct account

### Resolution path — account picker / multiple profiles
- If a chooser appears with Personal / Company or School options, select the correct one
- If the chooser shows the wrong organisation, select **Use a different account** or **Sign in
  with a different email**
- If no chooser appears and the wrong account is auto-selected, clear the session as above

### Former work/school account appearing
- The account may have been added to a device-level profile that persists
- Sign out of the Adobe app, then also check the device OS for any managed accounts or
  enrolled device profiles that may be forcing the work identity

**Sources:**
- https://helpx.adobe.com/enterprise/kb/enterprise-id-faq.html

---

## I — Wrong or Unreachable Email

**Use when:** user created the account with a mistyped email; the email no longer exists; the
sign-in page does not recognise the email; the sign-in page is locked to the wrong email.

### Decision split

**If the user can still authenticate (has any working factor):**
1. Help the user sign in using an available method
2. After sign-in is restored, route to `account-management` to change the primary email

**If the user cannot authenticate at all:**
1. Stay in `sign-in-and-security`
2. Assess recovery feasibility using the factor-access button set (email / phone / AAA)
3. If the original email is mistyped and the user never had access, recovery may not be
   possible via self-service — escalate to Adobe Support
4. If a trial was created with a typo email, the user may need to start a new trial with a
   valid address

**If the email is not recognised and the account may be inactive or deleted:**
- Check `ACCOUNT_STATUS` from `getEntitlements`:
  - `pending_deletion`: the account exists but is in the deletion window — the user can
    reactivate at `https://account.adobe.com`; if they cannot sign in to do so, use the
    available factor to authenticate first
  - `deleted`: the deletion window has closed — escalate to Adobe Support; data recovery
    may still be possible depending on recency
  - `unknown` / not found: the email may have been created under a different address, or
    the account may have been fully purged — assess recovery feasibility, then escalate if
    no path exists
- If the user says they have not used the account in a long time, inactivity alone does not
  deactivate Adobe accounts; the more likely cause is a misremembered email address

### Preselected email on the login page
- This is almost always a cached session issue — see Playbook H before treating it as an
  email-change request.

**Sources:**
- https://helpx.adobe.com/account/individual/sign-in-and-security/security-and-recovery/cant-sign-in-to-adobe-account.html

---

## J — Account Recovery (Lost Factors)

**Use when:** user forgot the password AND lost access to one or more verification factors;
user says "recover my account"; user cannot receive any codes; no email or phone access.

### Core rule
Recovery feasibility depends on whether the user still controls enough factors.

### Recovery assessment — ask in this order
1. Do you still have access to the **email inbox** on the account?
2. Do you still have access to the **phone number** on the account?
3. Do you still have the **Adobe Account Access app** installed on a device?
4. Is this a **personal account** or a company/school account?

### If at least one factor remains
- Guide the user through the forgot-password + available factor flow (Playbook A + B/C as
  appropriate)

### If two-step verification is on and the user lost all factors
- Adobe's published baseline: if 2SV was enabled and the password is forgotten, the user
  generally needs access to at least **two** of: email, phone, Adobe Account Access app
- If that threshold is not met, self-service recovery is not possible
- Escalate to Adobe Support — manual identity verification may still be an option
- If recovery is confirmed impossible by Support, advise the user on creating a new account
  with a valid email address

### If no 2SV and only email lost
- Try the forgot-password flow; if the reset email arrives at an inbox the user can access,
  they are through
- If the email is permanently inaccessible, escalate to Adobe Support

**Sources:**
- https://helpx.adobe.com/account/individual/sign-in-and-security/security-and-recovery/cant-sign-in-to-adobe-account.html

---

## K — Company / School-Managed Identities

**Use when:** user says "work account," "company login," "school email," "SSO"; a previous
employee left and no one knows the password; sign-in must go through an SSO or school auth
system; admin-enforced policy appears to block self-service.

### Identity type distinctions

| Type | Who controls auth? | Self-service reset? |
|---|---|---|
| Adobe ID under org policy | User, with org policy constraints | Usually yes |
| Enterprise ID | Adobe Admin Console / org admin | No — admin must reset |
| Federated ID (SSO) | Customer's IdP (Okta, Azure AD, etc.) | No — handled by customer IT |

### Resolution path
1. Identify which identity type applies by asking whether the sign-in goes through a company
   SSO / login page, or directly to Adobe
2. If **Federated / SSO**: the user's IT or IdP admin controls the password and MFA — direct
   the user to their IT helpdesk. Do not walk through Adobe self-service steps.
3. If **Enterprise ID**: the Adobe org admin can reset the password via Admin Console →
   Users — direct the user to their Adobe admin
4. If **Adobe ID under org policy**: standard self-service password reset may work; try
   Playbook A. But 2SV enforcement may be org-controlled.
5. If the user is a former employee and no admin is available: escalate to Adobe Support with
   proof of ownership

### Do not
- Promise a consumer-style unlock or reset for org-managed identities
- Walk the user through self-service steps that org policy will silently block
- Route to `enterprise-admin` unless the issue is org configuration or provisioning — the
  end-user sign-in issue stays here; only policy/IdP configuration moves to enterprise-admin

**Sources:**
- https://helpx.adobe.com/enterprise/using/authentication-settings.html
- https://helpx.adobe.com/enterprise/kb/enterprise-id-faq.html

---

## L — Account Locked / Temporarily Disabled / Deactivated

**Use when:** user sees any message about their account being locked, disabled, or deactivated.

### Critical rule: classify the lock type first — do not treat all locked states the same.

### Type 1 — Temporary lockout after repeated failed passwords
**Typical messages:** "Try again later," "locked due to multiple failed login attempts"

Resolution:
1. Stop trying — do not attempt additional logins; each failure may extend the cooldown
2. Wait out the lockout window (typically 15–30 minutes)
3. After waiting, attempt sign-in once carefully — or use forgot-password (Playbook A) to
   reset and sign in cleanly

### Type 2 — Code-entry or resend throttling
**Typical messages:** "Too many invalid codes," "too many requests to send another verification
code," "wait before requesting another code"

Resolution:
1. Stop requesting new codes
2. Wait out the throttle window
3. Request one fresh code and use only that one
4. If another factor exists, switch to it now (see Playbook B)

### Type 3 — Deactivated account
**Typical messages:** "Your personal account has been deactivated," "Your account has been
deactivated. Please contact your support staff."

**This is not a lockout.** Do not tell the user to wait it out.

Resolution:
- If the message says "contact your support staff": this is org-managed — route to Playbook K
- If the message refers to a personal account:
  - Check whether the account is in the deletion window — if so, the user can reactivate at
    `https://account.adobe.com` (route to `account-management` after sign-in is restored)
  - If the deletion window has closed, escalate to Adobe Support

### Type 4 — Company / school-controlled lock
- Resolution requires admin or IdP involvement
- Route to Playbook K

### Type 5 — Acrobat Sign-specific lock or deactivation
- See Playbook M

### Absolute guardrails for locked accounts
- Never tell the user to keep trying
- Never treat deactivated as the same as locked
- Never promise that support can always unlock manually — some deactivated accounts require
  admin action

**Sources:**
- https://helpx.adobe.com/account/individual/sign-in-and-security/security-and-recovery/cant-sign-in-to-adobe-account.html
- https://helpx.adobe.com/sign/kb/common-errors-messages.html
- https://helpx.adobe.com/sign/kb/how-to-fix-an-error-Invalid-email-or-password-or-your-account-may-be-locked-Adobe-Sign.html

---

## M — Acrobat Sign-Specific Sign-In Issues

**Use when:** user explicitly mentions Acrobat Sign or Adobe Sign; error says "Invalid email
or password, or your account may be locked"; user is told their account is deactivated by
support staff.

### Locked / wrong password in Acrobat Sign
1. Use the Acrobat Sign-specific password reset:
  - Go to the Acrobat Sign sign-in page
  - Select **Forgot password**
  - Enter the email address and follow the reset flow
2. After reset, sign in again; the lock clears automatically once sign-in succeeds

### Deactivated Acrobat Sign account
- Deactivation in Acrobat Sign is **not** the same as a temporary lock
- The Acrobat Sign account admin must reactivate the user from within Acrobat Sign
- Direct the user to contact their Acrobat Sign account admin
- If the user is the admin and has been deactivated, escalate to Adobe Support

### Wrong account type / identity redirect
- Acrobat Sign may redirect certain users to switch account context (e.g., from a personal
  Adobe ID to a business identity) — follow the on-screen prompt to switch account type
- If the redirect loops without resolving, escalate to Adobe Support

**Sources:**
- https://helpx.adobe.com/sign/kb/common-errors-messages.html
- https://helpx.adobe.com/sign/kb/how-to-fix-an-error-Invalid-email-or-password-or-your-account-may-be-locked-Adobe-Sign.html

---

## N — App UI Blocked

**Use when:** an input field in a desktop or mobile app shows a no-entry icon, a circle with
a slash, or simply refuses to accept keyboard input; the user cannot type their email or
password into the sign-in tile of an Adobe app.

### What this means
The app's sign-in surface is locked — either it is pre-bound to a managed identity, the
Creative Cloud Desktop App is holding a stale auth state that blocks the field, or the app
launched into a UI state that does not allow credential entry.

### Resolution path — Creative Cloud Desktop App
1. Open the Creative Cloud Desktop App
2. If a profile is already shown, click the profile icon and select **Sign out**
3. Quit the Creative Cloud Desktop App fully — including background processes (system tray
   or menu bar)
4. Relaunch the Creative Cloud Desktop App; the sign-in form should now be editable
5. Sign in with the correct email and password

### Resolution path — individual app tile (Photoshop, Acrobat, etc.)
1. Do not try to sign in through the app tile — open a browser and go to
   `https://account.adobe.com` to sign in there first
2. After browser sign-in succeeds, relaunch the app; it should pick up the authenticated
   session from the Creative Cloud Desktop App
3. If the tile is still locked after browser sign-in, sign out of the Creative Cloud Desktop
   App and back in, then relaunch the individual app

### If the field is locked to a managed identity
- The app may be deployed on a device enrolled in a managed device programme (MDM, Intune,
  Jamf, etc.) that pre-fills and locks the identity field
- The user cannot override this themselves — the device admin or IT department controls the
  bound identity
- Route to Playbook K (Company / School-Managed) for org-level resolution

**Sources:**
- https://helpx.adobe.com/account/individual/sign-in-and-security/sign-in-methods/sign-in-to-adobe-account.html
- https://helpx.adobe.com/account/individual/sign-in-and-security/security-and-recovery/cant-sign-in-to-adobe-account.html

---

## O — Sign-In Button / Page Not Responding

**Use when:** the sign-in button does nothing when clicked; the sign-in page fails to load,
hangs, or shows a blank screen; the sign-in form submits but nothing happens.

### Interpretation
Treat this as a browser or app environment issue first — not a credential problem.

### Resolution path — browser
1. Hard-refresh the page: Ctrl+Shift+R (Windows) / Cmd+Shift+R (Mac)
2. Try a different browser or an incognito / private window
3. Disable browser extensions — ad blockers and privacy tools can block Adobe auth scripts
4. Clear cookies and site data for adobe.com and adobelogin.com, then retry
5. If the page loads but the button still does nothing, check the browser console for
   JavaScript errors — a blocked script is the most common cause

### Resolution path — desktop app
1. Force-quit the app completely
2. Check for app and OS updates — an outdated app version may have a broken auth surface
3. Relaunch; if the button still does not respond, sign in via browser first
   (`https://account.adobe.com`) and let the Creative Cloud Desktop App carry the session
   into the app

### If the issue is persistent across browsers and devices
- May indicate a temporary service disruption on Adobe's identity platform
- Check https://status.adobe.com for any active incidents
- If no incident is listed and the problem persists, escalate to Adobe Support

**Sources:**
- https://helpx.adobe.com/account/individual/sign-in-and-security/security-and-recovery/cant-sign-in-to-adobe-account.html

---

## P — Forced Password Reset Loop

**Use when:** the user is repeatedly prompted to reset their password on a recurring basis
(every one to four weeks) without having forgotten it; the system forces a new password
before allowing sign-in.

### Two causes — identify which applies

#### Cause 1 — Organisation-enforced password expiry policy
**Signals:** company or school account; the prompt appears predictably; the user has seen
similar prompts across other work tools.

Resolution:
- This is controlled by the org admin or IdP policy — the reset interval is set in the
  Admin Console or the connected identity provider (Okta, Azure AD, etc.)
- The user cannot disable this themselves
- Route to Playbook K (Company / School-Managed) and advise contacting their IT admin or
  Adobe org admin if they want the policy changed

#### Cause 2 — Adobe security trigger (suspicious login activity)
**Signals:** personal Adobe ID; the prompt is irregular or started suddenly; user may have
received a security notification email from Adobe.

Resolution:
1. Complete the current reset using Playbook A
2. After resetting, check the account for unrecognised devices or sessions:
  - Go to `https://account.adobe.com` → **Sign-in and security** → review recent activity
3. Enable two-step verification if not already on — this stops most automated credential
   attacks that trigger security resets
4. If the forced resets continue after securing the account, escalate to Adobe Support for
   investigation of the account's security log

**Sources:**
- https://helpx.adobe.com/enterprise/using/authentication-settings.html
- https://helpx.adobe.com/account/individual/sign-in-and-security/security-and-recovery/cant-sign-in-to-adobe-account.html

---

## Q — Wrong Entrypoint / Only "Sign Up" Shown

**Use when:** the sign-in page only presents a "Sign up" or "Create account" option; the
sign-in link or form is missing entirely; the user lands on a registration page when they
expected a sign-in page.

### What this means
The user has reached a wrong or stale URL, a deep-link that opens a new-account flow, or a
cached page state that has lost the sign-in path.

### Resolution
1. Navigate directly to `https://account.adobe.com` — this is the canonical sign-in entry
   point and always presents the sign-in form
2. If the issue is inside an Adobe desktop or mobile app, look for a **Sign in** link rather
   than **Get started** or **Try free** — app onboarding flows often lead with sign-up
3. If using a bookmarked or emailed URL, replace it with `https://account.adobe.com`
4. Clear browser cookies for adobe.com if the page still shows only sign-up after navigating
   directly — a cached session fragment can lock the UI into a partial flow state
5. If the sign-in option appears but immediately redirects back to sign-up, treat as a
   session or wrong-account issue and follow Playbook H

**Sources:**
- https://helpx.adobe.com/account/individual/sign-in-and-security/sign-in-methods/sign-in-to-adobe-account.html