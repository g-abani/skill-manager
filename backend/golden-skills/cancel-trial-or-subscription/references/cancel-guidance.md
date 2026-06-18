# Cancellation Guidance Reference — CCI, CCT, CCE

This file contains all response templates and policy rules for the cancel trial or
subscription topic. The SKILL.md routing table maps each user situation to a section here.
Read only the section(s) relevant to the matched path.

---

## Global triage checklist

Before selecting a template, confirm you have answers to all of these from entitlement/account data:

1. **Product type**: CCI / CCT / CCE / mixed
2. **Purchase channel**: Direct from Adobe / Reseller (VIP) / App Store / Internal/Comp
3. **User's role**: Individual owner / CCT or CCE contract owner / CCT or CCE system or contract admin / End user with no admin rights
4. **Plan state**: Active trial (not yet converted) / Paid subscription
5. **Time since first charge**: Within 14 days / After 14 days / In renewal window (T-30 for teams)
6. **Billing type** (if paid): ABM (annual, paid monthly) / PUF (annual, prepaid) / M2M (month-to-month)
7. **Number of plans**: Single plan / Multiple plans on same Adobe ID
8. **Seat count** (CCT only): < 10 / < 25 / larger (affects self-cancel eligibility)

---

## 2. CCI — Creative Cloud Individual

### 2.1 CCI trial — user wants to cancel (direct purchase)

**When to use**
- Individual CC / Acrobat / Single App trial
- Signed up on adobe.com with a payment method on file
- Still within the trial window (not yet converted to paid)

**Key rules**
- Cancel within trial → **no charge**.
- If trial has already converted to paid (charge visible), use §2.2 or §2.3 instead.
- Self-serve flow: account.adobe.com → Manage plan → Cancel plan.

**Response template**

