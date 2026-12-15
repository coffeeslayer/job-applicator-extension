# Privacy Policy — Job Applicator Autofill

*Last updated: December 15, 2026*

## Overview

**Job Applicator Autofill** is a human-in-the-loop Chrome Extension that helps you fill out job application forms faster using profile information you provide. Your privacy is fundamental to how this extension is built: **all data remains on your own device.**

## Data Stored Locally

The extension stores the following user-provided data exclusively in Chrome's local extension storage (`chrome.storage.local`):

- **Profile & application answers** you enter in the built-in Profile Editor or import from your own `personal.md` file (such as name, email, phone number, city/state/postal code, public profile links, work authorization preferences, education, and work history).
- **Learned form answers** you manually enter on job applications (when the optional auto-learn setting is enabled).
- **Extension preferences** (such as HUD visibility and optional job queue filters) and any offline job queue file you choose to import.
- **Temporary job description cache** of job postings you visit (capped at 40 recent postings) so the optional local Resume Tailor Bridge can tailor your resume when requested.

**The extension does not store passwords.** Please use Chrome's built-in Password Manager for portal credentials.

## Data Sharing & Network Requests

- **Zero third-party servers:** The extension has **no** remote backend, analytics, telemetry, tracking pixels, or advertising SDKs. Your data is never sold, shared, or transmitted to any third party.
- **Optional local loopback companion (`http://127.0.0.1:17420`):** If you choose to run the optional open-source `ResumeTailorBridge` on your own machine, the extension communicates strictly over your computer's local loopback address (`127.0.0.1`) to sync learned answers, fetch your local job queue, or tailor a resume PDF. If you do not run the local companion, no network calls leave your browser at all.

## User Control & Deletion

- You can edit, export (`personal.md`), reset, or clear all locally stored profile data and learned answers at any time from the extension popup.
- Uninstalling the extension removes all data stored in `chrome.storage.local`.

## Contact

Questions or issues can be reported on the project repository: https://github.com/coffeeslayer/job-applicator-extension
