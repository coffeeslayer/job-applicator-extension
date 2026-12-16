// Job Applicator Autofill — Popup UI controller

const el = {
  profileSummary: document.getElementById("profile-summary"),
  setupBanner: document.getElementById("setup-banner"),
  btnOpenWizard: document.getElementById("btn-open-wizard"),
  btnOpenMdGuide: document.getElementById("btn-open-md-guide"),
  btnProfileWizard: document.getElementById("btn-profile-wizard"),
  btnViewLearned: document.getElementById("btn-view-learned"),
  btnFill: document.getElementById("btn-fill"),
  btnTailorResume: document.getElementById("btn-tailor-resume"),
  btnFillWork: document.getElementById("btn-fill-work"),
  queueCountPill: document.getElementById("queue-count-pill"),
  btnScoutNow: document.getElementById("btn-scout-now"),
  btnQueueNext: document.getElementById("btn-queue-next"),
  queuePlatform: document.getElementById("queue-platform"),
  optQueueListedOnly: document.getElementById("opt-queue-listed-only"),
  fileImportQueue: document.getElementById("file-import-queue"),
  queueStatus: document.getElementById("queue-status"),
  queueList: document.getElementById("queue-list"),
  bridgePill: document.getElementById("bridge-pill"),
  bridgeDetail: document.getElementById("bridge-detail"),
  capturedJob: document.getElementById("captured-job"),
  resultPanel: document.getElementById("result-panel"),
  resultBadge: document.getElementById("result-badge"),
  resultFrames: document.getElementById("result-frames"),
  resultError: document.getElementById("result-error"),
  unansweredBlock: document.getElementById("unanswered-block"),
  unansweredList: document.getElementById("unanswered-list"),
  filledBlock: document.getElementById("filled-block"),
  filledList: document.getElementById("filled-list"),
  optAutoAuth: document.getElementById("opt-auto-auth"),
  optAutoResume: document.getElementById("opt-auto-resume"),
  optAutoLearn: document.getElementById("opt-auto-learn"),
  optFixAddress: document.getElementById("opt-fix-address"),
  optShowHud: document.getElementById("opt-show-hud"),
  btnToggleEditor: document.getElementById("btn-toggle-editor"),
  profileEditor: document.getElementById("profile-editor"),
  btnSaveEditor: document.getElementById("btn-save-editor"),
  btnExportMd: document.getElementById("btn-export-md"),
  peFirstName: document.getElementById("pe-first-name"),
  peLastName: document.getElementById("pe-last-name"),
  peEmail: document.getElementById("pe-email"),
  pePhone: document.getElementById("pe-phone"),
  peSalary: document.getElementById("pe-salary"),
  peStreet: document.getElementById("pe-street"),
  peCity: document.getElementById("pe-city"),
  peState: document.getElementById("pe-state"),
  peZip: document.getElementById("pe-zip"),
  peCountry: document.getElementById("pe-country"),
  peLinkedin: document.getElementById("pe-linkedin"),
  peGithub: document.getElementById("pe-github"),
  peWebsite: document.getElementById("pe-website"),
  peEmployer: document.getElementById("pe-employer"),
  peTitle: document.getElementById("pe-title"),
  peStack: document.getElementById("pe-stack"),
  peSchool: document.getElementById("pe-school"),
  peDegree: document.getElementById("pe-degree"),
  fileImportMd: document.getElementById("file-import-md"),
  btnResetProfile: document.getElementById("btn-reset-profile"),
  btnClearLearned: document.getElementById("btn-clear-learned"),
  profileStatus: document.getElementById("profile-status")
};