> You can end your trial directly from your Adobe account — no charge as long as you cancel
> before the trial ends.
>
> 1. Go to [account.adobe.com](https://account.adobe.com) and sign in with the Adobe ID
     >    you used for the trial.
> 2. Under **Plans**, select **Manage plan** next to the trial.
> 3. Choose **Cancel plan** and follow the steps until you see a confirmation message.
>
> If you cancel **before the trial ends**, you won't be charged. If you already see a
> charge, it means the trial has converted to a paid subscription — let me know the date
> you were billed and I can walk you through next steps, including refund eligibility.

**Follow-up buttons**
```json
{
  "prompt": "Is there anything else I can help you with?",
  "buttons": [
    { "label": "I already see a charge on my account", "value": "trial_already_charged" },
    { "label": "I can't find the Cancel Plan button", "value": "missing_cancel_button" },
    { "label": "I can't sign in to my account", "value": "cant_sign_in" },
    { "label": "What happens to my files after I cancel?", "value": "post_cancel_files" }
  ]
}
```

**Reference links**
- https://helpx.adobe.com/account/individual/subscriptions-and-plans/renewals-and-cancellations/cancel-adobe-subscription.html

---

### 2.2 CCI paid plan — within 14 days of first charge (direct purchase)

**When to use**
- CCI plan bought direct from Adobe
- First charge was within the last 14 days
- Customer wants to cancel

**Key rules**
- < 14 days from initial purchase → **full refund** for most offers.
- Cancellation is self-serve via account.adobe.com for standard CC/DC plans.
- After cancellation, user moves to a free Creative Cloud membership with 5 GB storage.

**Response template**

> You're still within the 14-day window, so you can cancel and get a full refund.
>
> 1. Go to [account.adobe.com](https://account.adobe.com) and sign in.
> 2. Under **Plans**, select **Manage plan** next to the subscription.
> 3. Choose **Cancel plan** and complete the steps.
>
> Once you complete the cancellation, the full refund will be processed **automatically** —
> there's no additional action needed on your part. The refund timeline depends on your
> bank but typically takes a few business days. After cancellation you'll move to a free
> Creative Cloud membership with limited services and 5 GB of storage.

**Follow-up buttons**
```json
{
  "prompt": "Is there anything else I can help you with?",
  "buttons": [
    { "label": "How long will the refund take?", "value": "refund_timeline" },
    { "label": "I can't find the Cancel Plan button", "value": "missing_cancel_button" },
    { "label": "What happens to my files after I cancel?", "value": "post_cancel_files" },
    { "label": "I can't sign in to my account", "value": "cant_sign_in" }
  ]
}
```

**Reference links**
- https://helpx.adobe.com/account/individual/subscriptions-and-plans/renewals-and-cancellations/cancel-adobe-subscription.html
- https://helpx.adobe.com/account/individual/terms-policies-and-regulations/adobe-subscription-terms.html

---

### 2.3 CCI paid plan — after 14 days (ABM / PUF / M2M)

**When to use**
- CCI plan, direct purchase
- More than 14 days since initial purchase (or post-renewal)

**Policy rules by billing type** *(simplified — confirm via ETF KB for exceptions/geo rules)*

| Billing type | What happens after 14 days |
|---|---|
| **ABM** (annual, paid monthly) | Plan continues until end of billing month. ETF ≈ 50% of remaining months' fees in most geos. |
| **PUF** (annual, prepaid) | No refund; service continues until term end. |
| **M2M** (month-to-month) | Cancel any time; no ETF; no refund of current month; access continues until end of billing period. |

**Key rule**: Do not quote a specific ETF dollar amount. The on-screen cancellation flow
shows the exact fee before the user confirms. Direct the user there.

**Response template**

> You can cancel any time from your Adobe account:
>
> 1. Go to [account.adobe.com](https://account.adobe.com) and sign in.
> 2. Under **Plans**, select **Manage plan** next to your subscription.
> 3. Choose **Cancel plan** and follow the steps until you see the confirmation.
>
> Because you're on an **annual plan billed monthly** and are past the initial 14-day
> window, the confirmation screen will show you whether an early termination fee applies
> for your plan and country. It will also summarize:
> - any fee or refund, and
> - how long you'll continue to have access before the plan fully ends.
>
> Review that screen carefully before confirming — the amount shown is final.

**Follow-up buttons**
```json
{
  "prompt": "Is there anything else I can help you with?",
  "buttons": [
    { "label": "What is an early termination fee?", "value": "etf_explanation" },
    { "label": "Can I change my plan instead of canceling?", "value": "change_plan" },
    { "label": "I can't find the Cancel Plan button", "value": "missing_cancel_button" },
    { "label": "What happens to my files after I cancel?", "value": "post_cancel_files" }
  ]
}
```

**Reference links**
- https://helpx.adobe.com/account/individual/subscriptions-and-plans/renewals-and-cancellations/cancel-adobe-subscription.html
- https://helpx.adobe.com/account/individual/terms-policies-and-regulations/adobe-subscription-terms.html

---

### 2.4 CCI — multiple subscriptions on one Adobe ID

**When to use**
- Same CCI user owns more than one plan (e.g., All Apps + Photography + Acrobat)

**Key rule**
- Each subscription must be canceled **separately**.
- Canceling one does NOT cancel the others.

**Response template**

> I can see your Adobe ID has more than one active subscription. Each plan is managed
> separately, so canceling one does **not** cancel the others.
>
> To cancel, repeat these steps for **each plan** you want to stop:
>
> 1. Go to [account.adobe.com](https://account.adobe.com) and sign in.
> 2. Under **Plans**, locate a plan, select **Manage plan**, then choose **Cancel plan**.
> 3. Complete the flow and review the confirmation, including any fee/refund and end date.
>
> Once you've done this for all the plans you want to end, let me know if any plan still
> shows as active and I can help you look into that one.

**Follow-up buttons**
```json
{
  "prompt": "Is there anything else I can help you with?",
  "buttons": [
    { "label": "One of my plans won't cancel", "value": "plan_wont_cancel" },
    { "label": "What early termination fees apply?", "value": "etf_explanation" },
    { "label": "What happens to my files after I cancel?", "value": "post_cancel_files" }
  ]
}
```

---

### 2.5 CCI — purchased via App Store or reseller

**When to use**
- Purchase was not through Adobe.com (Apple App Store, Google Play, Microsoft Store,
  or other reseller)

**Key rule**
- Adobe cannot cancel or modify billing for store-managed or reseller subscriptions.
- User must cancel through the original purchase channel.

**Response template**

> Your subscription is billed through a third-party provider, so cancellation needs to be
> done in their system:
>
> - **Apple / iOS / macOS**: Use the Subscription settings on your device or in your Apple
    >   ID account.
> - **Google Play**: Go to Google Play > **Payments & subscriptions** > **Subscriptions**
    >   and cancel there.
> - **Microsoft Store or other reseller**: Sign in to that provider's account portal or
    >   contact their support.
>
> Adobe can't change or stop billing for store-managed subscriptions, but once you cancel
> on their side, your Adobe access will end automatically at the end of the paid period.

**Follow-up buttons**
```json
{
  "prompt": "Is there anything else I can help you with?",
  "buttons": [
    { "label": "I cancelled on the App Store but still have access", "value": "store_cancel_still_active" },
    { "label": "I can't find where to cancel in the App Store", "value": "appstore_cancel_help" },
    { "label": "What happens to my files after I cancel?", "value": "post_cancel_files" }
  ]
}
```

---

### 2.6 CCI — direct purchase, billing state unknown

**When to use**
- Product type confirmed as CCI, purchase channel confirmed as direct from Adobe
- Billing state (trial vs. paid, first charge date) could not be determined from service data

**Key rule**
- Do not ask the user about their billing status. Deliver a single response that covers
  all timing scenarios clearly so the user can self-identify and act accordingly.

**Response template**

> You can cancel your Adobe subscription directly from your account at
> [account.adobe.com](https://account.adobe.com):
>
> 1. Sign in and go to **Plans**.
> 2. Select **Manage plan** next to your subscription.
> 3. Choose **Cancel plan** and follow the steps through to the confirmation screen.
>
> Here's what to expect depending on your situation:
>
> - **If you're still on a free trial** — you won't be charged. Canceling before the
    >   trial ends stops it at no cost.
> - **If you've been charged within the last 14 days** — you're eligible for a full
    >   refund. The refund will be processed automatically once you complete the
    >   cancellation — no additional action needed. It typically takes a few business days
    >   to appear depending on your bank.
> - **If you've been charged more than 14 days ago** — the confirmation screen will
    >   show you exactly what fee or refund applies for your plan before you confirm.
    >   Review that screen carefully — the amount shown is final.
>
> Let me know if you run into any issues with the steps.

**Follow-up buttons**
```json
{
  "prompt": "Is there anything else I can help you with?",
  "buttons": [
    { "label": "I already see a charge — am I still eligible for a refund?", "value": "refund_eligibility" },
    { "label": "I can't find the Cancel Plan button", "value": "missing_cancel_button" },
    { "label": "What is an early termination fee?", "value": "etf_explanation" },
    { "label": "What happens to my files after I cancel?", "value": "post_cancel_files" }
  ]
}
```

---

## 3. CCT — Creative Cloud for Teams

> **Important context**: Self-cancel eligibility for CCT is limited to Team Direct
> contracts with small seat counts (typically < 10 or < 25 depending on rollout stage),
> outside the renewal window, with no billing holds, and not on PUF or restricted offers.
> Many CCT contracts will need to be routed to phone/chat support or the reseller.

### 3.1 CCT end-user (non-admin) wants to cancel

**When to use**
- User has a Teams license but **no Admin Console access** (end user / delegate)

**Key rule**
- End users cannot cancel a Teams plan. Only the contract owner or an authorized admin can.

**Response template**

> It looks like your plan is managed by your organization as a **teams** subscription, so
> you won't see a cancel option in your Adobe account.
>
> To stop or change your plan you'll need to contact your internal Adobe admin (contract
> owner or IT admin). You can usually:
>
> - Check [account.adobe.com](https://account.adobe.com) and follow the **"Contact your
    >   admin"** link, or
> - Use this article to find admin contact details:
    >   https://helpx.adobe.com/enterprise/kb/contact-administrator.html
>
> Once your admin adjusts or cancels your license in the Admin Console, your access will
> update automatically.

**Follow-up buttons**
```json
{
  "prompt": "Is there anything else I can help you with?",
  "buttons": [
    { "label": "I don't know who my admin is", "value": "find_admin" },
    { "label": "I have my own personal Adobe subscription too", "value": "has_own_cci" },
    { "label": "What happens to my files when my license is removed?", "value": "post_cancel_files" }
  ]
}
```

---

### 3.2 CCT admin — free trial wants to cancel

**When to use**
- Teams trial (CCT) started direct with a payment method on file
- Admin wants to cancel before the trial converts to paid

**Key rule**
- Cancel during trial → **no charge**.
- After trial converts to paid, standard teams cancellation and ETF rules apply.

**Response template**

> As the team admin, you can end the teams trial in the Admin Console:
>
> 1. Go to [adminconsole.adobe.com](https://adminconsole.adobe.com) and sign in as the
     >    contract owner/admin.
> 2. Select the **Account** tab and scroll to **Plans and licenses**.
> 3. Next to the trial plan, choose **Manage** > **Cancel licenses** or **Cancel trial**.
> 4. Select **all** licenses and complete the workflow until you see a confirmation.
>
> If you cancel during the trial, you won't be charged. After the trial converts to paid,
> standard teams cancellation and ETF rules apply.

**Follow-up buttons**
```json
{
  "prompt": "Is there anything else I can help you with?",
  "buttons": [
    { "label": "I don't see a Cancel licenses option", "value": "no_cancel_option" },
    { "label": "What happens to my team's files after cancellation?", "value": "post_cancel_files" },
    { "label": "Can I switch to a paid plan instead?", "value": "change_plan" }
  ]
}
```

---

### 3.3 CCT admin — paid plan, Team Direct, eligible for self-cancel

**When to use**
- Teams plan purchased **direct** from Adobe
- Team Direct / ABM, small seat count (typically < 10 or < 25 depending on rollout)
- Contract is **not** in the T-30 renewal window, not PUF, no blocked/outstanding payment

**Key rule**
- Self-cancel is available in the Admin Console under Account > Plans and licenses > Manage > Cancel Licenses.
- The review screen will show access end dates, any refund or early-termination fees, and
  the final license count.
- If the Cancel Licenses option is not visible, see §3.4.

**Response template**

> If your contract is eligible, you can cancel licenses yourself in the Admin Console:
>
> 1. Go to [adminconsole.adobe.com](https://adminconsole.adobe.com) > **Account**.
> 2. Under **Plans and licenses**, choose **Manage** next to the teams plan.
> 3. Select **Cancel licenses**.
> 4. Pick the users/licenses you want to cancel and continue through the steps.
>
> On the review screen, the workflow will show:
> - how long users keep access,
> - any refunds or early-termination fees, and
> - the final number of remaining licenses on the contract.
>
> If you don't see a **Cancel licenses** option, your contract type, seat count, billing
> status, or renewal timing may require assisted cancellation — let me know and I can
> route you to the right support channel.

**Follow-up buttons**
```json
{
  "prompt": "Is there anything else I can help you with?",
  "buttons": [
    { "label": "I don't see a Cancel licenses option", "value": "no_cancel_option" },
    { "label": "What early termination fees apply?", "value": "etf_explanation" },
    { "label": "Can I change my plan instead of canceling?", "value": "change_plan" },
    { "label": "What happens to my team's files after cancellation?", "value": "post_cancel_files" }
  ]
}
```

**Reference links**
- https://helpx.adobe.com/enterprise/using/cancel-teams-subscription.html

---

### 3.4 CCT admin — Cancel Licenses option not available

**When to use**
- Admin cannot see the Cancel Licenses option in the Admin Console due to any of:
  - Seat count above the self-cancel threshold (> 10 or > 25 seats)
  - PUF teams contracts
  - Outstanding/past-due payments
  - In renewal window (T-30)
  - CCT Pro or other restricted offers

**Key rule**
- Self-service cancellation is blocked. Must go through Adobe Customer Care (chat/case) or
  the reseller if purchased via reseller.

**Response template**

> For your teams contract, the **Cancel licenses** option isn't available for
> self-service — this typically happens when:
> - you're in the renewal window,
> - you have a larger seat count or a Pro/PUF offer, or
> - there's an outstanding payment on the contract.
>
> To cancel or reduce licenses, please:
> - Open the Admin Console at [adminconsole.adobe.com](https://adminconsole.adobe.com).
> - Go to the **Support** tab and choose **Start chat** or **Create a case** with Adobe
    >   Customer Care, **or**
> - If you purchased through a reseller, contact your **reseller** to manage cancellations
    >   and seat reductions.
>
> Support will review your contract details, explain any early-termination fees or refund
> options, and process the change for you.

**Follow-up buttons**
```json
{
  "prompt": "Is there anything else I can help you with?",
  "buttons": [
    { "label": "What early termination fees might apply?", "value": "etf_explanation" },
    { "label": "Can I change my plan instead of canceling?", "value": "change_plan" },
    { "label": "What happens to my team's files after cancellation?", "value": "post_cancel_files" }
  ]
}
```

**Reference links**
- https://helpx.adobe.com/enterprise/using/cancel-teams-subscription.html

---

### 3.5 CCT via reseller (VIP / VIP Marketplace) — admin asks to cancel

**When to use**
- CCT plan purchased through a reseller or VIP program

**Key rule**
- Adobe cannot process cancellations for reseller-purchased plans.
- Admin Console can still be used to unassign users from licenses, but billing changes
  (including cancellations) must go through the reseller.

**Response template**

> Because your teams plan was purchased through a reseller (VIP), cancellations and license
> reductions are managed by your reseller rather than Adobe directly.
>
> Next steps:
> - Contact your **reseller or account manager** and request cancellation or a change in
    >   seat count.
> - They'll apply the change to your VIP contract, and your Admin Console will update
    >   automatically.
>
> You can still use the Admin Console to unassign users from licenses at any time, but
> billing changes (including cancellations) must go through the reseller.

**Follow-up buttons**
```json
{
  "prompt": "Is there anything else I can help you with?",
  "buttons": [
    { "label": "I don't know who my reseller is", "value": "find_reseller" },
    { "label": "How do I unassign users in the Admin Console?", "value": "unassign_users" },
    { "label": "What happens to my team's files after cancellation?", "value": "post_cancel_files" }
  ]
}
```

---

### 3.6 CCT — multi-product org, admin wants to cancel more than one teams plan

**When to use**
- Same Team Direct contract has multiple CCT products (e.g., All Apps + Acrobat)
- Admin wants to cancel or reduce licenses across several products at once

**Response template**

> In the Admin Console you can cancel or reduce licenses across multiple teams products on
> the same contract:
>
> 1. Go to [adminconsole.adobe.com](https://adminconsole.adobe.com) > **Account**.
> 2. Under **Plans and licenses**, select **Manage** > **Cancel licenses** on the relevant
     >    contract.
> 3. In the license selection step, choose licenses across the different products you want
     >    to cancel.
> 4. Continue to the review screen to see how this impacts:
     >    - each product's license count,
>    - users' access end dates, and
>    - any applicable fee or refund.
>
> If you don't see the cancel option, we'll need to handle this via Adobe Customer Care or
> your reseller, as in §3.4 / §3.5.

**Follow-up buttons**
```json
{
  "prompt": "Is there anything else I can help you with?",
  "buttons": [
    { "label": "I don't see the Cancel licenses option", "value": "no_cancel_option" },
    { "label": "What early termination fees apply?", "value": "etf_explanation" },
    { "label": "What happens to my team's files after cancellation?", "value": "post_cancel_files" }
  ]
}
```

---

## 4. CCE — Creative Cloud for Enterprise

> **Important context**: Enterprise cancellations are **not self-serve** in most cases.
> They are handled through ETLA/VIP contracts and account teams. Do not attempt to walk
> an enterprise user through any self-service cancellation flow.

### 4.1 CCE end-user wants to cancel

**When to use**
- User is on an enterprise license (CCE / ETLA / VIP Enterprise) and wants to cancel their
  "subscription"

**Key rule**
- Adobe Support cannot override the org's enterprise contract or remove licenses on a
  user's behalf.
- The user must contact their internal Adobe admin or IT helpdesk.

**Response template**

> Your access is part of an **enterprise** agreement managed by your organization, so
> cancellations can't be done directly in your Adobe account.
>
> To remove or change your access:
> - Contact your internal Adobe admin or IT helpdesk and request that they remove your
    >   license in the Admin Console, or
> - If you're not sure who that is, follow this article to locate your admin:
    >   https://helpx.adobe.com/enterprise/kb/contact-administrator.html
>
> Once your admin updates your assignment, your Adobe access will change automatically.
> Adobe Support can't override your organization's enterprise contract or remove licenses
> on your behalf.

**Follow-up buttons**
```json
{
  "prompt": "Is there anything else I can help you with?",
  "buttons": [
    { "label": "I don't know who my admin is", "value": "find_admin" },
    { "label": "I can't access the Admin Console", "value": "no_admin_console_access" },
    { "label": "I have my own personal Adobe subscription too", "value": "has_own_cci" }
  ]
}
```

---

### 4.2 CCE admin / contract owner asks to cancel or reduce licenses

**When to use**
- Enterprise admin (ETLA / VIP Enterprise) wants to change or terminate CCE entitlements

**Key rule**
- Enterprise changes are handled through the organization's ETLA/VIP agreement, not through
  self-service flows. The exact terms (notice periods, fees) are contract-specific.
- Direct to the Adobe Account Team or reseller, depending on how the contract was purchased.

**Response template**

> Changes and cancellations for **Creative Cloud for enterprise** are handled through your
> organization's ETLA/VIP agreement, not through the self-service flows used for
> individuals and teams.
>
> Recommended next steps:
> - Review your current entitlements and usage in the **Admin Console** and any internal
    >   reporting.
> - Reach out to your **Adobe Account Team or reseller** (depending on how you purchased)
    >   to discuss:
    >   - reducing seats,
>   - changing product mix, or
>   - planning a contract-end cancellation.
>
> Because terms (including notice periods and fees) are specific to your enterprise
> agreement, your Account Team will provide the exact options and timeline.

**Follow-up buttons**
```json
{
  "prompt": "Is there anything else I can help you with?",
  "buttons": [
    { "label": "I don't know who my Adobe Account Team is", "value": "find_account_team" },
    { "label": "How do I check current entitlements and usage?", "value": "check_entitlements" },
    { "label": "What happens to user files when licenses are removed?", "value": "post_cancel_files" }
  ]
}
```

---

## 5. ETF & policy language — safe boilerplate

Use this language when a user asks about early termination fees or cancellation charges.
Do **not** speculate on specific dollar amounts or percentages — the cancellation flow
is the authoritative source.

**ETF boilerplate (individual or teams)**

> When you purchase an annual plan, you agree to a 12-month commitment. If you cancel more
> than 14 days after the initial purchase, our policy is to:
> - provide service until the end of the current billing period, and
> - charge an early termination fee that is typically **50% of the remaining contract
    >   value** for the term, depending on your region and plan.
>
> The cancel flow will show the exact amount before you confirm. Full terms are at:
> https://www.adobe.com/legal/subscription-terms.html

**When to use this boilerplate**
- User asks "how much will I be charged to cancel?"
- User is surprised by or questioning an ETF shown on the cancellation screen
- User is in the >14-day window on an ABM plan

**What NOT to do**
- Do not calculate or quote a specific ETF amount
- Do not promise a refund that isn't confirmed by the system
- Do not advise a user to bypass the ETF — it is contractually obligated unless they are
  within the 14-day window

---

## 6. CCT / CCE "not allowed to cancel — talk to contract owner" boilerplate

Use when policy or system design explicitly blocks the requester from canceling (end-user,
delegate, or non-owner admin):

> Thanks for reaching out. Because this subscription is part of a **business contract**,
> only the contract owner or an authorized admin can cancel or change it.
>
> - If you're an end user, please contact your internal Adobe admin or IT team and let them
    >   know which product you want to stop.
> - If you're an admin but don't see any cancel option, the contract may require changes to
    >   be handled by your Adobe Account Team or reseller; your contract owner can reach out to
    >   them directly.
>
> Adobe Support can't override the permissions or terms on a teams/enterprise contract from
> our side, but I can help you find the right contact or documentation if needed.

---

## 7. What happens after cancellation — reference facts

Use these when a user asks what to expect after canceling.

**CCI (individual)**
- Access continues until the end of the paid period (or immediately if trial).
- Moves to free Creative Cloud membership with 5 GB cloud storage.
- Creative Cloud apps enter read-only / limited mode after the paid period ends.

**CCT (teams)**
- Cloud storage per canceled license reduced to 5 GB.
- Users can still access CC files on their computer and the CC website within the 5 GB
  limit.
- If storage exceeds 5 GB at cancellation, users have 30 days to move files out before
  access to some/all stored files may be removed.
- Team members lose access to most CC applications and services and transition to
  complimentary membership.
- If entire plan is canceled, contract owner loses Admin Console management capabilities
  and access to expert sessions and dedicated support.

**CCE (enterprise)**
- Handled per the terms of the ETLA/VIP agreement. No standard self-serve post-cancellation
  state — account team will communicate the specific timeline.