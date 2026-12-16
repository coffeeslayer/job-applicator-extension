// Job Applicator Autofill — Setup Wizard, Learned Answers Manager & personal.md Guide

const M = window.JobApplicatorMatcher;

const PERSONAL_MD_TEMPLATE = `# Personal application answers

- Legal first name: YourFirstName
- Legal last name: YourLastName
- Full legal name: YourFirstName YourLastName
- Preferred name: YourFirstName
- Email: you@example.com
- Phone: 5551234567
- Phone Device Type: Mobile
- Country Phone Code: United States of America (+1)
- Address Line 1: 123 Main Street
- City: Austin
- State: Texas
- Postal Code: 78701
- Country: United States
- Residence: Austin, TX 78701
- LinkedIn profile URL: https://www.linkedin.com/in/your-handle/
- GitHub profile URL: https://github.com/your-username
- Website: https://your-portfolio.com

## Role, Compensation & Work Authorization
- Current or most recent employer: Your Current Company
- Current or most recent job title: Senior Software Engineer
- What is your primary programming language and/or framework?: TypeScript, .NET
- Salary expectations: $180,000
- Authorized to work in the United States: Yes
- Requires sponsorship: No
- Over 18: Yes
- Are you open to relocating?: No
- What percentage of travel are you willing to consider?: 0%
- Referral source: LinkedIn

## Education
- School: Your University
- Degree: Bachelor's Degree
- Field of Study: Computer Science
- Graduation year: 2016

## Voluntary Self-Identification (EEO)
- Gender: I don't wish to answer
- Race/Ethnicity: I don't wish to answer
- Hispanic/Latino: I don't wish to answer
- Veteran Status: I don't wish to answer
- Disability status: I don't wish to answer
- Sexual orientation: I don't wish to answer

## Learned Answers
- Are you located in the US or Canada?: Yes
- It is important to us to create an accessible and inclusive interview experience. Please let us know if there are any adjustments we can make to assist you during the hiring and interview process.: None
`;

const tabs = {
  wizard: document.getElementById("tab-wizard"),
  answers: document.getElementById("tab-answers"),
  md: document.getElementById("tab-md")
};

const views = {
  wizard: document.getElementById("view-wizard"),
  answers: document.getElementById("view-answers"),
  md: document.getElementById("view-md")
};

const fields = {
  first: document.getElementById("w-first"),
  last: document.getElementById("w-last"),
  email: document.getElementById("w-email"),
  phone: document.getElementById("w-phone"),
  street: document.getElementById("w-street"),
  city: document.getElementById("w-city"),
  state: document.getElementById("w-state"),
  zip: document.getElementById("w-zip"),
  country: document.getElementById("w-country"),
  linkedin: document.getElementById("w-linkedin"),
  github: document.getElementById("w-github"),
  website: document.getElementById("w-website"),
  employer: document.getElementById("w-employer"),
  title: document.getElementById("w-title"),
  stack: document.getElementById("w-stack"),
  salary: document.getElementById("w-salary"),
  school: document.getElementById("w-school"),
  degree: document.getElementById("w-degree"),
  major: document.getElementById("w-major"),
  gradyear: document.getElementById("w-gradyear"),
  auth: document.getElementById("w-auth"),
  sponsor: document.getElementById("w-sponsor"),
  relocate: document.getElementById("w-relocate"),
  eeo: document.getElementById("w-eeo")
};

let currentStep = 1;

function switchTab(name) {
  for (const [k, btn] of Object.entries(tabs)) {
    btn.classList.toggle("active", k === name);
    views[k].classList.toggle("hidden", k !== name);
  }
  if (name === "answers") {
    renderLearnedAnswers();
  }
}

function goToStep(step) {
  currentStep = step;
  for (const s of [1, 2, 3]) {
    document.getElementById(`step-${s}`).classList.toggle("hidden", s !== step);
  }
  document.querySelectorAll(".step-pill").forEach(pill => {
    const n = Number(pill.dataset.step);
    pill.classList.toggle("active", n === step);
    pill.classList.toggle("done", n < step);
  });
}