async function refreshProfileSummary() {
  const stored = await chrome.storage.local.get(["customProfile", "customProfileImportedAt", "learnedAnswers"]);
  const learnedCount = stored.learnedAnswers && typeof stored.learnedAnswers === "object"
    ? Object.keys(stored.learnedAnswers).length
    : 0;
  const learnedSuffix = learnedCount > 0 ? ` + ${learnedCount} learned` : "";

  const openWizardTab = (tabParam = "") => {
    const url = chrome.runtime.getURL(`welcome.html${tabParam ? `?tab=${tabParam}` : ""}`);
    chrome.tabs.create({ url });
  };
  if (el.btnOpenWizard && !el.btnOpenWizard.dataset.bound) {
    el.btnOpenWizard.dataset.bound = "1";
    el.btnOpenWizard.addEventListener("click", () => openWizardTab());
    el.btnOpenMdGuide?.addEventListener("click", () => openWizardTab("md"));
    el.btnProfileWizard?.addEventListener("click", () => openWizardTab());
    el.btnViewLearned?.addEventListener("click", () => openWizardTab("answers"));
  }

  let activeObj = null;
  if (stored.customProfile && stored.customProfile.entries) {
    activeObj = stored.customProfile;
    const count = Object.keys(activeObj.entries).length;
    const wh = (activeObj.workHistory || []).length;
    el.profileSummary.textContent = `Local profile · ${count} answers${learnedSuffix}${wh ? `, ${wh} employers` : ""}`;
  } else {
    try {
      const url = chrome.runtime.getURL("default-profile.json");
      const resp = await fetch(url);
      activeObj = await resp.json();
      el.profileSummary.textContent = `Not configured yet — click Setup Wizard below`;
    } catch {
      el.profileSummary.textContent = "Profile not found — click Setup Wizard below";
    }
  }

  const idx = activeObj ? window.JobApplicatorMatcher.buildProfileIndex(activeObj) : null;
  const needsSetup = !idx || !idx.firstName || !idx.email;
  el.setupBanner?.classList.toggle("hidden", !needsSetup);
}

async function loadSettings() {
  const stored = await chrome.storage.local.get([
    "autoFillAuth",
    "autoUploadResume",
    "autoLearnAnswers",
    "fixParsedAddress",
    "showHud",
    "queuePlatformFilter",
    "queueListedSalaryOnly"
  ]);
  el.optAutoAuth.checked = stored.autoFillAuth !== false;
  el.optAutoResume.checked = stored.autoUploadResume !== false;
  el.optAutoLearn.checked = stored.autoLearnAnswers !== false;
  el.optFixAddress.checked = stored.fixParsedAddress !== false;
  el.optShowHud.checked = stored.showHud !== false;
  el.queuePlatform.value = stored.queuePlatformFilter || "all";
  el.optQueueListedOnly.checked = Boolean(stored.queueListedSalaryOnly);
}

async function getCurrentProfileObject() {
  const stored = await chrome.storage.local.get(["customProfile"]);
  if (stored.customProfile && stored.customProfile.entries) {
    return stored.customProfile;
  }
  const url = chrome.runtime.getURL("default-profile.json");
  const resp = await fetch(url);
  return await resp.json();
}

async function populateProfileEditor() {
  const obj = await getCurrentProfileObject();
  const idx = window.JobApplicatorMatcher.buildProfileIndex(obj);
  el.peFirstName.value = idx.firstName || "";
  el.peLastName.value = idx.lastName || "";
  el.peEmail.value = idx.email || "";
  el.pePhone.value = idx.phone || "";
  el.peSalary.value = idx.salary || "";
  el.peStreet.value = idx.street || "";
  el.peCity.value = idx.city || "";
  el.peState.value = idx.state || "";
  el.peZip.value = idx.zip || "";
  el.peCountry.value = idx.country || "United States";
  el.peLinkedin.value = idx.linkedIn || "";
  el.peGithub.value = idx.github || "";
  el.peWebsite.value = idx.website || "";
  el.peEmployer.value = idx.currentEmployer || "";
  el.peTitle.value = idx.currentJobTitle || "";
  el.peStack.value = idx.primaryStack || "";
  el.peSchool.value = idx.school || "";
  el.peDegree.value = idx.degree || "";
}

