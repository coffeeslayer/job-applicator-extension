# Job Applicator Autofill — Chrome Extension & Local Job Scout

A Manifest V3 Chrome Extension for autofilling job applications right inside your real Chrome browser — backed by a plain-text `personal.md` answer bank, an auto-learner that saves manual answers you type, and an optional local .NET companion bridge (`ResumeTailorBridge`) for **per-job AI resume PDF tailoring** and **background ATS job scouting**.

Because everything runs in your normal Chrome profile as a human-in-the-loop assistant, you avoid headless-browser bot blocks while staying in full control to review every field and click **Submit** yourself.

---

## Key Features

- **Real-Chrome Autofill Across 24+ ATS & Career Sites**
  - Deep custom support for **Greenhouse** (React-Select v5), **Ashby** (segmented Yes/No toggles, visually-hidden styled radios/checkboxes), **Lever**, **Workday** (listbox dropdowns, split Work Experience auto-merge, Form CC-305 segmented current-date sign-off), and **iCIMS** (nested `#icims_content_iframe` & `#icims_formFrame`, `_icimsDropdown`, and work history/education).
  - Also supports **SmartRecruiters, Workable, Rippling, BambooHR, Jobvite, Breezy HR, Recruitee, JazzHR (`applytojob.com`), Pinpoint, Paylocity, Paycom, UKG / UltiPro, Dayforce, SuccessFactors, Taleo, Avature, BrassRing, Work at a Startup, Built In**, and generic `/apply` or `/careers` forms.
- **Auto-Learning Manual Answers**
  - Whenever you fill out an unanswered field or correct a choice manually, the extension saves it locally (`chrome.storage.local`) and syncs it to `personal.md` via the local bridge (`POST /answers`) so future applications fill it automatically.
- **Background Job Scout & Extension Queue** *(via `ResumeTailorBridge`)*
  - Browserless HTTP scout combs 24 ATS boards for US Remote Software Engineering / Architecture roles meeting your minimum salary filter (\$180,000+ or unlisted salary), skips closed/non-US/under-budget postings, and writes `job-queue.json` & `job-queue.txt`.
  - Step through queued jobs right from the popup or floating HUD (**`▶ Start / Next Job`**, **`✓ Applied → Next` (`Alt+Shift+N`)**, **`⏭ Skip`**).
- **Per-Job AI Resume Tailoring & Auto-Upload** *(via `ResumeTailorBridge`)*
  - Automatically captures the job description on posting pages, generates a verified 2-page tailored PDF from `experience-bank.md`, and attaches it directly to the application's `<input type="file">`.
- **Safe by Design**
  - Never clicks **Submit / Next** automatically, never interacts with CAPTCHAs, and never commits private credentials or personal data to Git.

---

## Prerequisites