async function getActiveProfileObject() {
  const stored = await chrome.storage.local.get(["customProfile"]);
  if (stored.customProfile && stored.customProfile.entries) {
    return stored.customProfile;
  }
  const url = chrome.runtime.getURL("default-profile.json");
  const resp = await fetch(url);
  return await resp.json();
}

async function hydrateWizardFromProfile() {
  const obj = await getActiveProfileObject();
  const idx = M.buildProfileIndex(obj);
  fields.first.value = idx.firstName || "";
  fields.last.value = idx.lastName || "";
  fields.email.value = idx.email || "";
  fields.phone.value = idx.phone || "";
  fields.street.value = idx.street || "";
  fields.city.value = idx.city || "";
  fields.state.value = idx.state || "";
  fields.zip.value = idx.zip || "";
  fields.country.value = idx.country || "United States";
  fields.linkedin.value = idx.linkedIn || "";
  fields.github.value = idx.github || "";
  fields.website.value = idx.website || "";
  fields.employer.value = idx.currentEmployer || "";
  fields.title.value = idx.currentJobTitle || "";
  fields.stack.value = idx.primaryStack || "";
  fields.salary.value = idx.salary || "";
  fields.school.value = idx.school || "";
  if (idx.degree) fields.degree.value = idx.degree;
  fields.major.value = idx.major || "";
  fields.gradyear.value = idx.eduEndYear || "";
  fields.auth.value = idx.read("Authorized to work in the United States") || "Yes";
  fields.sponsor.value = idx.read("Requires sponsorship") || "No";
  fields.relocate.value = idx.relocate || "No";
  const gVal = idx.read("Gender");
  fields.eeo.value = gVal === "" ? "custom" : "I don't wish to answer";
  document.getElementById("ready-name").textContent = idx.firstName || "there";
}

async function saveWizardProfile() {
  const base = await getActiveProfileObject();
  const entries = { ...(base.entries || {}) };
  const put = (key, val) => {
    const v = (val || "").trim();
    if (v) entries[key] = v;
    else delete entries[key];
  };

  const fn = fields.first.value.trim();
  const ln = fields.last.value.trim();
  const full = `${fn} ${ln}`.trim();
  put("Legal first name", fn);
  put("Preferred name", fn);
  put("Preferred First Name", fn);
  put("Legal last name", ln);
  put("Legal name", full);
  put("Full legal name", full);
  put("Email", fields.email.value);
  put("Phone", fields.phone.value);
  put("Phone Device Type", entries["Phone Device Type"] || "Mobile");
  put("Country Phone Code", entries["Country Phone Code"] || "United States of America (+1)");
  put("Address Line 1", fields.street.value);
  put("Street address", fields.street.value);
  put("City", fields.city.value);
  put("State", fields.state.value);
  put("Postal Code", fields.zip.value);
  put("Country", fields.country.value || "United States");
  const res = [fields.city.value.trim(), fields.state.value.trim(), fields.zip.value.trim()].filter(Boolean).join(", ");
  put("Residence", res);
  put("Address", [fields.street.value.trim(), res].filter(Boolean).join(", "));
  put("LinkedIn profile URL", fields.linkedin.value);
  put("GitHub profile URL", fields.github.value);
  put("Open source links", fields.github.value);
  put("Website", fields.website.value);
  put("Current or most recent employer", fields.employer.value);
  put("Current employer", fields.employer.value);
  put("Current or most recent job title", fields.title.value);
  put("Current job title", fields.title.value);
  put("What is your primary programming language and/or framework?", fields.stack.value);
  put("Salary expectations", fields.salary.value);
  put("School", fields.school.value);
  put("Degree", fields.degree.value);
  put("Field of Study", fields.major.value);
  put("Graduation year", fields.gradyear.value);
  put("Education end year", fields.gradyear.value);
  put("Authorized to work in the United States", fields.auth.value);
  put("US citizenship", fields.auth.value);
  put("Requires sponsorship", fields.sponsor.value);
  put("Are you open to relocating?", fields.relocate.value);

  const eeoChoice = fields.eeo.value === "custom" ? "" : "I don't wish to answer";
  for (const k of ["Gender", "Gender identity", "Race/Ethnicity", "Hispanic/Latino", "Veteran Status", "Sexual orientation", "Pronouns", "Transgender identity", "Disability status", "Default answer for unanswered voluntary EEO questions"]) {
    put(k, eeoChoice);
  }

  await chrome.storage.local.set({
    customProfile: { entries, workHistory: base.workHistory || [] },
    customProfileImportedAt: new Date().toISOString(),
    setupCompleted: Boolean(fn && fields.email.value.trim())
  });

  document.getElementById("ready-name").textContent = fn || "there";
}