async function refreshJobQueue() {
  const filters = {
    status: "active",
    platform: el.queuePlatform.value || "all",
    listedSalaryOnly: el.optQueueListedOnly.checked
  };
  try {
    const data = await chrome.runtime.sendMessage({ type: "JA_GET_QUEUE", filters });
    if (!data || !data.ok) {
      el.queueCountPill.className = "pill pill-warn";
      el.queueCountPill.textContent = "Offline";
      el.queueStatus.textContent = data?.error || "Could not load job queue.";
      el.queueList.classList.add("hidden");
      return;
    }

    const c = data.counts || { active: 0, applied: 0, skipped: 0, verified180kPending: 0 };
    const jobs = Array.isArray(data.jobs) ? data.jobs : [];
    const scout = data.scout;

    el.queueCountPill.className = jobs.length > 0 ? "pill pill-ok" : "pill pill-muted";
    el.queueCountPill.textContent = `${jobs.length} ready · ${c.applied || 0} done`;

    if (scout && scout.isRunning) {
      el.btnScoutNow.disabled = true;
      el.btnScoutNow.textContent = "Scanning...";
      el.queueStatus.textContent = `Scouting ${scout.currentBoard || "ATS boards"}... (${scout.lastAddedCount || 0} new so far)`;
    } else {
      el.btnScoutNow.disabled = false;
      el.btnScoutNow.textContent = "🔄 Scan";
      if (data.source === "offline") {
        el.queueStatus.innerHTML = `Start <code>ChromeExtension\\start-resume-bridge.cmd</code> or click <b>Import File</b> to load <code>job-queue.json</code>.`;
      } else if (jobs.length === 0) {
        el.queueStatus.textContent = `No matching pending jobs (${c.applied || 0} applied). Click Scan to search for new roles.`;
      } else {
        const srcLabel = data.source === "file" ? `File: ${data.queueFile}` : `${c.verified180kPending || 0} listed $180k+ · Alt+Shift+N for next`;
        el.queueStatus.textContent = srcLabel;
      }
    }

    el.btnQueueNext.disabled = jobs.length === 0;
    el.queueList.innerHTML = "";

    if (jobs.length === 0) {
      el.queueList.classList.add("hidden");
      return;
    }

    el.queueList.classList.remove("hidden");
    for (const job of jobs.slice(0, 25)) {
      const row = document.createElement("div");
      row.className = "queue-item";
      row.title = `${job.title}\n${job.company} · ${job.location}\n${job.url}`;

      const acctTag = job.accountStatus === "no_account"
        ? `<span class="qtag qtag-acct">⚡ No Login</span>`
        : (job.accountStatus === "has_account"
          ? `<span class="qtag qtag-acct">🔑 Account</span>`
          : `<span class="qtag qtag-new">🆕 New</span>`);

      const salTag = job.salaryText
        ? `<span class="qtag qtag-salary">${escapeHtml(job.salaryText.slice(0, 28))}</span>`
        : "";

      row.innerHTML = `
        <div class="queue-item-main">
          <div class="queue-item-title">${escapeHtml(job.title || "Software Engineer")}</div>
          <div class="queue-item-meta">
            <span>${escapeHtml(job.company || job.platform)}</span>
            <span class="qtag">${escapeHtml(job.platform || "ATS")}</span>
            ${acctTag}
            ${salTag}
          </div>
        </div>
        <div class="queue-item-actions">
          <button class="qicon-btn" data-act="applied" title="Mark Applied">✓</button>
          <button class="qicon-btn" data-act="skipped" title="Skip">⏭</button>
        </div>
      `;

      row.addEventListener("click", async (evt) => {
        const btn = evt.target.closest("button[data-act]");
        if (btn) {
          evt.stopPropagation();
          const act = btn.getAttribute("data-act");
          await chrome.runtime.sendMessage({ type: "JA_QUEUE_SET_STATUS", id: job.id, url: job.url, status: act });
          await refreshJobQueue();
          return;
        }
        await chrome.runtime.sendMessage({ type: "JA_QUEUE_OPEN_JOB", job });
        window.close();
      });

      el.queueList.appendChild(row);
    }
  } catch (err) {
    el.queueStatus.textContent = `Queue error: ${err}`;
  }
}

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

async function refreshBridgeAndJobStatus() {
  try {
    const health = await chrome.runtime.sendMessage({ type: "JA_CHECK_BRIDGE_HEALTH" });
    if (health && health.online) {
      el.bridgePill.className = "pill pill-ok";
      el.bridgePill.textContent = "Online";
      el.bridgeDetail.textContent = health.tailorEnabled
        ? `Ready · ${health.provider}`
        : `Online · Serving default Resume.pdf (tailoring disabled in .env)`;
    } else {
      el.bridgePill.className = "pill pill-warn";
      el.bridgePill.textContent = "Offline";
      el.bridgeDetail.innerHTML = `Run <code>ChromeExtension\\start-resume-bridge.cmd</code> to enable automatic per-job tailoring &amp; PDF upload.`;
    }
  } catch {
    el.bridgePill.className = "pill pill-warn";
    el.bridgePill.textContent = "Offline";
  }

  try {
    const [activeTab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!activeTab?.id) return;
    const jobRes = await chrome.runtime.sendMessage({ type: "JA_GET_ACTIVE_JOB_CONTEXT", tabId: activeTab.id });
    const ctx = jobRes?.context;
    if (ctx && (ctx.jobTitle || ctx.company)) {
      const jdLen = (ctx.jobDescription || "").length;
      const titlePart = ctx.jobTitle || "Job posting";
      const compPart = ctx.company ? ` @ ${ctx.company}` : "";
      el.capturedJob.textContent = `Captured JD: ${titlePart}${compPart} (${jdLen > 0 ? `${jdLen.toLocaleString()} chars` : "title only"})`;
      el.capturedJob.classList.remove("hidden");
    } else {
      el.capturedJob.classList.add("hidden");
    }
  } catch {
    // Ignore
  }
}

