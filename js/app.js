/* ==========================================================================
   Gym Log — Main Application
   Auth, welcome/setup, logger, history, program, settings, timer, cloud save.
   ========================================================================== */

(function () {
  "use strict";

  const USER_ID_COL = "user_id";

  const ACCENTS = [
    { id: "emerald", label: "Emerald", color: "#10b981" },
    { id: "blue",    label: "Blue",    color: "#3b82f6" },
    { id: "violet",  label: "Violet",  color: "#8b5cf6" },
    { id: "coral",   label: "Coral",   color: "#f97316" },
    { id: "amber",   label: "Amber",   color: "#f59e0b" },
    { id: "rose",    label: "Rose",    color: "#f43f5e" },
    { id: "cyan",    label: "Cyan",    color: "#06b6d4" },
    { id: "slate",   label: "Slate",   color: "#64748b" }
  ];

  const ACCENT_ALIASES = {
    cobalt: "blue",
    emerald: "emerald",
    violet: "violet",
    crimson: "rose",
    amber: "amber",
    cyan: "cyan",
    rose: "rose",
    slate: "slate",
    blue: "blue",
    coral: "coral"
  };

  const EFFORT_LEVELS = ["Easy", "Moderate", "Hard", "Max"];
  const EXERCISE_GROUPS = ["All", "Chest", "Back", "Shoulders", "Legs", "Arms", "Core"];

  let sb = null;
  let currentUser = null;
  let cloudSaveTimer = null;
  let toastTimer = null;
  let state = createEmptyState();

  const SETUP = {
    savedDays: [],
    currentExercises: [],
    editingIndex: -1,
    selectedGroup: "All",
    searchQuery: ""
  };

  let activeProgramDay = "";
  let progLibraryQuery = "";
  let authMode = "signin";

  const TIMER = { remaining: 0, intervalId: null, paused: false };

  function createEmptyState() {
    return {
      program: {},
      drafts: {},
      history: [],
      settings: {
        displayName: "",
        unit: "kg",
        mode: "dark",
        accent: "blue",
        onboardingComplete: false
      },
      activeDay: ""
    };
  }

  const $ = (id) => document.getElementById(id);

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function showToast(message, type = "") {
    const el = $("toast");
    if (!el) return;
    el.textContent = message;
    el.className = "toast show" + (type ? " " + type : "");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.className = "toast"; }, 3000);
  }

  function parseTarget(targetStr) {
    const raw = String(targetStr || "3 × 8-12").trim();
    const m = raw.match(/^(\d+)(?:\s*[-–]\s*(\d+))?\s*[×xX]\s*(.+)$/);
    if (m) {
      const setsNum = parseInt(m[2] || m[1], 10);
      return {
        sets: Math.max(1, Math.min(8, isNaN(setsNum) ? 3 : setsNum)),
        reps: m[3].trim() || "8-12"
      };
    }
    return { sets: 3, reps: "8-12" };
  }

  function formatTarget(sets, reps) {
    const s = Math.max(1, Math.min(8, parseInt(sets, 10) || 3));
    const r = String(reps || "8-12").trim() || "8-12";
    return s + " × " + r;
  }

  function calcMetrics(wtVal, setsArr) {
    const wt = parseFloat(wtVal);
    const validWt = !isNaN(wt) && wt > 0 ? wt : 0;
    let totalReps = 0;
    let maxReps = 0;
    let filledSets = 0;
    (setsArr || []).forEach((v) => {
      const r = parseFloat(v);
      if (!isNaN(r) && r > 0) {
        totalReps += r;
        if (r > maxReps) maxReps = r;
        filledSets++;
      }
    });
    return {
      wt: validWt,
      totalReps,
      maxReps,
      filledSets,
      volume: Math.round(validWt * totalReps),
      est1rm: validWt > 0 && maxReps > 0 ? Math.round(validWt * (1 + maxReps / 30) * 10) / 10 : 0
    };
  }

  function isDraftExerciseFilled(d) {
    if (!d) return false;
    const hasWt = String(d.wt ?? "").trim() !== "";
    const hasRep = Array.isArray(d.sets) && d.sets.some((s) => String(s ?? "").trim() !== "");
    return hasWt || hasRep;
  }

  function getLastHistoryForExercise(exName) {
    for (let i = state.history.length - 1; i >= 0; i--) {
      const row = state.history[i];
      if (row && row.exercise === exName) return row;
    }
    return null;
  }

  function getBestPRForExercise(exName) {
    let bestWt = 0;
    let best1RM = 0;
    state.history.forEach((row) => {
      if (!row || row.exercise !== exName) return;
      const w = parseFloat(row.wt) || 0;
      const e1 = parseFloat(row.est1rm) || 0;
      if (w > bestWt) bestWt = w;
      if (e1 > best1RM) best1RM = e1;
    });
    return { bestWt, best1RM };
  }

  function normalizeHistoryRow(row) {
    if (!row || typeof row !== "object") return row;
    const sets = Array.isArray(row.sets)
      ? row.sets.slice()
      : [row.s1, row.s2, row.s3, row.s4].filter((v) => v !== undefined && v !== null && String(v) !== "");
    return {
      ...row,
      day: row.day || row.type || "Workout",
      sets,
      month: row.month || String(row.date || "").slice(0, 7)
    };
  }

  function mapAccent(accent) {
    return ACCENT_ALIASES[accent] || "emerald";
  }

  function rebuildDrafts(options = {}) {
    const clearExisting = !!options.clearExisting;
    const onlyDay = options.onlyDay || null;
    const nextDrafts = onlyDay ? { ...state.drafts } : {};
    const daysToBuild = onlyDay ? [onlyDay] : Object.keys(state.program || {});

    daysToBuild.forEach((dayName) => {
      const exercises = state.program[dayName] || [];
      const prevDayDraft = (!clearExisting && state.drafts && state.drafts[dayName] && !Array.isArray(state.drafts[dayName]))
        ? state.drafts[dayName]
        : {};
      const builtDay = {};
      exercises.forEach((ex) => {
        const setCount = parseTarget(ex.target).sets;
        const old = prevDayDraft[ex.name];
        if (!clearExisting && old && typeof old === "object") {
          const oldSets = Array.isArray(old.sets) ? old.sets.slice(0, setCount) : [];
          while (oldSets.length < setCount) oldSets.push("");
          builtDay[ex.name] = {
            wt: old.wt ?? "",
            sets: oldSets,
            effort: old.effort ?? "",
            notes: old.notes ?? ""
          };
        } else {
          builtDay[ex.name] = { wt: "", sets: Array(setCount).fill(""), effort: "", notes: "" };
        }
      });
      nextDrafts[dayName] = builtDay;
    });

    state.drafts = nextDrafts;
  }

  function applyTheme() {
    const mode = state.settings.mode === "light" ? "light" : "dark";
    const accent = ACCENTS.some((a) => a.id === state.settings.accent) ? state.settings.accent : "blue";
    document.documentElement.setAttribute("data-mode", mode);
    document.documentElement.setAttribute("data-accent", accent);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", mode === "light" ? "#f4f6f9" : "#0b0f14");
  }

  function localCacheKey() {
    return currentUser ? "gymlog_v3_" + currentUser.id : "gymlog_v3_guest";
  }

  function saveLocalCache() {
    try { localStorage.setItem(localCacheKey(), JSON.stringify(state)); } catch (e) {}
  }

  function loadLocalCache() {
    try {
      const raw = localStorage.getItem(localCacheKey());
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function setSyncBadge(status, label) {
    const el = $("syncBadge");
    if (!el) return;
    el.className = "status-pill sync-pill " + status;
    el.textContent = label;
  }

  function scheduleCloudSave(delayMs = 900) {
    saveLocalCache();
    setSyncBadge("saving", "Saving…");
    clearTimeout(cloudSaveTimer);
    cloudSaveTimer = setTimeout(saveToCloud, delayMs);
  }

  async function saveToCloud() {
    saveLocalCache();
    if (!sb || !currentUser) {
      setSyncBadge("offline", "Local only");
      return { ok: false, reason: "no-session" };
    }
    setSyncBadge("saving", "Saving…");
    const payload = {
      [USER_ID_COL]: currentUser.id,
      program: state.program,
      drafts: state.drafts,
      history: state.history,
      settings: state.settings,
      active_day: state.activeDay || ""
    };
    try {
      const { error } = await sb.from("user_data").upsert(payload, { onConflict: USER_ID_COL });
      if (error) {
        console.error("Supabase save error:", error);
        setSyncBadge("error", "Sync failed");
        return { ok: false, error };
      }
      setSyncBadge("saved", "Saved");
      return { ok: true };
    } catch (err) {
      console.error("Supabase save exception:", err);
      setSyncBadge("offline", "Offline");
      return { ok: false, error: err };
    }
  }

  async function loadUserData() {
    let cloudRow = null;
    if (sb && currentUser) {
      try {
        const { data, error } = await sb
          .from("user_data")
          .select("program, drafts, history, settings, active_day")
          .eq(USER_ID_COL, currentUser.id)
          .maybeSingle();
        if (error) {
          console.error("Supabase load error:", error);
          setSyncBadge("error", "Load error");
        } else {
          cloudRow = data;
          setSyncBadge("saved", "Saved");
        }
      } catch (err) {
        console.error("Supabase load exception:", err);
        setSyncBadge("offline", "Offline");
      }
    }

    const cached = loadLocalCache();
    const source = cloudRow || cached;
    state = createEmptyState();
    if (source) {
      state.program = (source.program && typeof source.program === "object" && !Array.isArray(source.program)) ? source.program : {};
      state.drafts = (source.drafts && typeof source.drafts === "object" && !Array.isArray(source.drafts)) ? source.drafts : {};
      state.history = Array.isArray(source.history) ? source.history.map(normalizeHistoryRow) : [];
      const incoming = (source.settings && typeof source.settings === "object") ? source.settings : {};
      state.settings = { ...state.settings, ...incoming };
      if (!incoming.mode && incoming.surfaceMode) state.settings.mode = incoming.surfaceMode;
      state.settings.accent = mapAccent(state.settings.accent);
      state.activeDay = source.active_day || source.activeDay || "";
    }

    const dayKeys = Object.keys(state.program);
    if (dayKeys.length > 0 && !state.program[state.activeDay]) state.activeDay = dayKeys[0];
    if (dayKeys.length > 0) rebuildDrafts({ clearExisting: false });
    applyTheme();
  }

  function needsSetup() {
    if (!state.settings.onboardingComplete) return true;
    return Object.keys(state.program || {}).length === 0;
  }

  function showScreen(screenId) {
    ["loadingScreen", "authScreen", "setupScreen", "mainApp"].forEach((id) => {
      const el = $(id);
      if (el) el.classList.toggle("hidden", id !== screenId);
    });
  }

  function setAuthMode(mode) {
    authMode = mode;
    const isSignUp = mode === "signup";
    $("authTitle").textContent = isSignUp ? "Create your account" : "Sign in";
    $("authSub").textContent = isSignUp
      ? "Use an email you can open. We'll send a confirmation link."
      : "Use the email and password from when you created your account.";
    $("authTabSignIn").classList.toggle("active", !isSignUp);
    $("authTabSignIn").setAttribute("aria-selected", String(!isSignUp));
    $("authTabSignUp").classList.toggle("active", isSignUp);
    $("authTabSignUp").setAttribute("aria-selected", String(isSignUp));
    $("authSubmitBtn").textContent = isSignUp ? "Create Account" : "Sign In";
    $("authPassword").setAttribute("autocomplete", isSignUp ? "new-password" : "current-password");
    $("authSignUpHint").classList.toggle("hidden", !isSignUp);
    $("authConfirmBox").classList.add("hidden");
    $("authForm").classList.remove("hidden");
    setAuthBanner("", "");
  }

  function setAuthBanner(msg, type) {
    const el = $("authBanner");
    if (!msg) {
      el.className = "inline-banner hidden";
      el.textContent = "";
      return;
    }
    el.className = "inline-banner " + (type || "info");
    el.textContent = msg;
  }

  async function handleAuthSubmit(e) {
    e.preventDefault();
    if (!sb) {
      setAuthBanner("Supabase config missing. Check js/config.js.", "error");
      return;
    }
    const email = $("authEmail").value.trim();
    const password = $("authPassword").value;
    if (!email || !email.includes("@")) {
      setAuthBanner("Please enter a valid email address.", "error");
      $("authEmail").focus();
      return;
    }
    if (!password || password.length < 6) {
      setAuthBanner("Password must be at least 6 characters.", "error");
      $("authPassword").focus();
      return;
    }
    const btn = $("authSubmitBtn");
    btn.disabled = true;
    setAuthBanner("", "");
    try {
      if (authMode === "signup") {
        btn.textContent = "Creating account…";
        const redirectUrl = window.location.origin + window.location.pathname;
        const { data, error } = await sb.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: redirectUrl }
        });
        if (error) {
          setAuthBanner(error.message || "Could not create account.", "error");
          return;
        }
        if (!data.session) {
          $("authConfirmEmail").textContent = email;
          $("authForm").classList.add("hidden");
          $("authConfirmBox").classList.remove("hidden");
          return;
        }
        await onSignedIn(data.session.user);
      } else {
        btn.textContent = "Signing in…";
        const { data, error } = await sb.auth.signInWithPassword({ email, password });
        if (error) {
          let msg = error.message || "Sign in failed.";
          if (/email not confirmed/i.test(msg)) {
            msg = "Open the confirmation email first, then sign in here.";
          }
          setAuthBanner(msg, "error");
          return;
        }
        await onSignedIn(data.user);
      }
    } finally {
      btn.disabled = false;
      btn.textContent = authMode === "signup" ? "Create Account" : "Sign In";
    }
  }

  async function handleSignOut() {
    clearTimeout(cloudSaveTimer);
    if (sb) await sb.auth.signOut();
    currentUser = null;
    state = createEmptyState();
    setAuthMode("signin");
    showScreen("authScreen");
    showToast("Signed out");
  }

  async function onSignedIn(user) {
    currentUser = user;
    showScreen("loadingScreen");
    await loadUserData();
    if (needsSetup()) openSetupScreen({ skipWelcome: false });
    else openMainApp();
  }

  function openSetupScreen(options = {}) {
    const skipWelcome = !!options.skipWelcome;
    const preloadCurrentProgram = !!options.preloadCurrentProgram;
    SETUP.savedDays = [];
    SETUP.currentExercises = [];
    SETUP.editingIndex = -1;
    SETUP.selectedGroup = "All";
    SETUP.searchQuery = "";
    if (preloadCurrentProgram) {
      Object.keys(state.program || {}).forEach((dayName) => {
        SETUP.savedDays.push({
          name: dayName,
          exercises: (state.program[dayName] || []).map((ex) => ({ ...ex }))
        });
      });
    }
    $("setupDisplayName").value = state.settings.displayName || "";
    updateSegmented($("setupUnitToggle"), "unit", state.settings.unit || "kg");
    resetSetupDayForm();
    setSetupFeedback("", "");
    $("setupWelcome").classList.toggle("hidden", skipWelcome);
    $("setupPlans").classList.add("hidden");
    $("setupBuilder").classList.toggle("hidden", !skipWelcome);
    renderSetupCategories();
    renderSetupLibrary();
    renderSetupSelected();
    renderSetupSavedDays();
    showScreen("setupScreen");
    $("setupScreen").scrollTop = 0;
  }

  function setSetupFeedback(msg, type) {
    [$("setupBanner"), $("setupActionBanner")].forEach((el) => {
      if (!el) return;
      if (!msg) {
        el.className = "inline-banner hidden";
        el.textContent = "";
      } else {
        el.className = "inline-banner " + (type || "info");
        el.textContent = msg;
      }
    });
  }

  function resetSetupDayForm() {
    SETUP.currentExercises = [];
    SETUP.editingIndex = -1;
    $("setupDayName").value = "";
    $("setupDayName").classList.remove("input-error");
    $("setupCustomExInput").value = "";
    $("setupExSearch").value = "";
    SETUP.searchQuery = "";
    $("setupSaveDayBtn").textContent = "Save this day";
    $("setupCancelEditBtn").classList.add("hidden");
    renderSetupSelected();
    renderSetupLibrary();
  }

  function renderSetupCategories() {
    $("setupExCategories").innerHTML = EXERCISE_GROUPS.map((grp) =>
      `<button type="button" class="chip ${SETUP.selectedGroup === grp ? "active" : ""}" data-group="${escapeHtml(grp)}">${escapeHtml(grp)}</button>`
    ).join("");
  }

  function renderSetupLibrary() {
    const listEl = $("setupExLibrary");
    const lib = Array.isArray(window.EXERCISE_LIBRARY) ? window.EXERCISE_LIBRARY : [];
    const q = SETUP.searchQuery.trim().toLowerCase();
    const filtered = lib.filter((ex) => {
      if (SETUP.selectedGroup !== "All" && ex.group !== SETUP.selectedGroup) return false;
      if (!q) return true;
      return ex.name.toLowerCase().includes(q) || (ex.muscles || "").toLowerCase().includes(q);
    });
    const addedNames = new Set(SETUP.currentExercises.map((e) => e.name.toLowerCase()));
    let html = "";
    if (q && !lib.some((e) => e.name.toLowerCase() === q)) {
      html += `<div class="ex-lib-row"><div><div class="ex-lib-name">Add "${escapeHtml(SETUP.searchQuery.trim())}"</div><div class="ex-lib-muscles">Custom exercise</div></div><button type="button" class="btn btn-primary btn-xs" data-add-custom="${escapeHtml(SETUP.searchQuery.trim())}">+ Add</button></div>`;
    }
    if (filtered.length === 0 && !html) {
      html = `<div class="empty-inline" style="border:none;">No matching exercises. Type a name above to add your own.</div>`;
    } else {
      html += filtered.map((ex) => {
        const isAdded = addedNames.has(ex.name.toLowerCase());
        return `<div class="ex-lib-row"><div><div class="ex-lib-name">${escapeHtml(ex.name)}</div><div class="ex-lib-muscles">${escapeHtml(ex.muscles || ex.group || "")}</div></div><button type="button" class="btn ${isAdded ? "btn-secondary" : "btn-primary"} btn-xs" data-add-lib="${escapeHtml(ex.name)}">${isAdded ? "Added" : "+ Add"}</button></div>`;
      }).join("");
    }
    listEl.innerHTML = html;
  }

  function addExerciseToSetupDay(exObj) {
    const cleanName = String(exObj.name || "").trim();
    if (!cleanName) return;
    if (SETUP.currentExercises.some((e) => e.name.toLowerCase() === cleanName.toLowerCase())) {
      setSetupFeedback(cleanName + " is already on this day.", "error");
      showToast("Already on this day", "error");
      return;
    }
    const sets = exObj.defaultSets || parseTarget(exObj.target).sets || 3;
    const reps = exObj.defaultReps || parseTarget(exObj.target).reps || "8-12";
    SETUP.currentExercises.push({
      name: cleanName,
      category: exObj.category || "Primary",
      target: formatTarget(sets, reps),
      muscles: exObj.muscles || "",
      cues: exObj.cues || ""
    });
    setSetupFeedback("", "");
    renderSetupSelected();
    renderSetupLibrary();
  }

  function renderSetupSelected() {
    const listEl = $("setupSelectedList");
    $("setupSelectedCount").textContent = String(SETUP.currentExercises.length);
    if (SETUP.currentExercises.length === 0) {
      listEl.innerHTML = `<div class="empty-inline">No exercises added yet. Pick from the list or type your own above.</div>`;
      return;
    }
    listEl.innerHTML = SETUP.currentExercises.map((ex, idx) => {
      const parsed = parseTarget(ex.target);
      return `<div class="setup-ex-item" data-idx="${idx}"><div class="setup-ex-top"><div><div class="setup-ex-title">${idx + 1}. ${escapeHtml(ex.name)}</div>${ex.muscles ? `<div class="ex-lib-muscles">${escapeHtml(ex.muscles)}</div>` : ""}</div><div class="setup-ex-controls"><button type="button" class="icon-btn" data-move-up="${idx}" ${idx === 0 ? "disabled" : ""}>↑</button><button type="button" class="icon-btn" data-move-down="${idx}" ${idx === SETUP.currentExercises.length - 1 ? "disabled" : ""}>↓</button><button type="button" class="icon-btn danger" data-remove-ex="${idx}">✕</button></div></div><div class="setup-ex-inputs"><div class="mini-field"><label>Sets</label><input type="number" min="1" max="8" value="${parsed.sets}" data-ex-sets="${idx}" /></div><div class="mini-field"><label>Target Reps</label><input type="text" value="${escapeHtml(parsed.reps)}" placeholder="e.g. 8-12" data-ex-reps="${idx}" /></div></div></div>`;
    }).join("");
  }

  function renderSetupSavedDays() {
    const count = SETUP.savedDays.length;
    const builderVisible = !$("setupBuilder").classList.contains("hidden");
    $("setupSavedCard").classList.toggle("hidden", count === 0);
    $("setupDoneBar").classList.toggle("hidden", !builderVisible || count === 0);
    const dayWord = count === 1 ? "day" : "days";
    $("setupSavedCount").textContent = count + " " + dayWord + " saved";
    $("setupDoneSummary").textContent = count + " " + dayWord + " ready";
    $("setupSavedList").innerHTML = SETUP.savedDays.map((day, idx) => `
      <div class="saved-day-item ${SETUP.editingIndex === idx ? "editing" : ""}">
        <div class="saved-day-info">
          <div class="saved-day-name">${escapeHtml(day.name)}</div>
          <div class="saved-day-meta">${day.exercises.length} exercise${day.exercises.length === 1 ? "" : "s"}</div>
        </div>
        <div class="saved-day-actions">
          <button type="button" class="btn btn-secondary btn-xs" data-edit-saved="${idx}">Edit</button>
          <button type="button" class="btn btn-ghost btn-xs" data-del-saved="${idx}">Remove</button>
        </div>
      </div>
    `).join("");
  }

  function exerciseFromPlan(name, sets, reps) {
    const found = (window.EXERCISE_LIBRARY || []).find((item) => item.name === name);
    return {
      name,
      category: found ? found.category : "Primary",
      target: sets + " × " + reps,
      muscles: found ? found.muscles : "",
      cues: found ? found.cues : ""
    };
  }

  function renderReadyPlans() {
    const plans = window.READY_PLANS || [];
    $("setupPlanList").innerHTML = plans.map((plan) => {
      const count = plan.days.reduce((sum, day) => sum + day[1].length, 0);
      return `<button type="button" class="plan-card" data-plan-id="${escapeHtml(plan.id)}"><div class="plan-card-top"><h3>${escapeHtml(plan.name)}</h3><span class="plan-time">${escapeHtml(plan.minutes)}</span></div><p>${escapeHtml(plan.blurb)} ${count} exercises.</p></button>`;
    }).join("");
  }

  function showReadyPlans() {
    renderReadyPlans();
    $("setupWelcome").classList.add("hidden");
    $("setupBuilder").classList.add("hidden");
    $("setupPlans").classList.remove("hidden");
    $("setupDoneBar").classList.add("hidden");
    $("setupScreen").scrollTo({ top: 0, behavior: "smooth" });
  }

  function applyReadyPlan(id) {
    const plan = (window.READY_PLANS || []).find((item) => item.id === id);
    if (!plan) return;
    SETUP.savedDays = plan.days.map(([dayName, list]) => ({
      name: dayName,
      exercises: list.map(([name, sets, reps]) => exerciseFromPlan(name, sets, reps))
    }));
    $("setupPlans").classList.add("hidden");
    $("setupWelcome").classList.add("hidden");
    $("setupBuilder").classList.remove("hidden");
    resetSetupDayForm();
    renderSetupSavedDays();
    setSetupFeedback(plan.name + " is loaded. Change anything, or tap Done — start logging.", "success");
    showToast(plan.name + " added", "success");
    $("setupScreen").scrollTo({ top: 0, behavior: "smooth" });
  }

  function setupSaveDay() {
    const nameInput = $("setupDayName");
    const dayName = nameInput.value.trim();
    if (!dayName) {
      nameInput.classList.add("input-error");
      setSetupFeedback("Name this day first. You can tap Push Day, Pull Day, or type your own.", "error");
      showToast("Add a day name first", "error");
      nameInput.focus();
      return;
    }
    nameInput.classList.remove("input-error");
    if (SETUP.currentExercises.length === 0) {
      setSetupFeedback('Add at least one exercise to "' + dayName + '" before saving.', "error");
      showToast("Add at least 1 exercise", "error");
      $("setupCustomExInput").focus();
      return;
    }
    const duplicateIdx = SETUP.savedDays.findIndex((d, idx) => d.name.toLowerCase() === dayName.toLowerCase() && idx !== SETUP.editingIndex);
    if (duplicateIdx !== -1) {
      setSetupFeedback('You already saved a day named "' + dayName + '". Edit that one, or use a different name.', "error");
      showToast("Day name already exists", "error");
      nameInput.focus();
      return;
    }
    const savedObj = {
      name: dayName,
      exercises: SETUP.currentExercises.map((ex) => ({
        name: ex.name,
        category: ex.category || "Primary",
        target: ex.target || "3 × 8-12",
        muscles: ex.muscles || "",
        cues: ex.cues || ""
      }))
    };
    const wasEditing = SETUP.editingIndex >= 0;
    if (wasEditing) SETUP.savedDays[SETUP.editingIndex] = savedObj;
    else SETUP.savedDays.push(savedObj);
    resetSetupDayForm();
    renderSetupSavedDays();
    const msg = wasEditing
      ? 'Updated "' + dayName + '". Add another day, or tap Done — start logging.'
      : 'Saved "' + dayName + '". It is in Saved Days above. Add another day, or tap Done — start logging.';
    setSetupFeedback(msg, "success");
    showToast("Saved " + dayName, "success");
    $("setupScreen").scrollTo({ top: 0, behavior: "smooth" });
  }

  async function setupFinish() {
    if (SETUP.savedDays.length === 0) {
      setSetupFeedback("Save at least one workout day before starting.", "error");
      showToast("Save at least one day first", "error");
      return;
    }
    const newProgram = {};
    SETUP.savedDays.forEach((day) => {
      newProgram[day.name] = day.exercises.map((ex) => ({
        name: ex.name,
        category: ex.category || "Primary",
        target: ex.target || "3 × 8-12",
        muscles: ex.muscles || "",
        cues: ex.cues || ""
      }));
    });
    const welcomeName = $("setupDisplayName").value.trim();
    if (welcomeName) state.settings.displayName = welcomeName;
    state.program = newProgram;
    state.activeDay = Object.keys(newProgram)[0] || "";
    rebuildDrafts({ clearExisting: true });
    state.settings.onboardingComplete = true;
    const btn = $("setupFinishBtn");
    const topBtn = $("setupDoneTopBtn");
    btn.disabled = true;
    topBtn.disabled = true;
    btn.textContent = "Saving plan…";
    try {
      const res = await saveToCloud();
      openMainApp();
      showToast(res.ok ? "Plan saved. Ready to log." : "Plan ready. Saved on this phone.", "success");
    } finally {
      btn.disabled = false;
      topBtn.disabled = false;
      btn.textContent = "Done — start logging";
    }
  }

  function openMainApp() {
    showScreen("mainApp");
    applyTheme();
    updateHeader();
    switchTab("log");
  }

  function switchTab(tabName) {
    ["log", "history", "program", "settings"].forEach((t) => {
      const panel = $("tab-" + t);
      if (panel) {
        panel.classList.toggle("active", t === tabName);
        panel.classList.toggle("hidden", t !== tabName);
      }
    });
    document.querySelectorAll(".nav-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.tab === tabName);
    });
    $("timerBar").classList.toggle("hidden", tabName !== "log");
    if (tabName === "log") renderLogTab();
    if (tabName === "history") renderHistoryTab();
    if (tabName === "program") renderProgramTab();
    if (tabName === "settings") renderSettingsTab();
  }

  function updateHeader() {
    const name = (state.settings.displayName || "").trim();
    $("headerTitle").textContent = name ? name + "'s Gym Log" : "Gym Log";
    const day = state.activeDay;
    const exercises = (state.program && state.program[day]) || [];
    const dayDraft = (state.drafts && state.drafts[day]) || {};
    let filled = 0;
    exercises.forEach((ex) => { if (isDraftExerciseFilled(dayDraft[ex.name])) filled++; });
    const trained = trainedDayNamesThisWeek();
    $("headerSubtitle").textContent = day
      ? (trained.has(day) ? "Done this week" : "Not logged this week")
      : "No workout day";
    $("headerFilledBadge").textContent = filled + "/" + exercises.length + " filled";
  }

  function weekRange() {
    const now = new Date();
    const weekday = now.getDay();
    const mondayOffset = weekday === 0 ? -6 : 1 - weekday;
    const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() + mondayOffset);
    const end = new Date(start.getFullYear(), start.getMonth(), start.getDate() + 6);
    const iso = (d) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
    return { start: iso(start), end: iso(end) };
  }

  function trainedDayNamesThisWeek() {
    const range = weekRange();
    const names = new Set();
    state.history.forEach((row) => {
      const date = String(row.date || "");
      if (row.day && date >= range.start && date <= range.end) names.add(row.day);
    });
    return names;
  }

  function renderLogTab() {
    const dayKeys = Object.keys(state.program || {});
    if (dayKeys.length === 0) {
      openSetupScreen({ skipWelcome: false });
      return;
    }
    if (!state.program[state.activeDay]) state.activeDay = dayKeys[0];
    const trained = trainedDayNamesThisWeek();
    const doneCount = dayKeys.filter((d) => trained.has(d)).length;
    const label = $("weekLabel");
    if (label) label.textContent = "This week · " + doneCount + " of " + dayKeys.length + " done";
    $("dayTabs").innerHTML = dayKeys.map((d) => {
      const done = trained.has(d);
      return `<button type="button" class="day-tab ${d === state.activeDay ? "active" : ""} ${done ? "done" : ""}" role="tab" data-select-day="${escapeHtml(d)}"><span>${escapeHtml(d)}</span><span class="day-tab-state">${done ? "Done" : "Not yet"}</span></button>`;
    }).join("");
    renderExerciseCards();
    renderBodyWeight();
    updateHeader();
  }

  function renderExerciseCards() {
    const day = state.activeDay;
    const exercises = state.program[day] || [];
    const unit = state.settings.unit || "kg";
    const bump = unit === "lbs" ? 5 : 2.5;
    if (!state.drafts[day] || Array.isArray(state.drafts[day])) rebuildDrafts({ onlyDay: day, clearExisting: false });
    const listEl = $("exerciseList");
    if (exercises.length === 0) {
      listEl.innerHTML = `<div class="card"><div class="empty-inline">No exercises on ${escapeHtml(day)}. Add some in Program.</div></div>`;
      $("submitWorkoutWrap").classList.add("hidden");
      return;
    }
    $("submitWorkoutWrap").classList.remove("hidden");
    listEl.innerHTML = exercises.map((ex, idx) => {
      const setCount = parseTarget(ex.target).sets;
      const draft = state.drafts[day][ex.name] || { wt: "", sets: Array(setCount).fill(""), effort: "", notes: "" };
      while (draft.sets.length < setCount) draft.sets.push("");
      const last = getLastHistoryForExercise(ex.name);
      const pr = getBestPRForExercise(ex.name);
      const metrics = calcMetrics(draft.wt, draft.sets);
      const isFilled = isDraftExerciseFilled(draft);
      const isPR = last && metrics.wt > 0 && metrics.filledSets > 0 && (metrics.wt > pr.bestWt || (metrics.est1rm > pr.best1RM && pr.best1RM > 0));
      const lastSets = (last && last.sets ? last.sets : []).filter((s) => s !== "" && s !== null && s !== undefined).join(", ");
      const lastText = last ? "Last: " + last.wt + unit + " · " + (lastSets || "—") : "First time logging";
      const setInputsHtml = draft.sets.slice(0, setCount).map((val, sIdx) =>
        `<div class="set-cell"><label>S${sIdx + 1}</label><input type="number" inputmode="numeric" min="0" placeholder="—" value="${escapeHtml(val)}" data-ex-idx="${idx}" data-set-idx="${sIdx}" class="set-rep-input" /></div>`
      ).join("");
      const effortHtml = EFFORT_LEVELS.map((lvl) =>
        `<button type="button" class="effort-chip ${draft.effort === lvl ? "active" : ""}" data-ex-idx="${idx}" data-effort="${lvl}">${lvl}</button>`
      ).join("");
      return `<article class="ex-card ${isFilled ? "filled" : ""}" data-card-idx="${idx}"><div class="ex-head"><div><button type="button" class="ex-name-btn" data-open-progress="${escapeHtml(ex.name)}">${escapeHtml(ex.name)}</button><div class="ex-meta"><span class="target-badge">${escapeHtml(ex.target || "3 × 8-12")}</span>${ex.muscles ? `<span>${escapeHtml(ex.muscles)}</span>` : ""}</div></div><span class="pr-badge ${isPR ? "" : "hidden"}" data-pr-badge="${idx}">PR</span></div>${ex.cues ? `<button type="button" class="cue-toggle" data-toggle-cue="${idx}">Show form cues</button><div class="cue-box hidden" id="cueBox-${idx}">${escapeHtml(ex.cues)}</div>` : ""}<div class="last-time-strip"><span class="muted">${escapeHtml(lastText)}</span><div class="quick-btns">${last ? `<button type="button" class="quick-btn" data-same-last="${idx}">Same</button><button type="button" class="quick-btn" data-bump-wt="${idx}">+${bump}${unit}</button>` : ""}<button type="button" class="quick-btn" data-copy-s1="${idx}">S1 to all</button></div></div><div class="sets-grid"><div class="set-cell"><label>Wt (${unit})</label><input type="number" inputmode="decimal" step="any" min="0" placeholder="0" value="${escapeHtml(draft.wt)}" data-ex-idx="${idx}" class="wt-input" /></div>${setInputsHtml}</div><div class="metrics-row" data-metrics="${idx}"><span>Vol: <strong>${metrics.volume.toLocaleString()} ${unit}</strong></span><span>Est. 1RM: <strong>${metrics.est1rm ? metrics.est1rm + " " + unit : "—"}</strong></span></div><div class="effort-row">${effortHtml}</div><input type="text" class="notes-input" placeholder="Notes (optional)" value="${escapeHtml(draft.notes || "")}" data-ex-idx="${idx}" /></article>`;
    }).join("");
  }

  function updateCardLiveUI(exIdx) {
    const day = state.activeDay;
    const ex = (state.program[day] || [])[exIdx];
    if (!ex) return;
    const draft = state.drafts[day][ex.name];
    const unit = state.settings.unit || "kg";
    const metrics = calcMetrics(draft.wt, draft.sets);
    const last = getLastHistoryForExercise(ex.name);
    const pr = getBestPRForExercise(ex.name);
    const isPR = last && metrics.wt > 0 && metrics.filledSets > 0 && (metrics.wt > pr.bestWt || (metrics.est1rm > pr.best1RM && pr.best1RM > 0));
    const card = document.querySelector('.ex-card[data-card-idx="' + exIdx + '"]');
    if (!card) return;
    card.classList.toggle("filled", isDraftExerciseFilled(draft));
    const metricsEl = card.querySelector('[data-metrics="' + exIdx + '"]');
    if (metricsEl) {
      metricsEl.innerHTML = `<span>Vol: <strong>${metrics.volume.toLocaleString()} ${unit}</strong></span><span>Est. 1RM: <strong>${metrics.est1rm ? metrics.est1rm + " " + unit : "—"}</strong></span>`;
    }
    const prEl = card.querySelector('[data-pr-badge="' + exIdx + '"]');
    if (prEl) prEl.classList.toggle("hidden", !isPR);
    updateHeader();
  }

  function applySameAsLastToExercise(exIdx, bumpWeight) {
    const day = state.activeDay;
    const ex = (state.program[day] || [])[exIdx];
    if (!ex) return false;
    const last = getLastHistoryForExercise(ex.name);
    if (!last) return false;
    const unit = state.settings.unit || "kg";
    const bump = unit === "lbs" ? 5 : 2.5;
    const setCount = parseTarget(ex.target).sets;
    const prevSets = Array.isArray(last.sets) ? last.sets.slice(0, setCount) : [];
    while (prevSets.length < setCount) prevSets.push("");
    const baseWt = parseFloat(last.wt);
    const nextWt = !isNaN(baseWt) ? (bumpWeight ? Math.round((baseWt + bump) * 10) / 10 : baseWt) : "";
    state.drafts[day][ex.name] = { ...state.drafts[day][ex.name], wt: String(nextWt), sets: prevSets.map((v) => String(v ?? "")) };
    return true;
  }

  async function submitWorkout() {
    const day = state.activeDay;
    const exercises = state.program[day] || [];
    const dayDraft = state.drafts[day] || {};
    const dateStr = todayISO();
    const monthStr = dateStr.slice(0, 7);
    const newEntries = [];
    exercises.forEach((ex) => {
      const d = dayDraft[ex.name];
      if (!isDraftExerciseFilled(d)) return;
      const metrics = calcMetrics(d.wt, d.sets);
      newEntries.push({
        id: Date.now() + "-" + Math.random().toString(36).slice(2, 7),
        date: dateStr,
        month: monthStr,
        day,
        exercise: ex.name,
        wt: metrics.wt,
        sets: (d.sets || []).map((v) => (String(v ?? "").trim() === "" ? "" : Number(v))),
        effort: d.effort || "",
        notes: (d.notes || "").trim(),
        volume: metrics.volume,
        est1rm: metrics.est1rm
      });
    });
    if (newEntries.length === 0) {
      showToast("Enter weight or reps for at least 1 exercise", "error");
      return;
    }
    state.history = state.history.concat(newEntries);
    rebuildDrafts({ onlyDay: day, clearExisting: true });
    renderLogTab();
    const res = await saveToCloud();
    showToast(res.ok ? "Logged " + newEntries.length + " exercise" + (newEntries.length === 1 ? "" : "s") + "." : "Logged on this phone. Cloud save will retry.", "success");
  }

  function renderHistoryTab() {
    const unit = state.settings.unit || "kg";
    const thisMonth = new Date().toISOString().slice(0, 7);
    const monthEntries = state.history.filter((h) => (h.month || String(h.date || "").slice(0, 7)) === thisMonth).length;
    const totalVol = state.history.reduce((sum, h) => sum + (Number(h.volume) || 0), 0);
    $("statTotalEntries").textContent = state.history.length.toLocaleString();
    $("statThisMonth").textContent = monthEntries.toLocaleString();
    $("statTotalVolume").textContent = totalVol >= 1000 ? (totalVol / 1000).toFixed(1) + "k" : totalVol.toLocaleString();

    const allExNames = new Set();
    Object.values(state.program || {}).forEach((arr) => (arr || []).forEach((e) => allExNames.add(e.name)));
    state.history.forEach((h) => { if (h.exercise) allExNames.add(h.exercise); });
    const select = $("historyLookupSelect");
    const prevSelected = select.value;
    const sortedNames = Array.from(allExNames).sort((a, b) => a.localeCompare(b));
    select.innerHTML = sortedNames.length
      ? sortedNames.map((n) => `<option value="${escapeHtml(n)}">${escapeHtml(n)}</option>`).join("")
      : `<option value="">No exercises yet</option>`;
    if (prevSelected && sortedNames.includes(prevSelected)) select.value = prevSelected;
    renderExerciseLookup(select.value);

    const listEl = $("historyList");
    if (state.history.length === 0) {
      listEl.innerHTML = `<div class="empty-inline">No workouts logged yet.</div>`;
      return;
    }
    const groups = [];
    const groupMap = new Map();
    for (let i = state.history.length - 1; i >= 0; i--) {
      const row = state.history[i];
      const key = (row.date || "Unknown") + "__" + (row.day || "Workout");
      if (!groupMap.has(key)) {
        const g = { date: row.date || "Unknown", day: row.day || "Workout", items: [] };
        groupMap.set(key, g);
        groups.push(g);
      }
      groupMap.get(key).items.push({ row, index: i });
    }
    listEl.innerHTML = groups.map((g) => `
      <div class="history-session">
        <div class="history-session-head"><strong>${escapeHtml(g.day)}</strong><span class="muted small">${escapeHtml(g.date)}</span></div>
        ${g.items.map(({ row, index }) => {
          const setsTxt = (row.sets || []).filter((s) => s !== "" && s !== null && s !== undefined).join(", ");
          return `<div class="history-row"><div><strong>${escapeHtml(row.exercise)}</strong><div class="muted small">${row.wt}${unit} · [${setsTxt || "—"}]${row.effort ? " · " + escapeHtml(row.effort) : ""}${row.notes ? " · " + escapeHtml(row.notes) : ""}</div></div><button type="button" class="btn btn-ghost btn-xs" data-del-history="${index}">✕</button></div>`;
        }).join("")}
      </div>
    `).join("");
  }

  function renderExerciseLookup(exName) {
    const unit = state.settings.unit || "kg";
    const rows = state.history.filter((h) => h.exercise === exName);
    const latest = rows[rows.length - 1];
    const prev = rows[rows.length - 2];
    const pr = getBestPRForExercise(exName);
    let changeTxt = "—";
    if (latest && prev) {
      const diff = Math.round(((Number(latest.wt) || 0) - (Number(prev.wt) || 0)) * 10) / 10;
      changeTxt = (diff > 0 ? "+" : "") + diff + unit;
    }
    $("historyLookupStats").innerHTML = `
      <div class="lookup-cell"><span>Current</span><strong>${latest ? latest.wt + unit : "—"}</strong></div>
      <div class="lookup-cell"><span>Previous</span><strong>${prev ? prev.wt + unit : "—"}</strong></div>
      <div class="lookup-cell"><span>Change</span><strong>${changeTxt}</strong></div>
      <div class="lookup-cell"><span>All-Time PR</span><strong>${pr.bestWt ? pr.bestWt + unit : "—"}</strong></div>
      <div class="lookup-cell" style="grid-column: span 2;"><span>Best Est. 1RM</span><strong>${pr.best1RM ? pr.best1RM + unit : "—"}</strong></div>
    `;
    const chartHost = $("historyChart");
    if (chartHost) {
      const points = rows.filter((r) => (parseFloat(r.wt) || 0) > 0).map((r) => ({ label: String(r.date || "").slice(5), y: Number(r.wt) || 0 }));
      chartHost.innerHTML = buildChart(points, exName);
    }
  }

  function exportHistoryCsv() {
    if (state.history.length === 0) {
      showToast("No workout history to export", "error");
      return;
    }
    const headers = ["Date", "Exercise", "Wt", "S1", "S2", "S3", "S4", "Type", "Effort", "Notes", "Volume", "Est. 1RM", "Month"];
    const esc = (v) => '"' + String(v ?? "").replace(/"/g, '""') + '"';
    const lines = [headers.join(",")];
    state.history.forEach((h) => {
      const sets = h.sets || [];
      lines.push([h.date, h.exercise, h.wt, sets[0], sets[1], sets[2], sets[3], h.day, h.effort, h.notes, h.volume, h.est1rm, h.month].map(esc).join(","));
    });
    downloadFile("gym_workout_log_" + new Date().toISOString().slice(0, 10) + ".csv", lines.join("\n"), "text/csv");
    showToast("CSV exported", "success");
  }

  function renderProgramTab() {
    const dayKeys = Object.keys(state.program || {});
    if (!activeProgramDay || !state.program[activeProgramDay]) activeProgramDay = dayKeys[0] || "";
    $("progDayTabs").innerHTML = dayKeys.map((d) =>
      `<button type="button" class="chip ${d === activeProgramDay ? "active" : ""}" data-prog-day="${escapeHtml(d)}">${escapeHtml(d)}</button>`
    ).join("");
    const editor = $("progDayEditor");
    if (!activeProgramDay) {
      editor.innerHTML = `<div class="empty-inline">No days yet. Add a day above or open Plan Builder.</div>`;
      return;
    }
    const exercises = state.program[activeProgramDay] || [];
    const lib = Array.isArray(window.EXERCISE_LIBRARY) ? window.EXERCISE_LIBRARY : [];
    const q = progLibraryQuery.trim().toLowerCase();
    const matches = q
      ? lib.filter((e) => e.name.toLowerCase().includes(q) || (e.muscles || "").toLowerCase().includes(q)).slice(0, 8)
      : lib.slice(0, 6);
    editor.innerHTML = `
      <div class="card-row-between" style="margin-bottom:10px; padding-top:8px; border-top:1px solid var(--border);">
        <strong>${escapeHtml(activeProgramDay)} (${exercises.length})</strong>
        <button type="button" class="btn btn-danger-outline btn-xs" id="progDeleteDayBtn">Delete Day</button>
      </div>
      <div class="setup-selected-list" style="margin-bottom:14px;">
        ${exercises.length === 0 ? `<div class="empty-inline">No exercises in this day yet.</div>` : exercises.map((ex, idx) => {
          const p = parseTarget(ex.target);
          return `<div class="setup-ex-item"><div class="setup-ex-top"><div class="setup-ex-title">${idx + 1}. ${escapeHtml(ex.name)}</div><div class="setup-ex-controls"><button type="button" class="icon-btn" data-prog-up="${idx}" ${idx === 0 ? "disabled" : ""}>↑</button><button type="button" class="icon-btn" data-prog-down="${idx}" ${idx === exercises.length - 1 ? "disabled" : ""}>↓</button><button type="button" class="icon-btn danger" data-prog-del="${idx}">✕</button></div></div><div class="setup-ex-inputs"><div class="mini-field"><label>Sets</label><input type="number" min="1" max="8" value="${p.sets}" data-prog-sets="${idx}" /></div><div class="mini-field"><label>Target Reps</label><input type="text" value="${escapeHtml(p.reps)}" data-prog-reps="${idx}" /></div></div></div>`;
        }).join("")}
      </div>
      <div class="field">
        <label>Add an exercise</label>
        <div class="input-row" style="margin-bottom:8px;">
          <input id="progCustomExInput" type="text" placeholder="Type a name or filter the list" value="${escapeHtml(progLibraryQuery)}" />
          <button type="button" id="progAddCustomExBtn" class="btn btn-primary btn-sm">+ Add</button>
        </div>
        <div class="ex-library-list" style="max-height:180px;">
          ${matches.map((ex) => `<div class="ex-lib-row"><div><div class="ex-lib-name">${escapeHtml(ex.name)}</div><div class="ex-lib-muscles">${escapeHtml(ex.muscles || "")}</div></div><button type="button" class="btn btn-secondary btn-xs" data-prog-add-lib="${escapeHtml(ex.name)}">+ Add</button></div>`).join("")}
        </div>
      </div>`;
  }

  function commitProgramChange() {
    const dayKeys = Object.keys(state.program || {});
    if (!state.program[state.activeDay]) state.activeDay = dayKeys[0] || "";
    rebuildDrafts({ clearExisting: false });
    updateHeader();
    saveToCloud();
  }

  function renderSettingsTab() {
    $("settingsUserEmail").textContent = currentUser ? "Signed in as " + currentUser.email : "Not signed in";
    $("settingsDisplayName").value = state.settings.displayName || "";
    updateSegmented($("settingsUnitToggle"), "unit", state.settings.unit || "kg");
    updateSegmented($("settingsModeToggle"), "mode", state.settings.mode || "dark");
    $("accentSwatches").innerHTML = ACCENTS.map((a) =>
      `<button type="button" class="swatch-btn ${state.settings.accent === a.id ? "active" : ""}" data-accent-pick="${a.id}"><span class="swatch-dot" style="background:${a.color};"></span><span>${a.label}</span></button>`
    ).join("");
  }

  function updateSegmented(container, dataAttr, activeVal) {
    if (!container) return;
    container.querySelectorAll(".seg-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset[dataAttr] === activeVal);
    });
  }

  function downloadFile(filename, content, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function formatSec(totalSec) {
    const m = Math.floor(totalSec / 60);
    const s = totalSec % 60;
    return String(m).padStart(2, "0") + ":" + String(s).padStart(2, "0");
  }

  function playTimerBeep() {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = 880;
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.35);
    } catch (e) {}
    if (navigator.vibrate) navigator.vibrate([180, 80, 180]);
  }

  function startTimer(seconds) {
    clearInterval(TIMER.intervalId);
    TIMER.remaining = seconds;
    TIMER.paused = false;
    $("timerIdle").classList.add("hidden");
    $("timerActive").classList.remove("hidden");
    $("timerPauseBtn").textContent = "Pause";
    $("timerDisplay").textContent = formatSec(TIMER.remaining);
    TIMER.intervalId = setInterval(() => {
      if (TIMER.paused) return;
      TIMER.remaining--;
      $("timerDisplay").textContent = formatSec(Math.max(0, TIMER.remaining));
      if (TIMER.remaining <= 0) {
        stopTimer();
        playTimerBeep();
        showToast("Rest finished. Next set.", "success");
      }
    }, 1000);
  }

  function stopTimer() {
    clearInterval(TIMER.intervalId);
    TIMER.intervalId = null;
    TIMER.remaining = 0;
    TIMER.paused = false;
    $("timerActive").classList.add("hidden");
    $("timerIdle").classList.remove("hidden");
  }

  function buildChart(points) {
    const usable = (points || []).filter((p) => !isNaN(p.y));
    if (usable.length < 2) return `<p class="muted small chart-empty">Log this at least twice to see the line.</p>`;
    const w = 320;
    const h = 150;
    const padL = 36;
    const padR = 10;
    const padT = 14;
    const padB = 24;
    const min = Math.min(...usable.map((p) => p.y));
    const max = Math.max(...usable.map((p) => p.y));
    const span = (max - min) || 1;
    const coords = usable.map((p, i) => {
      const x = padL + (usable.length === 1 ? 0 : i / (usable.length - 1)) * (w - padL - padR);
      const y = padT + (1 - (p.y - min) / span) * (h - padT - padB);
      return { x, y, label: p.label, value: p.y };
    });
    const d = coords.map((c, i) => (i ? "L" : "M") + c.x.toFixed(1) + " " + c.y.toFixed(1)).join(" ");
    const dots = coords.map((c) => `<circle cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="3.5" fill="var(--accent)"><title>${escapeHtml(c.label)}: ${c.value}</title></circle>`).join("");
    const first = coords[0];
    const last = coords[coords.length - 1];
    return `<svg class="chart" viewBox="0 0 ${w} ${h}" role="img" aria-label="Weight over time"><line x1="${padL}" y1="${padT}" x2="${padL}" y2="${h - padB}" stroke="var(--border)" /><line x1="${padL}" y1="${h - padB}" x2="${w - padR}" y2="${h - padB}" stroke="var(--border)" /><path d="${d}" fill="none" stroke="var(--accent)" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" />${dots}<text x="${first.x}" y="${h - 6}" fill="var(--text-muted)" font-size="10">${escapeHtml(first.label)}</text><text x="${last.x}" y="${h - 6}" text-anchor="end" fill="var(--text-muted)" font-size="10">${escapeHtml(last.label)}</text><text x="2" y="${padT + 8}" fill="var(--text-muted)" font-size="10">${max}</text><text x="2" y="${h - padB}" fill="var(--text-muted)" font-size="10">${min}</text></svg>`;
  }

  function todayISO() {
    const d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }

  function weighIns() {
    return Array.isArray(state.settings.weighIns) ? state.settings.weighIns : [];
  }

  function renderBodyWeight() {
    const input = $("bodyWeightInput");
    const hint = $("bodyWeightHint");
    const chart = $("bodyWeightChart");
    if (!input || !hint || !chart) return;
    const unit = state.settings.unit || "kg";
    const rows = weighIns().slice().sort((a, b) => String(a.date).localeCompare(String(b.date)));
    const today = rows.find((r) => r.date === todayISO());
    if (document.activeElement !== input) input.value = today ? String(today.weight) : "";
    const last = rows[rows.length - 1];
    hint.textContent = last ? "Last saved: " + last.weight + " " + unit + " on " + last.date : "Optional. This is your body weight, not the bar.";
    chart.innerHTML = buildChart(rows.map((r) => ({ label: String(r.date).slice(5), y: Number(r.weight) })));
  }

  function saveBodyWeight() {
    const raw = $("bodyWeightInput").value.trim();
    const weight = parseFloat(raw);
    if (!raw || isNaN(weight) || weight <= 0) {
      showToast("Enter your body weight first", "error");
      return;
    }
    const date = todayISO();
    const rows = weighIns().filter((r) => r.date !== date);
    rows.push({ date, weight: Math.round(weight * 10) / 10 });
    rows.sort((a, b) => a.date.localeCompare(b.date));
    state.settings.weighIns = rows;
    renderBodyWeight();
    scheduleCloudSave(300);
    showToast("Body weight saved", "success");
  }

  function openProgress(name) {
    const unit = state.settings.unit || "kg";
    const rows = state.history.filter((h) => h.exercise === name && (parseFloat(h.wt) || 0) > 0);
    $("progressTitle").textContent = name;
    $("progressChart").innerHTML = buildChart(rows.map((r) => ({ label: String(r.date || "").slice(5), y: Number(r.wt) || 0 })));
    const pr = getBestPRForExercise(name);
    const latest = rows[rows.length - 1];
    const first = rows[0];
    let change = "—";
    if (latest && first && rows.length > 1) {
      const diff = Math.round((Number(latest.wt) - Number(first.wt)) * 10) / 10;
      change = (diff > 0 ? "+" : "") + diff + " " + unit;
    }
    $("progressStats").innerHTML = `
      <div class="lookup-cell"><span>Sessions</span><strong>${rows.length}</strong></div>
      <div class="lookup-cell"><span>Latest</span><strong>${latest ? latest.wt + " " + unit : "—"}</strong></div>
      <div class="lookup-cell"><span>Best weight</span><strong>${pr.bestWt ? pr.bestWt + " " + unit : "—"}</strong></div>
      <div class="lookup-cell"><span>Since first log</span><strong>${change}</strong></div>
    `;
    $("progressSheet").classList.remove("hidden");
  }

  function closeProgress() {
    $("progressSheet").classList.add("hidden");
  }

  function bindEvents() {
    $("saveBodyWeightBtn").addEventListener("click", saveBodyWeight);
    $("bodyWeightInput").addEventListener("keydown", (e) => {
      if (e.key === "Enter") { e.preventDefault(); saveBodyWeight(); }
    });
    $("progressCloseBtn").addEventListener("click", closeProgress);
    $("progressBackdrop").addEventListener("click", closeProgress);
    $("authTabSignIn").addEventListener("click", () => setAuthMode("signin"));
    $("authTabSignUp").addEventListener("click", () => setAuthMode("signup"));
    $("authBackToSignInBtn").addEventListener("click", () => setAuthMode("signin"));
    $("authForm").addEventListener("submit", handleAuthSubmit);

    $("setupSignOutBtn").addEventListener("click", handleSignOut);
    $("setupUnitToggle").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-unit]");
      if (!btn) return;
      state.settings.unit = btn.dataset.unit;
      updateSegmented($("setupUnitToggle"), "unit", state.settings.unit);
    });
    $("setupStartCustomBtn").addEventListener("click", () => {
      const nameVal = $("setupDisplayName").value.trim();
      if (nameVal) state.settings.displayName = nameVal;
      $("setupWelcome").classList.add("hidden");
      $("setupPlans").classList.add("hidden");
      $("setupBuilder").classList.remove("hidden");
      renderSetupSavedDays();
      $("setupScreen").scrollTo({ top: 0, behavior: "smooth" });
      $("setupDayName").focus();
    });
    $("setupBrowsePlansBtn").addEventListener("click", showReadyPlans);
    $("setupBrowsePlansInlineBtn").addEventListener("click", showReadyPlans);
    $("setupPlansBackBtn").addEventListener("click", () => {
      $("setupPlans").classList.add("hidden");
      $("setupWelcome").classList.remove("hidden");
    });
    $("setupPlanList").addEventListener("click", (e) => {
      const card = e.target.closest("[data-plan-id]");
      if (card) applyReadyPlan(card.dataset.planId);
    });
    $("setupBackToWelcomeBtn").addEventListener("click", () => {
      $("setupBuilder").classList.add("hidden");
      $("setupPlans").classList.add("hidden");
      $("setupWelcome").classList.remove("hidden");
      $("setupDoneBar").classList.add("hidden");
    });
    $("setupDaySuggestions").addEventListener("click", (e) => {
      const chip = e.target.closest("[data-day-name]");
      if (!chip) return;
      $("setupDayName").value = chip.dataset.dayName;
      $("setupDayName").classList.remove("input-error");
      setSetupFeedback("", "");
    });
    $("setupDayName").addEventListener("input", () => $("setupDayName").classList.remove("input-error"));

    const addCustomFromInput = () => {
      const val = $("setupCustomExInput").value.trim();
      if (!val) {
        setSetupFeedback("Type an exercise name to add it.", "error");
        $("setupCustomExInput").focus();
        return;
      }
      addExerciseToSetupDay({ name: val, defaultSets: 3, defaultReps: "8-12", category: "Primary" });
      $("setupCustomExInput").value = "";
      showToast("Added " + val);
    };
    $("setupAddCustomExBtn").addEventListener("click", addCustomFromInput);
    $("setupCustomExInput").addEventListener("keydown", (e) => {
      if (e.key === "Enter") { e.preventDefault(); addCustomFromInput(); }
    });
    $("setupExSearch").addEventListener("input", (e) => {
      SETUP.searchQuery = e.target.value;
      renderSetupLibrary();
    });
    $("setupExCategories").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-group]");
      if (!btn) return;
      SETUP.selectedGroup = btn.dataset.group;
      renderSetupCategories();
      renderSetupLibrary();
    });
    $("setupExLibrary").addEventListener("click", (e) => {
      const libBtn = e.target.closest("[data-add-lib]");
      if (libBtn) {
        const ex = (window.EXERCISE_LIBRARY || []).find((x) => x.name === libBtn.dataset.addLib);
        if (ex) { addExerciseToSetupDay(ex); showToast("Added " + ex.name); }
        return;
      }
      const customBtn = e.target.closest("[data-add-custom]");
      if (customBtn) {
        addExerciseToSetupDay({ name: customBtn.dataset.addCustom, defaultSets: 3, defaultReps: "8-12", category: "Primary" });
        $("setupExSearch").value = "";
        SETUP.searchQuery = "";
        renderSetupLibrary();
      }
    });
    $("setupSelectedList").addEventListener("click", (e) => {
      const up = e.target.closest("[data-move-up]");
      if (up) {
        const i = Number(up.dataset.moveUp);
        if (i > 0) {
          const tmp = SETUP.currentExercises[i - 1];
          SETUP.currentExercises[i - 1] = SETUP.currentExercises[i];
          SETUP.currentExercises[i] = tmp;
          renderSetupSelected();
        }
        return;
      }
      const down = e.target.closest("[data-move-down]");
      if (down) {
        const i = Number(down.dataset.moveDown);
        if (i < SETUP.currentExercises.length - 1) {
          const tmp = SETUP.currentExercises[i + 1];
          SETUP.currentExercises[i + 1] = SETUP.currentExercises[i];
          SETUP.currentExercises[i] = tmp;
          renderSetupSelected();
        }
        return;
      }
      const rem = e.target.closest("[data-remove-ex]");
      if (rem) {
        SETUP.currentExercises.splice(Number(rem.dataset.removeEx), 1);
        renderSetupSelected();
        renderSetupLibrary();
      }
    });
    $("setupSelectedList").addEventListener("input", (e) => {
      const setsEl = e.target.closest("[data-ex-sets]");
      if (setsEl) {
        const ex = SETUP.currentExercises[Number(setsEl.dataset.exSets)];
        if (ex) ex.target = formatTarget(setsEl.value, parseTarget(ex.target).reps);
        return;
      }
      const repsEl = e.target.closest("[data-ex-reps]");
      if (repsEl) {
        const ex = SETUP.currentExercises[Number(repsEl.dataset.exReps)];
        if (ex) ex.target = formatTarget(parseTarget(ex.target).sets, repsEl.value);
      }
    });
    $("setupSavedList").addEventListener("click", (e) => {
      const editBtn = e.target.closest("[data-edit-saved]");
      if (editBtn) {
        const idx = Number(editBtn.dataset.editSaved);
        const day = SETUP.savedDays[idx];
        if (!day) return;
        SETUP.editingIndex = idx;
        SETUP.currentExercises = day.exercises.map((ex) => ({ ...ex }));
        $("setupDayName").value = day.name;
        $("setupSaveDayBtn").textContent = "Update saved day";
        $("setupCancelEditBtn").classList.remove("hidden");
        setSetupFeedback('Editing "' + day.name + '". Tap Update saved day when you are finished.', "info");
        renderSetupSelected();
        renderSetupLibrary();
        renderSetupSavedDays();
        return;
      }
      const delBtn = e.target.closest("[data-del-saved]");
      if (delBtn) {
        const idx = Number(delBtn.dataset.delSaved);
        const removed = SETUP.savedDays.splice(idx, 1)[0];
        if (SETUP.editingIndex === idx) resetSetupDayForm();
        else if (SETUP.editingIndex > idx) SETUP.editingIndex--;
        renderSetupSavedDays();
        if (removed) setSetupFeedback('Removed "' + removed.name + '".', "info");
      }
    });
    $("setupSaveDayBtn").addEventListener("click", setupSaveDay);
    $("setupCancelEditBtn").addEventListener("click", () => {
      resetSetupDayForm();
      renderSetupSavedDays();
      setSetupFeedback("", "");
    });
    $("setupFinishBtn").addEventListener("click", setupFinish);
    $("setupDoneTopBtn").addEventListener("click", setupFinish);

    $("syncBadge").addEventListener("click", async () => {
      const res = await saveToCloud();
      showToast(res.ok ? "Synced" : "Sync failed. Saved on this phone.", res.ok ? "success" : "error");
    });
    document.querySelectorAll(".nav-btn").forEach((btn) => {
      btn.addEventListener("click", () => switchTab(btn.dataset.tab));
    });
    $("dayTabs").addEventListener("click", (e) => {
      const tab = e.target.closest("[data-select-day]");
      if (!tab) return;
      state.activeDay = tab.dataset.selectDay;
      renderLogTab();
      scheduleCloudSave(800);
    });
    $("sameAsLastAllBtn").addEventListener("click", () => {
      const exercises = state.program[state.activeDay] || [];
      let copied = 0;
      exercises.forEach((_, idx) => { if (applySameAsLastToExercise(idx, false)) copied++; });
      if (copied === 0) {
        showToast("No previous history for these exercises yet", "error");
        return;
      }
      renderExerciseCards();
      updateHeader();
      scheduleCloudSave(600);
      showToast("Filled " + copied + " from last time", "success");
    });
    $("clearDraftBtn").addEventListener("click", () => {
      rebuildDrafts({ onlyDay: state.activeDay, clearExisting: true });
      renderExerciseCards();
      updateHeader();
      scheduleCloudSave(600);
      showToast("Draft cleared");
    });
    $("exerciseList").addEventListener("click", (e) => {
      const progressBtn = e.target.closest("[data-open-progress]");
      if (progressBtn) {
        openProgress(progressBtn.dataset.openProgress);
        return;
      }
      const cueBtn = e.target.closest("[data-toggle-cue]");
      if (cueBtn) {
        const box = $("cueBox-" + cueBtn.dataset.toggleCue);
        if (box) {
          const isHidden = box.classList.toggle("hidden");
          cueBtn.textContent = isHidden ? "Show form cues" : "Hide form cues";
        }
        return;
      }
      const sameBtn = e.target.closest("[data-same-last]");
      if (sameBtn) {
        if (applySameAsLastToExercise(Number(sameBtn.dataset.sameLast), false)) {
          renderExerciseCards(); updateHeader(); scheduleCloudSave(600);
        }
        return;
      }
      const bumpBtn = e.target.closest("[data-bump-wt]");
      if (bumpBtn) {
        if (applySameAsLastToExercise(Number(bumpBtn.dataset.bumpWt), true)) {
          renderExerciseCards(); updateHeader(); scheduleCloudSave(600);
        }
        return;
      }
      const copyS1 = e.target.closest("[data-copy-s1]");
      if (copyS1) {
        const idx = Number(copyS1.dataset.copyS1);
        const ex = (state.program[state.activeDay] || [])[idx];
        const d = ex && state.drafts[state.activeDay][ex.name];
        if (d && String(d.sets[0] ?? "").trim() !== "") {
          d.sets = d.sets.map(() => d.sets[0]);
          renderExerciseCards(); updateHeader(); scheduleCloudSave(600);
        } else showToast("Type reps in set 1 first", "error");
        return;
      }
      const effBtn = e.target.closest("[data-effort]");
      if (effBtn) {
        const idx = Number(effBtn.dataset.exIdx);
        const ex = (state.program[state.activeDay] || [])[idx];
        if (!ex) return;
        const d = state.drafts[state.activeDay][ex.name];
        d.effort = d.effort === effBtn.dataset.effort ? "" : effBtn.dataset.effort;
        effBtn.parentElement.querySelectorAll(".effort-chip").forEach((c) => {
          c.classList.toggle("active", c.dataset.effort === d.effort);
        });
        scheduleCloudSave(700);
      }
    });
    $("exerciseList").addEventListener("input", (e) => {
      const target = e.target;
      if (target.dataset.exIdx === undefined) return;
      const idx = Number(target.dataset.exIdx);
      const ex = (state.program[state.activeDay] || [])[idx];
      if (!ex) return;
      const d = state.drafts[state.activeDay][ex.name];
      if (!d) return;
      if (target.classList.contains("wt-input")) d.wt = target.value;
      else if (target.classList.contains("set-rep-input")) d.sets[Number(target.dataset.setIdx)] = target.value;
      else if (target.classList.contains("notes-input")) d.notes = target.value;
      updateCardLiveUI(idx);
      scheduleCloudSave(900);
    });
    $("submitWorkoutBtn").addEventListener("click", submitWorkout);

    $("historyLookupSelect").addEventListener("change", (e) => renderExerciseLookup(e.target.value));
    $("exportCsvBtn").addEventListener("click", exportHistoryCsv);
    $("historyList").addEventListener("click", async (e) => {
      const del = e.target.closest("[data-del-history]");
      if (!del) return;
      const idx = Number(del.dataset.delHistory);
      if (isNaN(idx) || !state.history[idx]) return;
      state.history.splice(idx, 1);
      renderHistoryTab();
      await saveToCloud();
      showToast("Entry deleted");
    });

    $("progOpenWizardBtn").addEventListener("click", () => openSetupScreen({ skipWelcome: true, preloadCurrentProgram: true }));
    $("progDayTabs").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-prog-day]");
      if (!btn) return;
      activeProgramDay = btn.dataset.progDay;
      progLibraryQuery = "";
      renderProgramTab();
    });
    $("progAddDayBtn").addEventListener("click", () => {
      const name = $("progNewDayName").value.trim();
      if (!name) { showToast("Enter a name for the new day", "error"); return; }
      if (state.program[name]) { showToast("A day with that name already exists", "error"); return; }
      state.program[name] = [];
      activeProgramDay = name;
      $("progNewDayName").value = "";
      commitProgramChange();
      renderProgramTab();
      showToast("Added " + name, "success");
    });
    $("progDayEditor").addEventListener("click", (e) => {
      if (e.target.id === "progDeleteDayBtn") {
        if (Object.keys(state.program).length <= 1) { showToast("Keep at least 1 workout day", "error"); return; }
        const removed = activeProgramDay;
        delete state.program[removed];
        activeProgramDay = Object.keys(state.program)[0] || "";
        commitProgramChange();
        renderProgramTab();
        showToast("Deleted " + removed);
        return;
      }
      const arr = state.program[activeProgramDay];
      if (!arr) return;
      const up = e.target.closest("[data-prog-up]");
      if (up) {
        const i = Number(up.dataset.progUp);
        if (i > 0) { const t = arr[i - 1]; arr[i - 1] = arr[i]; arr[i] = t; commitProgramChange(); renderProgramTab(); }
        return;
      }
      const down = e.target.closest("[data-prog-down]");
      if (down) {
        const i = Number(down.dataset.progDown);
        if (i < arr.length - 1) { const t = arr[i + 1]; arr[i + 1] = arr[i]; arr[i] = t; commitProgramChange(); renderProgramTab(); }
        return;
      }
      const del = e.target.closest("[data-prog-del]");
      if (del) { arr.splice(Number(del.dataset.progDel), 1); commitProgramChange(); renderProgramTab(); return; }
      const addLib = e.target.closest("[data-prog-add-lib]");
      if (addLib) {
        const ex = (window.EXERCISE_LIBRARY || []).find((x) => x.name === addLib.dataset.progAddLib);
        if (ex) {
          arr.push({ name: ex.name, category: ex.category || "Primary", target: formatTarget(ex.defaultSets || 3, ex.defaultReps || "8-12"), muscles: ex.muscles || "", cues: ex.cues || "" });
          commitProgramChange();
          renderProgramTab();
          showToast("Added " + ex.name, "success");
        }
        return;
      }
      if (e.target.id === "progAddCustomExBtn") {
        const input = $("progCustomExInput");
        const val = input ? input.value.trim() : "";
        if (!val) { showToast("Type an exercise name first", "error"); return; }
        arr.push({ name: val, category: "Primary", target: "3 × 8-12", muscles: "", cues: "" });
        progLibraryQuery = "";
        commitProgramChange();
        renderProgramTab();
        showToast("Added " + val, "success");
      }
    });
    $("progDayEditor").addEventListener("input", (e) => {
      if (e.target.id === "progCustomExInput") {
        progLibraryQuery = e.target.value;
        const lib = Array.isArray(window.EXERCISE_LIBRARY) ? window.EXERCISE_LIBRARY : [];
        const q = progLibraryQuery.trim().toLowerCase();
        const matches = q
          ? lib.filter((ex) => ex.name.toLowerCase().includes(q) || (ex.muscles || "").toLowerCase().includes(q)).slice(0, 8)
          : lib.slice(0, 6);
        const box = $("progDayEditor").querySelector(".ex-library-list");
        if (box) {
          box.innerHTML = matches.map((ex) => `<div class="ex-lib-row"><div><div class="ex-lib-name">${escapeHtml(ex.name)}</div><div class="ex-lib-muscles">${escapeHtml(ex.muscles || "")}</div></div><button type="button" class="btn btn-secondary btn-xs" data-prog-add-lib="${escapeHtml(ex.name)}">+ Add</button></div>`).join("")
            || `<div class="empty-inline" style="border:none;">Tap + Add to use "${escapeHtml(progLibraryQuery.trim())}" as your own exercise.</div>`;
        }
        return;
      }
      const arr = state.program[activeProgramDay];
      if (!arr) return;
      const setsEl = e.target.closest("[data-prog-sets]");
      if (setsEl) {
        const ex = arr[Number(setsEl.dataset.progSets)];
        if (ex) { ex.target = formatTarget(setsEl.value, parseTarget(ex.target).reps); rebuildDrafts({ onlyDay: activeProgramDay, clearExisting: false }); scheduleCloudSave(700); }
        return;
      }
      const repsEl = e.target.closest("[data-prog-reps]");
      if (repsEl) {
        const ex = arr[Number(repsEl.dataset.progReps)];
        if (ex) { ex.target = formatTarget(parseTarget(ex.target).sets, repsEl.value); scheduleCloudSave(700); }
      }
    });

    $("settingsSyncNowBtn").addEventListener("click", async () => {
      const res = await saveToCloud();
      showToast(res.ok ? "Synced" : "Sync failed", res.ok ? "success" : "error");
    });
    $("settingsSignOutBtn").addEventListener("click", handleSignOut);
    $("settingsDisplayName").addEventListener("input", (e) => {
      state.settings.displayName = e.target.value;
      updateHeader();
      scheduleCloudSave(800);
    });
    $("settingsUnitToggle").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-unit]");
      if (!btn) return;
      state.settings.unit = btn.dataset.unit;
      updateSegmented($("settingsUnitToggle"), "unit", state.settings.unit);
      scheduleCloudSave(400);
      showToast("Switched to " + state.settings.unit);
    });
    $("settingsModeToggle").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-mode]");
      if (!btn) return;
      state.settings.mode = btn.dataset.mode;
      applyTheme();
      updateSegmented($("settingsModeToggle"), "mode", state.settings.mode);
      scheduleCloudSave(400);
    });
    $("accentSwatches").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-accent-pick]");
      if (!btn) return;
      state.settings.accent = btn.dataset.accentPick;
      applyTheme();
      renderSettingsTab();
      scheduleCloudSave(400);
    });
    $("settingsExportJsonBtn").addEventListener("click", () => {
      downloadFile("gymlog_backup_" + new Date().toISOString().slice(0, 10) + ".json", JSON.stringify(state, null, 2), "application/json");
      showToast("Backup downloaded", "success");
    });
    $("settingsImportJsonInput").addEventListener("change", (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = async () => {
        try {
          const parsed = JSON.parse(String(reader.result || "{}"));
          if (parsed.program && typeof parsed.program === "object") state.program = parsed.program;
          if (Array.isArray(parsed.history)) state.history = parsed.history.map(normalizeHistoryRow);
          if (parsed.settings && typeof parsed.settings === "object") state.settings = { ...state.settings, ...parsed.settings };
          const keys = Object.keys(state.program);
          if (keys.length > 0) {
            state.activeDay = parsed.activeDay && state.program[parsed.activeDay] ? parsed.activeDay : keys[0];
            rebuildDrafts({ clearExisting: false });
          }
          applyTheme();
          await saveToCloud();
          renderSettingsTab();
          updateHeader();
          showToast("Backup imported", "success");
        } catch (err) {
          showToast("That file is not a Gym Log backup", "error");
        }
        e.target.value = "";
      };
      reader.readAsText(file);
    });

    $("timerIdle").addEventListener("click", (e) => {
      const chip = e.target.closest("[data-sec]");
      if (chip) startTimer(Number(chip.dataset.sec));
    });
    $("timerAdd15Btn").addEventListener("click", () => {
      TIMER.remaining += 15;
      $("timerDisplay").textContent = formatSec(TIMER.remaining);
    });
    $("timerPauseBtn").addEventListener("click", () => {
      TIMER.paused = !TIMER.paused;
      $("timerPauseBtn").textContent = TIMER.paused ? "Resume" : "Pause";
    });
    $("timerResetBtn").addEventListener("click", stopTimer);
  }

  async function init() {
    bindEvents();
    applyTheme();
    const cfg = window.GYMLOG_CONFIG;
    if (!cfg || !cfg.url || !cfg.anonKey || !window.supabase || typeof window.supabase.createClient !== "function") {
      showScreen("authScreen");
      setAuthBanner("The workout library loaded, but Supabase did not. Refresh the page.", "error");
      return;
    }
    sb = window.supabase.createClient(cfg.url, cfg.anonKey);
    try {
      const { data, error } = await sb.auth.getSession();
      if (error) console.error("getSession error:", error);
      if (data && data.session && data.session.user) await onSignedIn(data.session.user);
      else {
        setAuthMode("signin");
        showScreen("authScreen");
      }
    } catch (err) {
      console.error("Init error:", err);
      setAuthMode("signin");
      showScreen("authScreen");
    }
  }

  document.addEventListener("DOMContentLoaded", init);
})();