- **Google Chrome** (or any Chromium browser supporting Manifest V3 extensions)
- **Windows PowerShell** (for `sync-profile.ps1` and `start-resume-bridge.ps1`)
- *(Optional, for AI resume tailoring + background job scout)* **.NET 8 SDK** ([download](https://dotnet.microsoft.com/download/dotnet/8.0)) and a free **Serper.dev** API key + **Gemini** (or **OpenAI**) API key

---

## Setup Instructions

### 1. Clone the Repository

```powershell
git clone <your-repo-url>
cd job-applicator-extension
```

### 2. Create Your Personal Profile (`personal.md`)

1. Copy the template file to `personal.md` (gitignored so your info stays private):
   ```powershell
   Copy-Item .\personal.example.md .\personal.md
   ```
2. Open `personal.md` and replace the example values with your real contact details, links, work authorization, EEO preferences, education, and work history.
3. Sync `personal.md` into the extension's bundled profile (`ChromeExtension\default-profile.json`):
   ```powershell
   .\ChromeExtension\sync-profile.ps1
   ```
   *(You can also import `personal.md` anytime directly from the extension popup via **Import personal.md** — no extension reload required.)*

### 3. Load the Extension in Chrome

1. Open Chrome and go to `chrome://extensions`.
2. Toggle **Developer mode** ON (top-right corner).
3. Click **Load unpacked**.
4. Select the `ChromeExtension` folder inside this repository:
   ```text
   <repo-path>\ChromeExtension
   ```
5. *(Recommended)* Click the puzzle-piece icon in Chrome's toolbar and **pin** **Job Applicator Autofill**.

> **Reloading after edits:** Anytime you pull updates or run `sync-profile.ps1`, open `chrome://extensions` and click the **↻ Reload** button on the **Job Applicator Autofill** card.

### 4. *(Optional)* Set Up the Local Bridge (Resume Tailoring + Background Job Scout)

If you want one-click per-job resume PDF tailoring, auto-syncing learned answers to `personal.md`, and the background Job Queue scout:

1. Copy `.env.example` to `.env` and add your API keys:
   ```powershell
   Copy-Item .\.env.example .\.env
   ```
   Edit `.env`:
   - `SERPER_API_KEY`: used by the background job scout to discover fresh ATS postings.
   - `GEMINI_API_KEY` *(or `OPENAI_API_KEY`)*: used for verified 2-page resume tailoring.
2. Copy `experience-bank.example.md` to `experience-bank.md` and populate it with your verified work history, skills, and metrics:
   ```powershell
   Copy-Item .\experience-bank.example.md .\experience-bank.md
   ```
3. *(First time only, for PDF rendering)* Build the bridge project and install Playwright Chromium if needed:
   ```powershell
   dotnet build .\ResumeTailorBridge\ResumeTailorBridge.csproj
   ```
4. Start the local bridge (`http://127.0.0.1:17420`):
   ```powershell
   .\ChromeExtension\start-resume-bridge.ps1
   ```
   *(Or double-click `ChromeExtension\start-resume-bridge.cmd`.)*
5. *(Optional)* Run a one-shot job scout pass without keeping the server open:
   ```powershell
   dotnet run --project .\ResumeTailorBridge\ResumeTailorBridge.csproj -- --scout-once
   ```
   This writes `job-queue.json` and `job-queue.txt` in the repo root (which you can also load offline using **📂 Import File** in the extension popup).

---

## Daily Usage

| Action | How |
| --- | --- |
| **Autofill current page (all frames)** | Click **⚡ Fill Form** on the bottom-right HUD pill, or press **`Alt+Shift+F`** |
| **Tailor & upload resume PDF** | Click **📄 Resume** on the HUD pill or popup *(requires local bridge)* |
| **Fix Workday split Work Experience / fill iCIMS Work & Edu** | Click **📋 Work/Edu** (also runs automatically on **⚡ Fill Form** for Workday) |
| **Start / advance through Job Queue** | Click **▶ Start / Next Job** in the popup, then **`✓ Applied → Next`** (**`Alt+Shift+N`**) or **`⏭ Skip`** on the HUD |
| **Trigger a fresh 24-board scan** | Click **🔄 Scan** in the popup *(requires local bridge)* |
| **Set optional portal login password** | Enter it in the extension popup (stored only in Chrome's local `chrome.storage.local`, never written to files) |

---

## Repository Structure

```text
job-applicator-extension/
├── ChromeExtension/           # Manifest V3 Chrome Extension (load this folder unpacked)
│   ├── manifest.json
│   ├── background.js          # Service worker: queue navigation, bridge calls, auto-learning sync
│   ├── content.js             # All-frame form filler, HUD pill, Workday/Greenhouse/Ashby/iCIMS adapters
│   ├── matcher.js             # Profile parser, semantic rules, loose fuzzy Q&A matcher
│   ├── popup.html / .js / .css# Toolbar popup UI, Job Queue manager, options & profile import
│   ├── hud.css                # In-page floating HUD styles
│   ├── default-profile.json   # Starter profile (overwritten locally by sync-profile.ps1)
│   ├── sync-profile.ps1       # Compiles personal.md -> default-profile.json
│   └── start-resume-bridge.*  # Helper scripts to launch ResumeTailorBridge
├── ResumeTailorBridge/        # Local loopback HTTP server (127.0.0.1:17420)
├── Shared/                    # Shared C# profile, resume tailor, job queue store & 24-board ATS scout
├── personal.example.md        # Template for your personal.md
├── experience-bank.example.md # Template for your experience-bank.md
└── .env.example               # Template for API keys & bridge settings
```

---

## Troubleshooting

- **Extension says `Bridge offline`:** Start `.\ChromeExtension\start-resume-bridge.ps1` and verify `http://127.0.0.1:17420/health` responds. Note: basic form autofill and offline `📂 Import File` queue loading still work even when the bridge is offline.
- **Changes to `personal.md` aren't showing up:** Either click **Import personal.md** in the popup, or run `.\ChromeExtension\sync-profile.ps1` and click **↻ Reload** on the extension in `chrome://extensions`.
- **Required fields highlighted in amber:** Fill them in manually once — the auto-learner will capture your answers so the extension fills them automatically next time.