function renderFillResult(res) {
  el.resultPanel.classList.remove("hidden");
  el.resultError.classList.add("hidden");
  el.unansweredBlock.classList.add("hidden");
  el.filledBlock.classList.add("hidden");
  el.unansweredList.innerHTML = "";
  el.filledList.innerHTML = "";

  if (!res || !res.ok) {
    el.resultBadge.className = "badge err";
    el.resultBadge.textContent = "Could not fill";
    el.resultFrames.textContent = "";
    el.resultError.textContent = res?.error || "Unknown error.";
    el.resultError.classList.remove("hidden");
    return;
  }

  const reqCount = (res.unansweredRequired || []).length;
  el.resultBadge.className = reqCount > 0 ? "badge warn" : "badge";
  el.resultBadge.textContent = reqCount > 0
    ? `Filled ${res.filledCount} · ${reqCount} required left`
    : `Filled ${res.filledCount} field${res.filledCount === 1 ? "" : "s"}`;

  el.resultFrames.textContent = `${res.frameCount || 1} frame${res.frameCount === 1 ? "" : "s"} scanned`;

  if (reqCount > 0) {
    el.unansweredBlock.classList.remove("hidden");
    for (const item of res.unansweredRequired) {
      const li = document.createElement("li");
      li.textContent = item;
      el.unansweredList.appendChild(li);
    }
  }

  if (Array.isArray(res.filledFields) && res.filledFields.length > 0) {
    el.filledBlock.classList.remove("hidden");
    for (const item of res.filledFields) {
      const li = document.createElement("li");
      li.textContent = item;
      el.filledList.appendChild(li);
    }
  }
}

async function triggerFill(fillWorkHistory) {
  el.btnFill.disabled = true;
  el.btnFillWork.disabled = true;
  const originalLabel = fillWorkHistory ? el.btnFillWork.textContent : el.btnFill.textContent;
  if (fillWorkHistory) {
    el.btnFillWork.textContent = "Filling form + work history...";
  } else {
    el.btnFill.textContent = "Filling all frames...";
  }

  try {
    const [activeTab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!activeTab?.id) {
      renderFillResult({ ok: false, error: "No active browser tab found." });
      return;
    }
    const res = await chrome.runtime.sendMessage({
      type: "JA_TRIGGER_FILL_ALL_FRAMES",
      tabId: activeTab.id,
      fillWorkHistory
    });
    renderFillResult(res);
  } catch (err) {
    renderFillResult({ ok: false, error: String(err) });
  } finally {
    el.btnFill.disabled = false;
    el.btnFillWork.disabled = false;
    if (fillWorkHistory) {
      el.btnFillWork.textContent = originalLabel;
    } else {
      el.btnFill.textContent = originalLabel;
    }
  }
}

async function triggerTailorResume() {
  el.btnFill.disabled = true;
  el.btnFillWork.disabled = true;
  el.btnTailorResume.disabled = true;
  const orig = el.btnTailorResume.textContent;
  el.btnTailorResume.textContent = "Tailoring & uploading...";

  try {
    const [activeTab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!activeTab?.id) {
      renderFillResult({ ok: false, error: "No active browser tab found." });
      return;
    }
    const res = await chrome.runtime.sendMessage({
      type: "JA_TAILOR_AND_UPLOAD_RESUME",
      tabId: activeTab.id,
      auto: false,
      force: true
    });

    if (res && res.uploaded) {
      const details = [
        `${res.tailored ? "Tailored PDF" : "Default PDF"}: ${res.fileName}`,
        res.headline ? `Headline: ${res.headline}` : null,
        res.provider ? `Provider: ${res.provider}` : null,
        res.matchedKeywords?.length ? `Keywords: ${res.matchedKeywords.slice(0, 8).join(", ")}` : null
      ].filter(Boolean);

      renderFillResult({
        ok: true,
        filledCount: 1,
        frameCount: res.uploadedCount || 1,
        filledFields: details,
        unansweredRequired: []
      });
    } else {
      renderFillResult({ ok: false, error: res?.error || "Could not tailor or upload resume." });
    }
  } catch (err) {
    renderFillResult({ ok: false, error: String(err) });
  } finally {
    el.btnFill.disabled = false;
    el.btnFillWork.disabled = false;
    el.btnTailorResume.disabled = false;
    el.btnTailorResume.textContent = orig;
  }
}

