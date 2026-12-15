# Chrome Web Store Submission Guide

Everything needed to package and publish **Job Applicator Autofill** on the [Chrome Web Store Developer Dashboard](https://chrome.google.com/webstore/devconsole).

---

## 1. Build the Clean Store `.zip` Package

Run the packaging script from the repo root:

```powershell
.\ChromeExtension\package-cws.ps1
```

This creates `dist\job-applicator-autofill-v1.0.0.zip` containing **only** extension runtime files (`manifest.json`, `*.js`, `*.html`, `*.css`, `default-profile.json`, `icons/*.png`) — excluding PowerShell/batch helper scripts.

---

## 2. Store Listing Copy (Ready to Paste)

- **Name:** `Job Applicator Autofill`
- **Category:** `Workflow & Planning` (or `Productivity`)
- **Language:** `English (United States)`
- **Summary (≤ 132 chars):**
  `Autofill job application forms across major ATS portals and career sites using your local profile.`
- **Detailed Description:**
  > Save time on repetitive job applications without leaving your regular Chrome browser.
  >
  > **Job Applicator Autofill** populates common application fields across major Applicant Tracking Systems (ATS) and company career pages — including multi-frame forms, custom dropdowns, radio groups, and checkboxes — using your own locally stored profile. Press `Alt+Shift+F` or click the floating Fill Form bar on any supported application page.
  >
  > **Key Features**
  > - **100% Local & Private:** Edit your contact info, links, work authorization, education, and EEO preferences directly in the popup or import/export a plain-text `personal.md` file. All data stays locally in `chrome.storage.local` with no third-party servers or tracking.
  > - **Smart Form Controls:** Handles modern single-page application comboboxes, segmented Yes/No toggles, visually styled radios and checkboxes, current-date sign-off fields, and nested application iframes.
  > - **Work History Cleanup:** Automatically merges resume-parsed split work-experience cards back into the parent employer description and fills education and employment details from your profile.
  > - **Auto-Learning:** Remembers manual answers you enter on custom questions so future applications fill them automatically.
  > - **Human-in-the-Loop Safety:** Never clicks Submit or Next automatically, never interacts with CAPTCHAs, and never stores portal passwords. You always review every field before submitting.
  > - **Optional Local Companion:** Power users can optionally run the open-source companion service on `127.0.0.1:17420` for local resume PDF tailoring and job queue management.

---

## 3. Permission Justifications (Privacy Practices Tab)

Use these exact explanations in the Chrome Web Store Privacy Practices form:

- **Single Purpose:**
  `Autofills job application forms on supported Applicant Tracking Systems (ATS) and career pages using the user's locally stored profile, while keeping the user in full control to review and submit.`
- **`storage`:**
  `Stores the user's profile answers, learned form answers, extension preferences, and optional offline job queue locally in chrome.storage.local.`
- **`activeTab`:**
  `Allows the user to trigger autofill on demand (toolbar click or Alt+Shift+F) on custom company career pages not listed in the static ATS domain list.`
- **`tabs`:**
  `Used to identify the active tab for filling forms and to open the next queued job URL when the user clicks "Start / Next Job" or "Applied -> Next".`
- **`scripting`:**
  `Executes autofill across all frames (including nested ATS iframes such as iCIMS) and injects the content script on demand on custom career pages when triggered by the user.`
- **Host Permissions (`*.greenhouse.io`, `*.ashbyhq.com`, `*.myworkdayjobs.com`, etc. + `http://127.0.0.1/*`):**
  `Scoped strictly to major ATS / job application portals so the extension can mount its in-page Fill Form bar, handle nested iframes, and read/fill form inputs on those portals. http://127.0.0.1/* allows optional communication with the user's own locally running ResumeTailorBridge companion.`
- **Remote Code:**
  `No, I am not using remote code.` (All JavaScript is bundled directly inside the extension package.)
- **Data Usage Disclosures:**
  - Personal communications / financial / health / auth info: **Not collected** (no remote servers; passwords are not stored).
  - Personally identifiable information / website content: Processed **locally on-device only** to populate form fields; **never transmitted to developer or third-party servers**, **never sold**, **never used for advertising or creditworthiness**.
- **Privacy Policy URL:**
  If you make the repository public (or publish `PRIVACY.md` via GitHub Pages), link directly to:
  `https://github.com/coffeeslayer/job-applicator-extension/blob/main/PRIVACY.md`

---

## 4. Required Store Assets Checklist

- [x] Extension icons (`16×16`, `48×48`, `128×128`) in `ChromeExtension/icons/`
- [x] `manifest.json` description ≤ 132 chars & scoped ATS host permissions (no `<all_urls>`)
- [x] Clean store `.zip` built by `.\ChromeExtension\package-cws.ps1`
- [x] `PRIVACY.md` ready to host on a public URL
- [ ] Take 2–3 screenshots (`1280×800` PNG/JPEG) showing the popup UI and floating HUD pill on a job application page
- [ ] Register Chrome Web Store Developer account (\$5 one-time fee) and upload `dist\job-applicator-autofill-v1.0.0.zip`
- [ ] Choose **Unlisted** (installable by direct link) or **Public** (searchable in the Chrome Web Store) and click **Submit for Review**