async function importMarkdownFile(file, statusEl) {
  if (!file) return;
  try {
    const text = await file.text();
    const parsed = M.parsePersonalMarkdown(text);
    const count = Object.keys(parsed.entries || {}).length;
    if (count === 0) {
      statusEl.className = "status-msg err";
      statusEl.textContent = "No '- Question: Answer' lines found in that file.";
      return;
    }
    await chrome.storage.local.set({
      customProfile: parsed,
      customProfileImportedAt: new Date().toISOString(),
      setupCompleted: true
    });
    await hydrateWizardFromProfile();
    statusEl.className = "status-msg";
    statusEl.textContent = `Imported ${count} answers from ${file.name}!`;
    goToStep(3);
    switchTab("wizard");
  } catch (err) {
    statusEl.className = "status-msg err";
    statusEl.textContent = `Import failed: ${err}`;
  }
}

async function exportPersonalMarkdown() {
  const base = await getActiveProfileObject();
  const stored = await chrome.storage.local.get(["learnedAnswers"]);
  const baseEntries = base.entries || {};
  const learned = stored.learnedAnswers || {};
  const lines = ["# Personal application answers", ""];
  for (const [k, v] of Object.entries(baseEntries)) {
    if (v !== undefined && v !== "") lines.push(`- ${k}: ${v}`);
  }
  const learnedKeys = Object.keys(learned);
  if (learnedKeys.length > 0) {
    lines.push("", "## Learned Answers");
    for (const k of learnedKeys) {
      lines.push(`- ${k}: ${learned[k]}`);
    }
  }
  const blob = new Blob([lines.join("\n") + "\n"], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "personal.md";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function downloadTemplate() {
  const blob = new Blob([PERSONAL_MD_TEMPLATE], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "personal.md";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function renderLearnedAnswers() {
  const stored = await chrome.storage.local.get(["learnedAnswers"]);
  const learned = stored.learnedAnswers && typeof stored.learnedAnswers === "object" ? stored.learnedAnswers : {};
  const keys = Object.keys(learned);
  document.getElementById("learned-badge").textContent = String(keys.length);
  const container = document.getElementById("learned-list");
  container.innerHTML = "";

  if (keys.length === 0) {
    const empty = document.createElement("p");
    empty.className = "muted";
    empty.textContent = "No custom learned answers yet. As you fill in unanswered questions on job applications (or add one above), they will appear here automatically.";
    container.appendChild(empty);
    return;
  }

  for (const q of keys.reverse()) {
    const row = document.createElement("div");
    row.className = "qa-row";
    const textDiv = document.createElement("div");
    const qEl = document.createElement("div");
    qEl.className = "qa-q";
    qEl.textContent = q;
    const aEl = document.createElement("div");
    aEl.className = "qa-a";
    aEl.textContent = learned[q];
    textDiv.appendChild(qEl);
    textDiv.appendChild(aEl);

    const del = document.createElement("button");
    del.className = "qa-del";
    del.textContent = "Delete";
    del.addEventListener("click", async () => {
      const fresh = (await chrome.storage.local.get(["learnedAnswers"])).learnedAnswers || {};
      delete fresh[q];
      await chrome.storage.local.set({ learnedAnswers: fresh });
      await renderLearnedAnswers();
    });

    row.appendChild(textDiv);
    row.appendChild(del);
    container.appendChild(row);
  }
}

// Event listeners
tabs.wizard.addEventListener("click", () => switchTab("wizard"));
tabs.answers.addEventListener("click", () => switchTab("answers"));
tabs.md.addEventListener("click", () => switchTab("md"));

document.querySelectorAll(".step-pill").forEach(pill => {
  pill.addEventListener("click", async () => {
    const target = Number(pill.dataset.step);
    if (target > currentStep) await saveWizardProfile();
    goToStep(target);
  });
});

document.getElementById("btn-step1-next").addEventListener("click", async () => {
  const msg = document.getElementById("step1-msg");
  if (!fields.first.value.trim() || !fields.email.value.trim()) {
    msg.className = "status-msg err";
    msg.textContent = "Please enter at least your First Name and Email Address to continue.";
    return;
  }
  msg.textContent = "";
  await saveWizardProfile();
  goToStep(2);
});

document.getElementById("btn-step2-back").addEventListener("click", () => goToStep(1));
document.getElementById("btn-step2-save").addEventListener("click", async () => {
  await saveWizardProfile();
  goToStep(3);
});

document.getElementById("btn-step3-edit").addEventListener("click", () => goToStep(1));
document.getElementById("btn-step3-export").addEventListener("click", exportPersonalMarkdown);
document.getElementById("btn-step3-answers").addEventListener("click", () => switchTab("answers"));

document.getElementById("wiz-import-md").addEventListener("change", (e) => {
  importMarkdownFile(e.target.files?.[0], document.getElementById("step1-msg"));
  e.target.value = "";
});

document.getElementById("guide-import-md").addEventListener("change", (e) => {
  importMarkdownFile(e.target.files?.[0], document.getElementById("guide-status"));
  e.target.value = "";
});

document.getElementById("btn-dl-template").addEventListener("click", downloadTemplate);
document.getElementById("btn-ans-export").addEventListener("click", exportPersonalMarkdown);

document.getElementById("btn-ans-clear").addEventListener("click", async () => {
  await chrome.storage.local.remove("learnedAnswers");
  document.getElementById("qa-status").textContent = "Cleared all locally learned answers.";
  await renderLearnedAnswers();
});

document.getElementById("btn-add-qa").addEventListener("click", async () => {
  const qInput = document.getElementById("new-q");
  const aInput = document.getElementById("new-a");
  const statusEl = document.getElementById("qa-status");
  const q = qInput.value.trim();
  const a = aInput.value.trim();
  if (!q || !a) {
    statusEl.className = "status-msg err";
    statusEl.textContent = "Enter both a question and an answer.";
    return;
  }
  const stored = await chrome.storage.local.get(["learnedAnswers"]);
  const learned = stored.learnedAnswers && typeof stored.learnedAnswers === "object" ? { ...stored.learnedAnswers } : {};
  learned[q] = a;
  await chrome.storage.local.set({ learnedAnswers: learned });
  qInput.value = "";
  aInput.value = "";
  statusEl.className = "status-msg";
  statusEl.textContent = "Saved! This answer will auto-fill on matching questions.";
  await renderLearnedAnswers();
});

// Init
document.getElementById("md-template-preview").textContent = PERSONAL_MD_TEMPLATE;
const params = new URLSearchParams(window.location.search);
if (params.get("tab") === "answers") switchTab("answers");
else if (params.get("tab") === "md") switchTab("md");

hydrateWizardFromProfile();
renderLearnedAnswers();