el.btnFill.addEventListener("click", () => triggerFill(false));
el.btnTailorResume.addEventListener("click", triggerTailorResume);
el.btnFillWork.addEventListener("click", () => triggerFill(true));

el.optAutoAuth.addEventListener("change", async () => {
  await chrome.storage.local.set({ autoFillAuth: el.optAutoAuth.checked });
});

el.optAutoResume.addEventListener("change", async () => {
  await chrome.storage.local.set({ autoUploadResume: el.optAutoResume.checked });
});

el.optAutoLearn.addEventListener("change", async () => {
  await chrome.storage.local.set({ autoLearnAnswers: el.optAutoLearn.checked });
});

el.optFixAddress.addEventListener("change", async () => {
  await chrome.storage.local.set({ fixParsedAddress: el.optFixAddress.checked });
});

el.optShowHud.addEventListener("change", async () => {
  const show = el.optShowHud.checked;
  await chrome.storage.local.set({ showHud: show });
  const [activeTab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (activeTab?.id) {
    chrome.tabs.sendMessage(activeTab.id, { type: "JA_SET_HUD_VISIBILITY", show }).catch(() => {});
  }
});

el.btnToggleEditor.addEventListener("click", async () => {
  const opening = el.profileEditor.classList.contains("hidden");
  el.profileEditor.classList.toggle("hidden");
  el.btnToggleEditor.textContent = opening ? "Hide Editor" : "✏️ Edit Profile";
  if (opening) {
    await populateProfileEditor();
  }
});

el.btnSaveEditor.addEventListener("click", async () => {
  const base = await getCurrentProfileObject();
  const entries = { ...(base.entries || {}) };
  const setIfVal = (key, val) => {
    const v = (val || "").trim();
    if (v) entries[key] = v;
  };
  const fn = el.peFirstName.value.trim();
  const ln = el.peLastName.value.trim();
  const full = `${fn} ${ln}`.trim();
  setIfVal("Legal first name", fn);
  setIfVal("Preferred name", fn);
  setIfVal("Preferred First Name", fn);
  setIfVal("Legal last name", ln);
  setIfVal("Legal name", full);
  setIfVal("Full legal name", full);
  setIfVal("Email", el.peEmail.value);
  setIfVal("Phone", el.pePhone.value);
  setIfVal("Salary expectations", el.peSalary.value);
  setIfVal("Address Line 1", el.peStreet.value);
  setIfVal("Street address", el.peStreet.value);
  setIfVal("City", el.peCity.value);
  setIfVal("State", el.peState.value);
  setIfVal("Postal Code", el.peZip.value);
  setIfVal("Country", el.peCountry.value);
  const res = [el.peCity.value.trim(), el.peState.value.trim(), el.peZip.value.trim()].filter(Boolean).join(", ");
  setIfVal("Residence", res);
  setIfVal("Address", [el.peStreet.value.trim(), res].filter(Boolean).join(", "));
  setIfVal("LinkedIn profile URL", el.peLinkedin.value);
  setIfVal("GitHub profile URL", el.peGithub.value);
  setIfVal("Open source links", el.peGithub.value);
  setIfVal("Website", el.peWebsite.value);
  setIfVal("Current or most recent employer", el.peEmployer.value);
  setIfVal("Current employer", el.peEmployer.value);
  setIfVal("Current or most recent job title", el.peTitle.value);
  setIfVal("Current job title", el.peTitle.value);
  setIfVal("What is your primary programming language and/or framework?", el.peStack.value);
  setIfVal("School", el.peSchool.value);
  setIfVal("Degree", el.peDegree.value);

  await chrome.storage.local.set({
    customProfile: { entries, workHistory: base.workHistory || [] },
    customProfileImportedAt: new Date().toISOString()
  });
  el.profileStatus.textContent = "Profile saved locally in Chrome.";
  await refreshProfileSummary();
});

el.btnExportMd.addEventListener("click", async () => {
  const base = await getCurrentProfileObject();
  const stored = await chrome.storage.local.get(["learnedAnswers"]);
  const merged = { ...(base.entries || {}), ...(stored.learnedAnswers || {}) };
  const lines = ["# Personal application answers", ""];
  for (const [k, v] of Object.entries(merged)) {
    lines.push(`- ${k}: ${v}`);
  }
  const blob = new Blob([lines.join("\n") + "\n"], { type: "text/markdown;charset=utf-8" });
  const dlUrl = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = dlUrl;
  a.download = "personal.md";
  a.click();
  setTimeout(() => URL.revokeObjectURL(dlUrl), 1000);
  el.profileStatus.textContent = `Exported ${Object.keys(merged).length} entries to personal.md.`;
});

el.fileImportMd.addEventListener("change", async (evt) => {
  const file = evt.target.files?.[0];
  if (!file) return;
  try {
    const text = await file.text();
    const parsed = window.JobApplicatorMatcher.parsePersonalMarkdown(text);
    const entryCount = Object.keys(parsed.entries || {}).length;
    if (entryCount === 0) {
      el.profileStatus.textContent = "No Question: Answer entries found in file.";
      return;
    }
    await chrome.storage.local.set({
      customProfile: parsed,
      customProfileImportedAt: new Date().toISOString()
    });
    el.profileStatus.textContent = `Imported ${entryCount} answers & ${(parsed.workHistory || []).length} employers from ${file.name}.`;
    await refreshProfileSummary();
  } catch (err) {
    el.profileStatus.textContent = `Import failed: ${err}`;
  } finally {
    el.fileImportMd.value = "";
  }
});

el.btnResetProfile.addEventListener("click", async () => {
  await chrome.storage.local.remove(["customProfile", "customProfileImportedAt"]);
  el.profileStatus.textContent = "Reverted to bundled default-profile.json.";
  await refreshProfileSummary();
});

el.btnClearLearned.addEventListener("click", async () => {
  await chrome.storage.local.remove(["learnedAnswers"]);
  el.profileStatus.textContent = "Cleared locally learned Chrome answers (personal.md unchanged).";
  await refreshProfileSummary();
});

el.btnQueueNext.addEventListener("click", async () => {
  el.btnQueueNext.disabled = true;
  el.btnQueueNext.textContent = "Opening...";
  try {
    const res = await chrome.runtime.sendMessage({
      type: "JA_QUEUE_START_OR_NEXT",
      filters: {
        platform: el.queuePlatform.value || "all",
        listedSalaryOnly: el.optQueueListedOnly.checked
      }
    });
    if (res && res.ok && res.nextJob) {
      window.close();
    } else {
      el.queueStatus.textContent = res?.error || "No pending jobs left in queue.";
      await refreshJobQueue();
    }
  } finally {
    el.btnQueueNext.disabled = false;
    el.btnQueueNext.textContent = "▶ Start / Next Job";
  }
});

el.btnScoutNow.addEventListener("click", async () => {
  el.btnScoutNow.disabled = true;
  el.btnScoutNow.textContent = "Scanning...";
  const res = await chrome.runtime.sendMessage({ type: "JA_TRIGGER_SCOUT" });
  if (res && res.ok) {
    el.queueStatus.textContent = "Background scout started — refreshing in a few seconds...";
    setTimeout(refreshJobQueue, 4000);
  } else {
    el.queueStatus.textContent = res?.error || "Could not start scout.";
    el.btnScoutNow.disabled = false;
    el.btnScoutNow.textContent = "🔄 Scan";
  }
});

el.queuePlatform.addEventListener("change", async () => {
  await chrome.storage.local.set({ queuePlatformFilter: el.queuePlatform.value });
  await refreshJobQueue();
});

el.optQueueListedOnly.addEventListener("change", async () => {
  await chrome.storage.local.set({ queueListedSalaryOnly: el.optQueueListedOnly.checked });
  await refreshJobQueue();
});

el.fileImportQueue.addEventListener("change", async (evt) => {
  const file = evt.target.files?.[0];
  if (!file) return;
  try {
    const text = await file.text();
    const res = await chrome.runtime.sendMessage({
      type: "JA_IMPORT_QUEUE_FILE",
      fileName: file.name,
      text
    });
    el.queueStatus.textContent = res?.ok
      ? `Imported ${res.count} queued job(s) from ${file.name}.`
      : (res?.error || "Queue import failed.");
    await refreshJobQueue();
  } finally {
    el.fileImportQueue.value = "";
  }
});

refreshProfileSummary();
loadSettings().then(refreshJobQueue);
refreshBridgeAndJobStatus();
