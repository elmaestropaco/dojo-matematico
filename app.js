const STORAGE_THEME = "ninja_math_theme";
const STORAGE_HALL = "ninja_math_hall";
const STORAGE_PREFS = "ninja_math_prefs";
const STORAGE_ANALYTICS_CONSENT = "ninja_math_analytics_consent";
const ANALYTICS_ID = "G-5XSQG511V6";

const OPERATION_LABELS = {
  ...globalThis.NinjaSpatial?.calculationLabels,
  ...globalThis.NinjaCalculationChallenges?.labels,
  addNoCarry: "Sumas sin llevadas",
  addCarry: "Sumas con llevadas",
  subNoBorrow: "Restas sin llevadas",
  subBorrow: "Restas con llevadas",
  mul: "Multiplicaciones",
  div: "Divisiones",
  divTables: "Divisiones tipo tablas",
  divHard: "Divisiones difíciles",
  combined: "Operaciones combinadas (fácil)",
  combinedAdv: "Operaciones combinadas (avanzado)",
  fraction: "Fracciones (operador)",
  fractionAdd: "Sumas de fracciones",
  fractionSub: "Restas de fracciones",
  fractionMul: "Multiplicaciones de fracciones",
  fractionDiv: "Divisiones de fracciones",
  fractionCombined: "Combinadas con fracciones",
  percent: "Porcentajes",
  sqrt: "Raíces cuadradas exactas",
  primeFactors: "Descomposición en factores primos",
  mcm: "Mínimo común múltiplo",
  mcd: "Máximo común divisor",
  convertLength: "Conversión de longitud",
  convertMass: "Conversión de masa",
  convertCapacity: "Conversión de capacidad",
  convertTime: "Conversión de tiempo",
  missing: 'Completar huecos', compare: 'Comparar cantidades', power: 'Calcular una potencia', round: 'Redondeo'
};

const SCORE_MIN = 0;
const SCORE_MAX = 250;
const SKIP_PENALTY = 3;
const DECIMAL_SEPARATOR = ",";
const MAX_INPUT_LENGTH = 32;
const FRACTION_OPERATION_KEYS = ["fractionAdd", "fractionSub", "fractionMul", "fractionDiv", "fractionCombined"];
const EVENT_POOL = [
  "double_points",
  "no_penalty",
  "plus_time",
  "mega_bonus",
  "vertical_only",
  "double_penalty",
  "fail_reset"
];

const state = {
  training:'normal',
  mode: "single",
  activity: "calculo",
  problemMix: "individuales",
  problemFont: "imprenta",
  problemSettings: { suma: { enabled: true, difficulty: "facil", digitMode: "fijas", minDigits: 2, maxDigits: 2, carryMode: "ambas" }, resta: { enabled: true, difficulty: "facil", digitMode: "fijas", minDigits: 2, maxDigits: 2, carryMode: "ambas" }, multiplicacion: { enabled: false, difficulty: "facil", digitMode: "fijas", minDigits: 2, maxDigits: 2 }, division: { enabled: false, difficulty: "facil", digitMode: "fijas", minDigits: 2, maxDigits: 2 } },
  problemIndex: 0,
  problemSeed: 1,
  orientation: "vertical",
  muted: false,
  isRunning: false,
  progressiveEnabled: false, teamsEnabled: false, teamCount: 2, teamNames: ['Equipo Rojo','Equipo Azul','Equipo Verde','Equipo Dorado'], teamAssignments: {},
  timeLeft: 60,
  gameDuration: 60,
  endCondition: 'time', goalCount: 10, reviewErrors: [], finishing: false, roundCompleted: false,
  timerId: null,
  players: [],
  operationsByPlayer: new Map(),
  activeEvent: null,
  eventStartTimeoutId: null,
  eventEndTimeoutId: null,
  eventRouletteTickId: null,
  eventRolling: false,
  operationSettings: {
    ...JSON.parse(JSON.stringify(globalThis.NinjaSpatial?.defaults || {})),
    ...JSON.parse(JSON.stringify(globalThis.NinjaCalculationChallenges?.defaults || {})),
    addNoCarry: { enabled: false, digits: 1 },
    addCarry: { enabled: false, digits: 1 },
    subNoBorrow: { enabled: false, digits: 1 },
    subBorrow: { enabled: false, digits: 1 },
    mul: { enabled: false, multiplicandMax: 1, factorMax: 1, tableMode: 0, tablesMask: 1023 },
    div: { enabled: false, dividendMax: 1, divisorMax: 1 },
    divTables: { enabled: false, tablesMask: 1023 },
    divHard: { enabled: false, divisorMax: 1, maxDecimals: 1 },
    combined: { enabled: false, digits: 1 },
    combinedAdv: { enabled: false, digits: 1 },
    fraction: { enabled: false, numeratorMax: 1, denominatorMax: 1 },
    fractionAdd: { enabled: false, numeratorMax: 1, denominatorMax: 1 },
    fractionSub: { enabled: false, numeratorMax: 1, denominatorMax: 1 },
    fractionMul: { enabled: false, numeratorMax: 1, denominatorMax: 1 },
    fractionDiv: { enabled: false, numeratorMax: 1, denominatorMax: 1 },
    fractionCombined: { enabled: false, numeratorMax: 1, denominatorMax: 1 },
    percent: { enabled: false, digits: 1 },
    sqrt: { enabled: false, digits: 1 },
    primeFactors: { enabled: false, digits: 1 },
    mcm: { enabled: false, digits: 1, count: 2 },
    mcd: { enabled: false, digits: 1, count: 2 },
    convertLength: { enabled: false, digits: 1, from: 0, to: 0 },
    convertMass: { enabled: false, digits: 1, from: 0, to: 0 },
    convertCapacity: { enabled: false, digits: 1, from: 0, to: 0 },
    convertTime: { enabled: false, digits: 1, from: 0, to: 0 },
    missing: { enabled: false, digits: 1, operator: 0 }, compare: { enabled: false, digits: 1, variant: 0 },
    power: { enabled: false, digits: 1, exponentDigits: 1 }, round: { enabled: false, digits: 1, place: 1 }
  },
  displayMode: "horizontal",
  multiplicationSymbol: 'x', divisionSymbol: '/',
  streaksEnabled: true,
  decimalsEnabled: false,
  decimalPlaces: 1,
  allowNegative: false,
  penalizeWrong: false,
  online: null
};

const refs = {
  body: document.body,
  practiceBox: document.getElementById("practiceBox"),
  problemsBox: document.getElementById("problemsBox"),
  problemsSummary: document.getElementById("problemsSummary"),
  problemMixSelect: document.getElementById("problemMixSelect"),
  problemFontSelect: document.getElementById("problemFontSelect"),
  problemFontBtn: document.getElementById("problemFontBtn"),
  dojoScreen: document.getElementById("dojoScreen"),
  arenaScreen: document.getElementById("arenaScreen"),
  playersWrap: document.getElementById("playersWrap"),
  resultsOverlay: document.getElementById("resultsOverlay"),
  resultsTitle: document.getElementById("resultsTitle"),
  resultsSubtitle: document.getElementById("resultsSubtitle"),
  resultsScores: document.getElementById("resultsScores"),
  matchBadge: document.getElementById("matchBadge"),
  floatingRoomCode: document.getElementById("floatingRoomCode"),
  floatingRoomCodeText: document.getElementById("floatingRoomCodeText"),
  orientationBox: document.getElementById("orientationBox"),
  onlineBox: document.getElementById("onlineBox"),
  onlineNameMount: document.getElementById("onlineNameMount"),
  onlineCreatePanel: document.getElementById("onlineCreatePanel"),
  onlineCreateMount: document.getElementById("onlineCreateMount"),
  onlineHostLobby: document.getElementById("onlineHostLobby"),
  onlineRoomCode: document.getElementById("onlineRoomCode"),
  onlineLobbyPlayers: document.getElementById("onlineLobbyPlayers"),
  onlineLobbyCount: document.getElementById("onlineLobbyCount"),
  copyOnlineCodeBtn: document.getElementById("copyOnlineCodeBtn"),
  startOnlineHostBtn: document.getElementById("startOnlineHostBtn"),
  teacherBox: document.getElementById("teacherBox"),
  teacherDashboard: document.getElementById("teacherDashboard"),
  teacherConfigPanel: document.getElementById("teacherConfigPanel"),
  teacherConfigToggle: document.getElementById("teacherConfigToggle"),
  teacherConfigClose: document.getElementById("teacherConfigClose"),
  teacherConfigBody: document.getElementById("teacherConfigBody"),
  teacherConfigMount: document.getElementById("teacherConfigMount"),
  teacherRoomCode: document.getElementById("teacherRoomCode"),
  teacherClock: document.getElementById("teacherClock"),
  teacherSummary: document.getElementById("teacherSummary"),
  teacherStartBtn: document.getElementById("teacherStartBtn"),
  teacherRace: document.getElementById("teacherRace"),
  teacherGrid: document.getElementById("teacherGrid"),
  joinOnlineBtn: document.getElementById("joinOnlineBtn"),
  muteToggle: document.getElementById("muteToggle"),
  streakToggle: document.getElementById("streakToggle"),
  decimalsToggle: document.getElementById("decimalsToggle"),
  decimalPlacesWrap: document.getElementById("decimalPlacesWrap"),
  decimalPlacesSelect: document.getElementById("decimalPlacesSelect"),
  negativeToggle: document.getElementById("negativeToggle"),
  penaltyToggle: document.getElementById("penaltyToggle"),
  player1Input: document.getElementById("player1Input"),
  player2Input: document.getElementById("player2Input"),
  timePresetSelect: document.getElementById("timePresetSelect"),
  customTimeWrap: document.getElementById("customTimeWrap"),
  customMinInput: document.getElementById("customMinInput"),
  customSecInput: document.getElementById("customSecInput"),
  nameBox: document.getElementById("nameBox"),
  durationBox: document.getElementById("durationBox"),
  operationsBox: document.getElementById("operationsBox"),
  formatBox: document.getElementById("formatBox"),
  gameOptionsBox: document.getElementById("gameOptionsBox"),
  displayModeSelect: document.getElementById("displayModeSelect"),
  opsSummary: document.getElementById("opsSummary"),
  opsChips: document.getElementById("opsChips"),
  divisionHint: document.getElementById("divisionHint"),
  helpBtn: document.getElementById("helpBtn"),
  helpDialog: document.getElementById("helpDialog"),
  helpCloseBtn: document.getElementById("helpCloseBtn"),
  hallBody: document.getElementById("hallBody"),
  hallModeFilter: document.getElementById("hallModeFilter"),
  hallTimeFilter: document.getElementById("hallTimeFilter"),
  hallSortFilter: document.getElementById("hallSortFilter"),
  duelLead: document.getElementById("duelLead"),
  duelNinja: document.getElementById("duelNinja"),
  duelLeftName: document.getElementById("duelLeftName"),
  duelRightName: document.getElementById("duelRightName"),
  eventRoulette: document.getElementById("eventRoulette"),
  rouletteWheel: document.getElementById("rouletteWheel"),
  rouletteLabel: document.getElementById("rouletteLabel"),
  wheelCenter: document.getElementById("wheelCenter"),
  startOverlay: document.getElementById("startOverlay"),
  countdownNumber: document.getElementById("countdownNumber"),
  consentBanner: document.getElementById("consentBanner"),
  acceptAnalyticsBtn: document.getElementById("acceptAnalyticsBtn"),
  rejectAnalyticsBtn: document.getElementById("rejectAnalyticsBtn")
};

let audioCtx = null;
const onlineCreateItems = [];
const onlineNameItems = [];

init();

function init() {
  populateMeasureControls();
  initWorkshop();
  initTraining();
  initCalculationGroups();
  document.querySelector('.hero-head').appendChild(document.querySelector('.theme-panel'));
  setupOnlineNamePanel();
  setupOnlineCreatePanel();
  applySavedPreferences();
  initPracticeControls();
  state.problemSettings = window.NinjaProblems.normalize(state.problemSettings);
  bindSettingsUI();
  initNotationControls();
  bindKeyboardSupport();
  bindLearningUI();
  applySavedTheme();
  initConsentManager();
  syncSettingsUIFromState();
  applyModeDependentUI();
  updateOpsSummary();
  renderHallOfFame();
  bindSessionTools();
  bindOperationSearch();
  initDynamicsUI();
  initAccessibility();
  initClassroomTools();
  initWorksheetUI();
  if (window.ResizeObserver) new ResizeObserver(fitTeacherGrid).observe(refs.teacherGrid);
  window.addEventListener('resize', fitTeacherGrid);
  window.addEventListener('pagehide', () => {
    const session = state.online;
    if (session?.playerId && window.NinjaOnline?.enabled && ownsClassroomTab(session)) {releaseClassroomTab(session);window.NinjaOnline.leaveRoom(session.code, session.playerId).catch(() => {});}
  });
  window.addEventListener('pageshow', event => {
    const session = state.online;
    if (event.persisted && session?.playerId && window.NinjaOnline?.enabled) {if(claimClassroomTab(session))window.NinjaOnline.setPresence(session.code, session.playerId).catch(() => {});else{detachOnlineSession(false);goHome();}}
  });
}

function populateMeasureControls() {
  document.getElementById('literacyProblemControls').innerHTML = globalThis.NinjaLiteracyProblems.controls();
  document.getElementById('spatialProblemControls').innerHTML = globalThis.NinjaSpatial.problemControls();
  document.getElementById('spatialCalculationControls').innerHTML = globalThis.NinjaSpatial.calculationControls();
  const familySelect = document.querySelector('[data-problem-extra="_family"]');
  Object.entries(globalThis.NinjaLiteracyProblems.labels).forEach(([key,title]) => familySelect.add(new Option(title,key)));
  Object.entries(globalThis.NinjaSpatial.labels).forEach(([key,title]) => familySelect.add(new Option(title,key)));
  Object.entries(globalThis.NinjaAula.families).forEach(([key,title]) => familySelect.add(new Option(title,key)));
  Object.entries(globalThis.NinjaReasoning.families).forEach(([key,title]) => familySelect.add(new Option(title,key)));
  document.getElementById('calculationChallengeControls').innerHTML = globalThis.NinjaCalculationChallenges.controls();
  const api = globalThis.NinjaUnits;
  const emojis = { longitud: '📏', masa: '⚖️', capacidad: '🧪', tiempo: '⏱️' };
  const unitOptions = kind => '<option value="0">Aleatoria</option>' + api.units[kind].map((u, i) => `<option value="${i + 1}">${u.plural} (${u.symbol})</option>`).join('');
  const digitOptions = Array.from({ length: 9 }, (_, i) => `<option value="${i + 1}">${i + 1} cifra${i ? 's' : ''}</option>`).join('');
  document.querySelectorAll('[data-measure-unit]').forEach(e => e.innerHTML = unitOptions(e.dataset.measureUnit));
  document.getElementById('measureCategories').innerHTML = Object.keys(api.units).map(kind => `<details class="problem-category"><summary><span>${emojis[kind]} ${api.labels[kind]}</span></summary><div class="problem-category-body"><label class="measure-enable"><input type="checkbox" data-problem-extra="_measure_${kind}" checked /> Activar ${api.labels[kind].toLowerCase()}</label><div class="measure-fields"><label>De<select data-problem-extra="_measure_${kind}From">${unitOptions(kind)}</select></label><label>A<select data-problem-extra="_measure_${kind}To">${unitOptions(kind)}</select></label></div></div></details>`).join('');
  document.querySelectorAll('[data-measure-digits]').forEach(e => e.innerHTML = digitOptions);
}

function bindSettingsUI() {
  document.querySelectorAll('[data-problem-extra]').forEach(control => control.addEventListener('change', () => {
    state.problemSettings[control.dataset.problemExtra] = control.type === 'checkbox' ? control.checked : control.value;
    if (control.dataset.problemExtra === '_percentageMaxDigits' && Number(control.value) < Number(state.problemSettings._percentageMinDigits)) state.problemSettings._percentageMinDigits = control.value;
    if (control.dataset.problemExtra === '_measureMaxDigits' && Number(control.value) < Number(state.problemSettings._measureMinDigits)) state.problemSettings._measureMinDigits = control.value;
    state.problemSettings = window.NinjaProblems.normalize(state.problemSettings);
    syncProblemControls();
    savePreferences();
  }));
  document.fonts?.addEventListener("loadingdone", () => { refs.playersWrap.querySelectorAll(".operation").forEach(fitOperationElement); fitTeacherGrid(); });
  document.querySelectorAll(".mode-btn[data-mode]").forEach((button) => {
    button.addEventListener("click", () => {
      state.mode = button.dataset.mode;
      setActiveByData(".mode-btn[data-mode]", "mode", state.mode);
      applyModeDependentUI();
      savePreferences();
    });
  });

  document.querySelectorAll(".activity-btn").forEach(button => button.addEventListener("click", () => {
    state.activity = button.dataset.activity;
    syncProblemControls();
    savePreferences();
  }));
  refs.problemMixSelect.addEventListener("change", () => {
    state.problemMix = refs.problemMixSelect.value;
    syncProblemControls();
    savePreferences();
  });
  const setProblemFont = font => {
    state.problemFont = font;
    syncProblemControls();
    savePreferences();
    if (state.isRunning) repaintPlayers();
    document.fonts?.load('400 20px "Escolar Ligada"').then(() => refs.playersWrap.querySelectorAll(".operation").forEach(fitOperationElement));
  };
  refs.problemFontSelect.addEventListener("change", () => setProblemFont(refs.problemFontSelect.value));
  refs.problemFontBtn.addEventListener("click", () => setProblemFont(state.problemFont === "imprenta" ? "ligada" : "imprenta"));
  document.querySelectorAll("[data-problem-key]").forEach(control => {
    if (["minDigits", "maxDigits"].includes(control.dataset.problemKey)) {
      control.innerHTML = Array.from({ length: 9 }, (_, i) => `<option value="${i + 1}">${i + 1} cifra${i ? "s" : ""}</option>`).join("");
    }
    control.addEventListener("change", () => {
      const key = control.dataset.problemKey;
      const base = state.problemSettings[control.dataset.problemKind];
      const cfg = control.dataset.problemOperand ? base.operandDigits[control.dataset.problemOperand] : base;
      cfg[key] = key === "enabled" ? control.checked : ["minDigits", "maxDigits"].includes(key) ? Number(control.value) : control.value;
      delete cfg.digitMode;
      if (key === "minDigits" && cfg.minDigits > cfg.maxDigits) cfg.maxDigits = cfg.minDigits;
      if (key === "maxDigits") {
        if (cfg.maxDigits < cfg.minDigits) cfg.minDigits = cfg.maxDigits;
      }
      state.problemSettings = window.NinjaProblems.normalize(state.problemSettings);
      syncProblemControls();
      savePreferences();
    });
  });

  document.querySelectorAll("[data-problem-carry]").forEach(button => button.addEventListener("click", () => {
    state.problemSettings[button.dataset.problemKind].carryMode = button.dataset.problemCarry;
    syncProblemControls();
    savePreferences();
  }));

  document.querySelectorAll(".orientation-btn").forEach((button) => {
    button.addEventListener("click", () => {
      state.orientation = button.dataset.orientation;
      setActiveByData(".orientation-btn", "orientation", state.orientation);
      savePreferences();
    });
  });

  document.querySelectorAll(".op-toggle").forEach((input) => {
    input.addEventListener("change", () => {
      const key = input.dataset.op;
      setOperationEnabled(key, input.checked);
    });
  });

  document.querySelectorAll(".op-config-select").forEach((select) => {
    select.addEventListener("change", () => {
      const key = select.dataset.settingOp;
      const settingKey = select.dataset.settingKey;
      if (!key || !settingKey || !state.operationSettings[key]) return;
      state.operationSettings[key][settingKey] = Number(select.value);
      if (settingKey === 'tableMode') syncPracticeControls();
      updateOpsSummary();
      savePreferences();
    });
  });

  refs.muteToggle.addEventListener("change", () => {
    state.muted = refs.muteToggle.checked;
    savePreferences();
  });

  refs.streakToggle.addEventListener("change", () => {
    state.streaksEnabled = refs.streakToggle.checked;
    repaintPlayers();
    savePreferences();
  });

  refs.decimalsToggle.addEventListener("change", () => {
    state.decimalsEnabled = refs.decimalsToggle.checked;
    refs.decimalPlacesWrap.classList.toggle("hidden", !state.decimalsEnabled);
    updateOpsSummary();
    savePreferences();
  });

  refs.decimalPlacesSelect.addEventListener("change", () => {
    state.decimalPlaces = clamp(Number(refs.decimalPlacesSelect.value), 1, 3);
    updateOpsSummary();
    savePreferences();
  });

  refs.negativeToggle.addEventListener("change", () => {
    state.allowNegative = refs.negativeToggle.checked;
    updateOpsSummary();
    savePreferences();
  });

  refs.penaltyToggle.addEventListener("change", () => {
    state.penalizeWrong = refs.penaltyToggle.checked;
    updateOpsSummary();
    savePreferences();
  });

  refs.displayModeSelect.addEventListener("change", () => {
    state.displayMode = refs.displayModeSelect.value;
    savePreferences();
  });

  refs.timePresetSelect.addEventListener("change", () => {
    refs.customTimeWrap.classList.toggle("hidden", refs.timePresetSelect.value !== "custom");
    savePreferences();
  });
  refs.customMinInput.addEventListener("change", savePreferences);
  refs.customMinInput.addEventListener("input", savePreferences);
  refs.customSecInput.addEventListener("change", savePreferences);
  refs.customSecInput.addEventListener("input", savePreferences);
  refs.player1Input.addEventListener("change", savePreferences);
  refs.player1Input.addEventListener("input", savePreferences);
  refs.player2Input.addEventListener("change", savePreferences);
  refs.player2Input.addEventListener("input", savePreferences);

  refs.hallModeFilter.addEventListener("change", renderHallOfFame);
  refs.hallTimeFilter.addEventListener("change", renderHallOfFame);
  refs.hallSortFilter.addEventListener("change", renderHallOfFame);

  refs.helpBtn.addEventListener("click", () => refs.helpDialog.showModal());
  refs.helpCloseBtn.addEventListener("click", () => refs.helpDialog.close());

  document.querySelectorAll(".js-theme").forEach((button) => {
    button.addEventListener("click", () => {
      const theme = button.dataset.theme;
      refs.body.dataset.theme = theme === "default" ? "" : theme;
      localStorage.setItem(STORAGE_THEME, theme);
    });
  });

  document.getElementById("startBtn").addEventListener("click", startGame);
  refs.joinOnlineBtn.addEventListener("click", joinOnlineRoom);
  refs.copyOnlineCodeBtn.addEventListener("click", () => copyRoomCode(state.online?.code));
  refs.teacherRoomCode.addEventListener("click", () => copyRoomCode(state.online?.code));
  refs.floatingRoomCode.addEventListener("click", () => copyRoomCode(state.online?.code));
  refs.startOnlineHostBtn.addEventListener("click", startHostedOnlineRoom);
  refs.teacherStartBtn.addEventListener("click", startHostedOnlineRoom);
  refs.onlineLobbyPlayers?.addEventListener("click", handleRemovePlayerClick);
  refs.teacherGrid?.addEventListener("click", handleRemovePlayerClick);
  refs.teacherConfigToggle?.addEventListener("click", () => {
    setTeacherConfigExpanded(!refs.teacherConfigPanel?.classList.contains("expanded"));
  });
  refs.teacherConfigClose?.addEventListener("click", () => setTeacherConfigExpanded(false));
  document.getElementById("backBtn").addEventListener("click", goHome);
  document.getElementById("homeBtn").addEventListener("click", goHome);
  document.getElementById("rematchBtn").addEventListener("click", handleRematch);
  document.getElementById("clearHallBtn").addEventListener("click", clearHallOfFame);
}

function applyModeDependentUI() {
  syncTraining();
  const isDuel = state.mode === "duel";
  const isOnline = state.mode === "online";
  const isTeacher = state.mode === "teacher";
  refs.orientationBox.classList.toggle("hidden", !isDuel);
  refs.player2Input.classList.toggle("hidden", !isDuel);
  refs.onlineBox.classList.toggle("hidden", !isOnline);
  refs.onlineCreatePanel?.classList.toggle("hidden", !isOnline);
  refs.teacherBox.classList.toggle("hidden", !isTeacher);
  updateOnlineNamePanel(isOnline && !refs.body.classList.contains("online-lobby-running"));
  updateTeacherCreatePanel(false);
  updateOnlineCreatePanel(isOnline && !refs.body.classList.contains("online-lobby-running"));
  if (typeof syncDynamicsControls === "function") syncDynamicsControls();
}

function setupOnlineNamePanel() {
  const nodes = [refs.nameBox].filter(Boolean);
  nodes.forEach((node) => {
    const placeholder = document.createComment(`online-name-placeholder-${node.id || node.tagName}`);
    node.parentNode.insertBefore(placeholder, node);
    onlineNameItems.push({ node, placeholder });
  });
}

function setupOnlineCreatePanel() {
  const nodes = [document.getElementById('sessionToolsBox'), refs.durationBox, refs.practiceBox, refs.problemsBox, refs.operationsBox, refs.formatBox, refs.gameOptionsBox, document.getElementById("startBtn")].filter(Boolean);
  nodes.forEach((node) => {
    const placeholder = document.createComment(`online-create-placeholder-${node.id || node.tagName}`);
    node.parentNode.insertBefore(placeholder, node);
    onlineCreateItems.push({ node, placeholder });
  });
}

function updateOnlineNamePanel(shouldMount) {
  if (!refs.onlineNameMount || onlineNameItems.length === 0) return;
  onlineNameItems.forEach(({ node, placeholder }) => {
    if (shouldMount) {
      if (node.parentNode !== refs.onlineNameMount) refs.onlineNameMount.appendChild(node);
      return;
    }

    if (node.parentNode === refs.onlineNameMount) {
      placeholder.parentNode.insertBefore(node, placeholder.nextSibling);
    }
  });
}

function updateOnlineCreatePanel(shouldMount) {
  moveCreateItems(shouldMount ? refs.onlineCreateMount : null, { includeStart: true });
}

function updateTeacherCreatePanel(shouldMount) {
  refs.teacherConfigToggle?.classList.toggle("hidden", !shouldMount);
  if (!shouldMount) setTeacherConfigExpanded(false);
  moveCreateItems(shouldMount ? refs.teacherConfigMount : null, { includeStart: false });
}

function setTeacherConfigExpanded(expanded) {
  if (!refs.teacherConfigPanel || !refs.teacherConfigToggle) return;
  refs.teacherConfigPanel.classList.toggle("hidden", !expanded);
  refs.teacherConfigPanel.classList.toggle("expanded", expanded);
  refs.teacherConfigToggle.textContent = expanded ? "⚙️ Cerrar ajustes" : "⚙️ Ajustes ronda";
  if (expanded) refs.teacherConfigClose?.focus({ preventScroll: true });
}

function moveCreateItems(target, { includeStart } = { includeStart: true }) {
  if (onlineCreateItems.length === 0) return;
  onlineCreateItems.forEach(({ node, placeholder }) => {
    const isStartButton = node.id === "startBtn";
    const destination = (!includeStart && isStartButton) ? null : target;

    if (destination) {
      if (node.parentNode !== destination) destination.appendChild(node);
      node.classList.remove("hidden");
      return;
    }

    if (node.parentNode !== placeholder.parentNode) {
      placeholder.parentNode.insertBefore(node, placeholder.nextSibling);
    }

    node.classList.toggle("hidden", !includeStart && isStartButton && refs.teacherDashboard && !refs.teacherDashboard.classList.contains("hidden"));
  });
  syncProblemControls();
}

function syncProblemControls() {
  const aulaVariant=document.getElementById('aulaVariant');
  if(aulaVariant){const names=globalThis.NinjaAula?.variants[state.problemSettings._family]||globalThis.NinjaReasoning?.variants[state.problemSettings._family]||[];aulaVariant.innerHTML='<option value="-1">Todos, alternando razonamientos</option>'+names.map((name,i)=>`<option value="${i}">${escapeHtml(name)}</option>`).join('');}
  const problems = state.activity === "problemas";
  const family = state.problemSettings._family || 'enteros';
  document.querySelector('#problemsBox .workshop')?.refresh?.();
  document.querySelectorAll('[data-problem-extra]').forEach(control => {
    const value = state.problemSettings[control.dataset.problemExtra];
    if (control.type === 'checkbox') control.checked = Boolean(value);
    else control.value = String(value);
  });
  document.querySelectorAll('[data-problem-families]').forEach(element => element.classList.toggle('hidden', !element.dataset.problemFamilies.split(' ').includes(family)));
  document.getElementById('percentagePlacesWrap').classList.toggle('hidden', !state.problemSettings._percentageDecimals);
  document.getElementById('measurePlacesWrap').classList.toggle('hidden', !state.problemSettings._measureDecimals);
  document.querySelectorAll('.problem-categories .problem-carry, .problem-categories .problem-digit-range, .problem-categories .problem-operand-range').forEach(element => element.classList.toggle('hidden', family !== 'enteros'));
  document.querySelectorAll('.problem-categories .problem-category-body > label').forEach(element => element.classList.toggle('hidden', family !== 'enteros'));
  setActiveByData(".activity-btn", "activity", state.activity);
  refs.problemsBox.classList.toggle("hidden", !problems);
  refs.operationsBox.classList.toggle("hidden", problems);
  refs.formatBox.classList.toggle("hidden", problems);
  refs.problemMixSelect.value = state.problemMix;
  refs.problemFontSelect.value = state.problemFont;
  refs.body.dataset.problemFont = state.problemFont;
  refs.problemFontBtn.classList.toggle("hidden", !problems || state.mode === "teacher");
  refs.problemMixSelect.closest('label').classList.toggle('hidden', Boolean(globalThis.NinjaExpansion?.families[family] || globalThis.NinjaLiteracyProblems?.labels[family] || globalThis.NinjaSpatial?.labels[family] || globalThis.NinjaAula?.families[family] || globalThis.NinjaReasoning?.families[family]));
  refs.problemFontBtn.textContent = state.problemFont === "ligada" ? "Aa · Ligada" : "Aa · Imprenta";
  if(globalThis.Taller?.special(family))refs.problemMixSelect.closest('label').classList.add('hidden');
  for (const control of document.querySelectorAll("[data-problem-key]")) {
    const base = state.problemSettings[control.dataset.problemKind];
    const cfg = control.dataset.problemOperand ? base.operandDigits[control.dataset.problemOperand] : base;
    const key = control.dataset.problemKey;
    if (key === "enabled") control.checked = cfg.enabled;
    else control.value = String(cfg[key]);
    control.disabled = key !== "enabled" && (!base.enabled || (key === "difficulty" && state.problemMix === "combinados"));
  }
  document.querySelectorAll("[data-problem-carry]").forEach(button => {
    const cfg = state.problemSettings[button.dataset.problemKind];
    button.disabled = !cfg.enabled;
    button.setAttribute("aria-pressed", String(cfg.carryMode === button.dataset.problemCarry));
  });
  [refs.decimalsToggle, refs.negativeToggle, refs.streakToggle].forEach(control => control.closest("label").classList.toggle("hidden", problems));
  refs.decimalPlacesWrap.classList.toggle("hidden", problems || !state.decimalsEnabled);
  const pool = window.NinjaProblems?.compatible(state.problemSettings, { mix: state.problemMix }) || [];
  const count = pool.length;
  const combinedCount = pool.filter(template => (template.etiquetas || template.categories).length > 1).length;
  const carryWarning = family === 'enteros' && state.problemSettings.resta.enabled && state.problemSettings.resta.carryMode === "con" && (state.problemSettings.resta.digitMode === "fijas" ? state.problemSettings.resta.minDigits : state.problemSettings.resta.maxDigits) === 1;
  refs.problemsSummary.textContent = (count ? `✅ ${count} ${['porcentajes', 'medidas'].includes(family) ? 'variantes' : 'plantillas'} compatibles · Individuales: ${count - combinedCount} · Combinados: ${combinedCount}.` : family === 'medidas' ? "⚠️ Sin problemas compatibles. Revisa las unidades, cifras y decimales. Para combinar, activa también una operación adicional." : family === 'porcentajes' ? "⚠️ Marca un tipo de porcentaje. Para combinar, activa también una operación adicional." : "⚠️ Sin plantillas compatibles. Revisa los tipos seleccionados, cifras, dificultad o llevadas. Para combinar, marca al menos dos tipos.") + (carryWarning && state.problemMix === "individuales" ? " Las restas con llevadas necesitan al menos 2 cifras." : "");
}

function applySavedTheme() {
  const saved = localStorage.getItem(STORAGE_THEME) || "light";
  refs.body.dataset.theme = saved === "default" ? "" : saved;
}

function initConsentManager() {
  if (!refs.consentBanner || !refs.acceptAnalyticsBtn || !refs.rejectAnalyticsBtn) return;

  const consent = localStorage.getItem(STORAGE_ANALYTICS_CONSENT);
  if (consent === "accepted") {
    loadAnalytics();
    refs.consentBanner.classList.add("hidden");
    return;
  }

  if (consent === "rejected") {
    refs.consentBanner.classList.add("hidden");
    return;
  }

  refs.consentBanner.classList.remove("hidden");
  refs.acceptAnalyticsBtn.addEventListener("click", () => {
    localStorage.setItem(STORAGE_ANALYTICS_CONSENT, "accepted");
    refs.consentBanner.classList.add("hidden");
    loadAnalytics();
  });
  refs.rejectAnalyticsBtn.addEventListener("click", () => {
    localStorage.setItem(STORAGE_ANALYTICS_CONSENT, "rejected");
    refs.consentBanner.classList.add("hidden");
  });
}

function loadAnalytics() {
  if (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1") return;
  if (window.__analyticsLoaded) return;
  window.__analyticsLoaded = true;

  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function gtag() { window.dataLayer.push(arguments); };

  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${ANALYTICS_ID}`;
  script.onload = () => {
    window.gtag("js", new Date());
    window.gtag("config", ANALYTICS_ID);
  };
  document.head.appendChild(script);
}

function syncSettingsUIFromState() {
  syncPracticeControls();
  setActiveByData(".mode-btn[data-mode]", "mode", state.mode);
  setActiveByData(".orientation-btn", "orientation", state.orientation);
  document.querySelectorAll(".op-toggle").forEach((input) => {
    input.checked = state.operationSettings[input.dataset.op].enabled;
  });
  document.querySelectorAll(".op-config-select").forEach((select) => {
    const key = select.dataset.settingOp;
    const settingKey = select.dataset.settingKey;
    if (!key || !settingKey || !state.operationSettings[key]) return;
    const value = state.operationSettings[key][settingKey];
    if (value !== undefined) select.value = String(value);
  });
  refs.decimalsToggle.checked = state.decimalsEnabled;
  refs.negativeToggle.checked = state.allowNegative;
  refs.penaltyToggle.checked = state.penalizeWrong;
  refs.muteToggle.checked = state.muted;
  refs.streakToggle.checked = state.streaksEnabled;
  refs.displayModeSelect.value = state.displayMode;
  document.getElementById('multiplicationSymbolSelect').value=state.multiplicationSymbol;
  document.getElementById('divisionSymbolSelect').value=state.divisionSymbol;
  refs.decimalPlacesSelect.value = String(state.decimalPlaces);
  refs.decimalPlacesWrap.classList.toggle("hidden", !state.decimalsEnabled);
  refs.customTimeWrap.classList.toggle("hidden", refs.timePresetSelect.value !== "custom");
  syncProblemControls();
  if (typeof syncDynamicsControls === "function") syncDynamicsControls();
}

function updateOpsSummary() {
  syncLearningControls();
  if (state.activity === "problemas") { syncProblemControls(); return; }
  const enabled = getEnabledOperationKeys();
  const names = enabled.map((k) => OPERATION_LABELS[k]);
  const text = names.length ? names.join(", ") : "ninguna";
  const decimalTag = state.decimalsEnabled ? ` · 🔢 ${state.decimalPlaces} decimales` : "";
  const negativeTag = state.allowNegative ? " · ➖ negativos" : "";
  const penaltyTag = state.penalizeWrong ? " · ❌ fallo -5" : "";
  refs.opsSummary.textContent = `🧮 Operaciones (${enabled.length} activas): ${text}${decimalTag}${negativeTag}${penaltyTag}`;
  updateDivisionConfigHint();
  const incompatible = Object.keys(globalThis.NinjaUnits.kinds).filter(key => state.operationSettings[key].enabled && !globalThis.NinjaUnits.pairs(globalThis.NinjaUnits.kinds[key], state.operationSettings[key], state.decimalsEnabled ? state.decimalPlaces : 0).length);
  document.getElementById('conversionConfigHint').textContent = incompatible.length ? `⚠️ ${incompatible.map(key => OPERATION_LABELS[key]).join(', ')}: no hay conversiones exactas con esas unidades y cifras. Usa unidades distintas, aumenta las cifras o permite más decimales. Corrige estos ajustes antes de empezar.` : '';
  renderOpsChips(enabled);
  if(typeof updateCalculationGroups==='function')updateCalculationGroups();
}

function setOperationEnabled(key, enabled) {
  if (!state.operationSettings[key]) return;
  state.operationSettings[key].enabled = enabled === true;
  document.querySelectorAll('.op-toggle').forEach(input => {
    if (input.dataset.op === key) input.checked = enabled === true;
  });
  updateOpsSummary();
  savePreferences();
}

function clearActiveOperations() {
  Object.values(state.operationSettings).forEach(config => { config.enabled = false; });
  document.querySelectorAll('.op-toggle').forEach(input => { input.checked = false; });
  updateOpsSummary();
  savePreferences();
  const notice=document.getElementById('operationClearNotice');if(notice)notice.textContent='No hay operaciones activas. Las cifras y el texto de búsqueda se conservan.';
}

function renderOpsChips(enabledKeys) {
  refs.opsChips.innerHTML = "";
  if (enabledKeys.length === 0) {
    refs.opsChips.innerHTML = "<span class='ops-chip'>🚫 Ninguna activa</span>";
    return;
  }

  enabledKeys.forEach((key) => {
    const configLabel = formatOpConfigLabel(key, state.operationSettings[key]);
    const emoji = key.startsWith("sameBase") || key === "signedPowersCombined" ? "⚡" : key.startsWith("signed") ? "🔢" : key.startsWith("add") ? "➕"
      : key.startsWith("sub") ? "➖"
      : key === "mul" ? "✖️"
      : key === "divTables" ? "🔁"
      : key === "divHard" ? "🧪"
      : key === "combined" ? "🧩"
      : key === "combinedAdv" ? "🧠"
      : key.startsWith("fraction") ? "🍰"
      : key === "percent" ? "📊"
      : key === "sqrt" ? "\u221A"
      : key === "primeFactors" ? "🧩"
      : key === "convertMass" ? "⚖️"
      : key === "convertCapacity" ? "🧪"
      : key === "convertTime" ? "⏱️"
      : key === "convertLength" ? "📏"
      : "➗";
    const chip = document.createElement("span");
    chip.className = "ops-chip";
    chip.innerHTML = `${emoji} ${escapeHtml(OPERATION_LABELS[key])} · ${escapeHtml(configLabel)}<button class="chip-remove" type="button" data-chip-remove="${key}" aria-label="Quitar ${escapeHtml(OPERATION_LABELS[key])}">✖</button>`;
    refs.opsChips.appendChild(chip);
  });

  refs.opsChips.querySelectorAll("[data-chip-remove]").forEach((btn) => {
    btn.addEventListener("click", event => {
      event.preventDefault();
      event.stopPropagation();
      const key = btn.getAttribute("data-chip-remove");
      setOperationEnabled(key, false);
    });
  });
  if (enabledKeys.length) {
    const clear = document.createElement('button');
    clear.type = 'button'; clear.className = 'btn-mini'; clear.id = 'clearActiveOperationsBtn';
    clear.textContent = 'Quitar todas las operaciones'; clear.addEventListener('click', clearActiveOperations);
    refs.opsChips.appendChild(clear);
  }
}

function formatOpConfigLabel(key, cfg) {
  if (key === 'subBorrow' && cfg.digits === 1 && !state.decimalsEnabled) return 'Hasta 18 − una cifra';
  if(cfg.exponentDigits)return `${key==='power'?`Base: ${cfg.digits} cifra${cfg.digits===1?'':'s'} · `:''}Exponente: hasta ${10**cfg.exponentDigits-1}${cfg.negativeExponents?' · incluye negativos':''}`;
  if(globalThis.NinjaReasoning&&Object.hasOwn(NinjaReasoning.defaults,key)&&cfg.exponentMax)return `Exponentes ${cfg.negativeExponents?'−'+cfg.exponentMax:'0'} a ${cfg.exponentMax}`;
  if (globalThis.NinjaSpatial?.defaults[key]) return `${cfg.digits} cifras · ${['cm','dm','m'][cfg.spaceUnit]}³`;
  if (globalThis.NinjaCalculationChallenges?.defaults[key]) return key === 'equivalence' ? 'Equivalencias exactas' : key === 'angles' ? 'Ángulos en grados' : key === 'scaleTen' ? `${cfg.digits} cifras · ${cfg.inputPlaces} dec. · ${cfg.scalePower ? 10 ** cfg.scalePower : '10 / 100 / 1000'}` : `${cfg.digits} cifras${key === 'integerOrder' ? ` · ${cfg.orderCount} números` : ''}`;
  if (!cfg) return "";
  if (['missing', 'compare', 'power', 'round'].includes(key)) return `${cfg.digits} cifra${cfg.digits === 1 ? '' : 's'}`;
  if (globalThis.NinjaUnits?.kinds[key]) {
    const list = globalThis.NinjaUnits.units[globalThis.NinjaUnits.kinds[key]];
    return `${cfg.digits} cifra${cfg.digits === 1 ? '' : 's'} · ${cfg.from ? list[cfg.from - 1]?.symbol : 'Aleatoria'} → ${cfg.to ? list[cfg.to - 1]?.symbol : 'Aleatoria'}`;
  }
  if (key === "sqrt") return `Radicando: ${cfg.digits} cifra${cfg.digits > 1 ? "s" : ""}`;
  if (key === "primeFactors") return `Número: ${cfg.digits} cifra${cfg.digits > 1 ? "s" : ""}`;
  if (key === 'mcm' || key === 'mcd') return `${cfg.count} números distintos · ${cfg.digits} cifra${cfg.digits > 1 ? 's' : ''}`;
  if (key === "addNoCarry" || key === "addCarry" || key === "subNoBorrow" || key === "subBorrow") {
    return `${cfg.digits} cifra${cfg.digits > 1 ? "s" : ""}`;
  }
  if (key === 'divTables' || key === 'mul' && cfg.tableMode === 1) return `tablas: ${NinjaPractice.tables(cfg.tablesMask).join(', ') || 'ninguna'}`;
  if (key === "mul") return `Multiplicando ${cfg.multiplicandMax} cifras · Factor ${cfg.factorMax} cifras`;
  if (key === "div") return `Dividendo ${cfg.dividendMax} cifras · Divisor ${cfg.divisorMax} cifras`;
  if (key === "divHard") return `Divisor ${cfg.divisorMax} cifras · máx ${cfg.maxDecimals} dec.`;
  if (key.startsWith("fraction")) return `Numerador ${cfg.numeratorMax} cifras · Denominador ${cfg.denominatorMax} cifras`;
  if (key === "combined" || key === "combinedAdv" || key === "percent") {
    return `${cfg.digits} cifra${cfg.digits > 1 ? "s" : ""}`;
  }
  return "";
}

function updateDivisionConfigHint() {
  if (!refs.divisionHint) return;
  const divCfg = state.operationSettings.div;
  if (!divCfg) return;

  const dividendDigits = clamp(Number(divCfg.dividendMax), 1, 9);
  const divisorDigits = clamp(Number(divCfg.divisorMax), 1, 9);
  const exactPossible = divisorDigits <= dividendDigits;
  const divEnabled = Boolean(divCfg.enabled);

  refs.divisionHint.classList.remove("is-ok", "is-warn");

  if (!divEnabled) {
    refs.divisionHint.textContent = "ℹ️ Activa divisiones para validar si pueden salir resultados enteros exactos.";
    return;
  }

  if (exactPossible) {
    refs.divisionHint.classList.add("is-ok");
    refs.divisionHint.textContent = "✅ Configuración válida: pueden aparecer divisiones exactas (sin decimales).";
    return;
  }

  if (state.decimalsEnabled) {
    if (divisorDigits - dividendDigits > state.decimalPlaces) {
      refs.divisionHint.classList.add("is-warn");
      refs.divisionHint.textContent = "Aumenta las cifras del dividendo o los decimales del cociente.";
      return;
    }
    refs.divisionHint.classList.add("is-ok");
    refs.divisionHint.textContent = `✅ Sin enteras exactas para esas cifras: cociente decimal con máximo ${state.decimalPlaces} decimales.`;
    return;
  }

  refs.divisionHint.classList.add("is-warn");
  refs.divisionHint.textContent = "⚠️ Con esta combinación no hay enteras exactas. Activa 'decimales'.";
}

function ensureConversionSettings() {
  const div = state.operationSettings.div;
  if (state.activity !== 'problemas' && div.enabled && div.divisorMax - div.dividendMax > state.decimalPlaces) {
    alert('No hay divisiones exactas con ese límite de decimales. Aumenta las cifras del dividendo o el límite de decimales, o reduce las cifras del divisor.');
    return false;
  }
  if (state.activity !== 'problemas' && ['mul','divTables'].some(key => state.operationSettings[key].enabled && (key === 'divTables' || state.operationSettings[key].tableMode === 1) && !NinjaPractice.tables(state.operationSettings[key].tablesMask).length)) {
    alert('Selecciona al menos una tabla en los tipos de operación activos.');
    return false;
  }
  if (state.activity !== 'problemas' && Object.entries(globalThis.NinjaUnits.kinds).some(([key, kind]) => state.operationSettings[key].enabled && !globalThis.NinjaUnits.pairs(kind, state.operationSettings[key], state.decimalsEnabled ? state.decimalPlaces : 0).length)) {
    alert('Hay una conversión sin resultados exactos posibles. Revisa sus unidades, cifras y decimales antes de empezar.');
    return false;
  }
  return true;
}

function startGame() {
  state.reviewPractice=null;state.reviewPracticeIndex=0;
  if (!ensureConversionSettings()) return;
  const enabledKeys = getEnabledOperationKeys();
  if (enabledKeys.length === 0) {
    alert(state.activity === "problemas" ? "No hay problemas compatibles. Revisa categorías, cifras y dificultad." : "Activa al menos un tipo de operación para empezar.");
    return;
  }

  if (!ensureDecimalResultModeCompatibility()) return;

  const duration = getSelectedDurationSeconds();
  if (state.endCondition === 'time' && duration < 5) {
    alert("El tiempo mínimo es 5 segundos.");
    return;
  }

  if (state.mode === "online") {
    createOnlineRoom(enabledKeys, duration);
    return;
  }

  if (state.mode === "teacher") {
    createTeacherRoom(enabledKeys, duration);
    return;
  }

  runStartSequence(() => {
    launchGame(enabledKeys, duration);
  });
}

async function createOnlineRoom(enabledKeys, duration) {
  try {
    const ready = await window.NinjaOnline?.init();
    if (!ready) {
      alert("Firebase no está configurado todavía. Revisa firebase-config.js y Realtime Database.");
      return;
    }

    const config = buildOnlineConfig();
    const hostName = safeName(refs.player1Input.value, "Profe");
    const { code } = await window.NinjaOnline.createRoom({
      mode: "duel_online",
      config,
      durationSeconds: duration,
      hostName
    });
    const joined = await window.NinjaOnline.joinRoom(code, hostName);
    attachOnlineSession({
      code,
      playerId: joined.playerId,
      isHost: true,
      playerName: hostName,
      config,
      durationSeconds: duration
    });

    showOnlineHostLobby(code);
  } catch (error) {
    alert(formatOnlineError("No se pudo crear la sala online", error));
  }
}

async function createTeacherRoom(enabledKeys, duration) {
  try {
    const ready = await window.NinjaOnline?.init();
    if (!ready) {
      alert("Firebase no está configurado todavía. Revisa firebase-config.js y Realtime Database.");
      return;
    }

    const config = buildOnlineConfig();
    const hostName = safeName(refs.player1Input.value, "Profe");
    const { code } = await window.NinjaOnline.createRoom({
      mode: "teacher",
      config,
      durationSeconds: duration,
      hostName
    });

    attachOnlineSession({
      code,
      playerId: null,
      isHost: true,
      isTeacher: true,
      playerName: hostName,
      config,
      durationSeconds: duration
    });

    showTeacherDashboard();
  } catch (error) {
    alert(formatOnlineError("No se pudo crear la sala maestro", error));
  }
}

async function startHostedOnlineRoom() {
  if (!ensureConversionSettings() || !ensureDecimalResultModeCompatibility()) return;
  if (state.endCondition === 'time' && getSelectedDurationSeconds() < 5) { alert('El tiempo mínimo es 5 segundos.'); return; }
  if (!state.online?.code || !state.online?.isHost || !window.NinjaOnline?.enabled) return;
  if (getEnabledOperationKeys().length === 0) {
    alert("No hay actividades compatibles. Revisa las operaciones o los ajustes de problemas.");
    return;
  }
  if (state.online.isTeacher && state.online.room?.status === "finished") {
    await resetHostedOnlineRoom();
    return;
  }
  try {
    refs.startOnlineHostBtn.disabled = true;
    refs.teacherStartBtn.disabled = true;
    if (state.online.room?.status === "lobby") {
      const config = buildOnlineConfig();
      const duration = getSelectedDurationSeconds();
      await window.NinjaOnline.resetRoom(state.online.code, { config, durationSeconds: duration });
      state.online.config = config;
      state.online.durationSeconds = duration;
    }
    await window.NinjaOnline.startRoom(state.online.code);
  } catch (error) {
    refs.startOnlineHostBtn.disabled = false;
    refs.teacherStartBtn.disabled = false;
    alert(formatOnlineError("No se pudo empezar la sala", error));
  }
}

async function handleRematch() {
  if(state.reviewPractice?.length&&state.mode==='single'){state.reviewPracticeIndex=0;launchGame(['review'],0);return;}
  if (state.mode === "online" && state.online?.code && !state.online?.isHost) {
    goHome();
    return;
  }

  if ((state.mode === "online" || state.mode === "teacher") && state.online?.code && state.online?.isHost && window.NinjaOnline?.enabled) {
    await resetHostedOnlineRoom();
    return;
  }

  startGame();
}

async function resetHostedOnlineRoom() {
  captureLearningRound();
  if (!ensureConversionSettings() || !ensureDecimalResultModeCompatibility()) return;
  if (state.endCondition === 'time' && getSelectedDurationSeconds() < 5) { alert('El tiempo mínimo es 5 segundos.'); return; }
  if (state.resettingRoom) return;
  state.resettingRoom = true;
  try {
    let finalRoom = await window.NinjaOnline.getRoom(state.online.code).catch(() => state.online.room);
    if (finalRoom?.status === 'finished' && Object.values(finalRoom.players || {}).some(p => p.isConnected !== false && !p.isFinished)) {
      await wait(400);
      finalRoom = await window.NinjaOnline.getRoom(state.online.code).catch(() => finalRoom);
    }
    captureLearningRound(finalRoom);
    const duration = state.endCondition === 'time' ? getSelectedDurationSeconds() || state.gameDuration || state.online.durationSeconds || 60 : 0;
    const config = buildOnlineConfig();
    await window.NinjaOnline.resetRoom(state.online.code, { config, durationSeconds: duration });
    state.online.config = config;
    state.online.durationSeconds = duration;
    state.gameDuration = duration;
    state.timeLeft = duration;

    state.online.active = false;
    state.online.teacherCountdown = false;
    state.online.currentOperationIndex = 0;
    state.online.correctCount = 0;
    state.online.wrongCount = 0;
    state.online.teacherResultsShown = false;
    state.isRunning = false;
    stopTimer();
    stopEventSystem();

    refs.body.classList.remove("game-running");
    refs.resultsOverlay.classList.add("hidden");
    refs.resultsScores.classList.remove("teacher-podium-results");
    refs.resultsOverlay.querySelector(".results-card")?.classList.remove("teacher-results-card");
    refs.arenaScreen.classList.add("hidden");
    refs.teacherDashboard.classList.add("hidden");
    refs.teacherDashboard.classList.remove("finished", "many-players", "mega-players");
    refs.playersWrap.classList.remove("hidden");
    refs.dojoScreen.classList.remove("hidden");
    applyModeDependentUI();
    const latestRoom = await window.NinjaOnline.getRoom(state.online.code).catch(() => null);
    if (latestRoom) state.online.room = latestRoom;
    if (state.online.isTeacher) {
      showTeacherDashboard();
      if (latestRoom) renderTeacherDashboard(latestRoom);
    } else {
      showOnlineHostLobby(state.online.code);
    }
    return true;
  } catch (error) {
    alert(formatOnlineError("No se pudo preparar la revancha", error));
    return false;
  } finally {
    state.resettingRoom = false;
  }
}

async function copyRoomCode(code) {
  if (!code) return;
  try {
    await navigator.clipboard.writeText(code);
    alert(`Código copiado: ${code}`);
  } catch {
    prompt("Copia el código de sala:", code);
  }
}

function showOnlineHostLobby(code, isHost = Boolean(state.online?.isHost)) {
  refs.body.classList.add("online-lobby-running");
  updateOnlineNamePanel(false);
  updateOnlineCreatePanel(isHost);
  if (refs.onlineCreatePanel) refs.onlineCreatePanel.open = false;
  refs.dojoScreen.classList.remove("hidden");
  refs.arenaScreen.classList.add("hidden");
  refs.onlineRoomCode.textContent = code || "------";
  refs.onlineHostLobby.classList.remove("hidden");
  refs.startOnlineHostBtn.classList.toggle("hidden", !isHost);
  refs.startOnlineHostBtn.disabled = false;
  updateFloatingRoomCode(null);
  if (refs.onlineLobbyPlayers && refs.onlineLobbyPlayers.children.length === 0) {
    refs.onlineLobbyPlayers.innerHTML = "<span class='online-lobby-empty'>Esperando jugadores...</span>";
  }
}

function hideOnlineHostLobby() {
  refs.body.classList.remove("online-lobby-running");
  updateOnlineNamePanel(state.mode === "online");
  updateOnlineCreatePanel(state.mode === "online");
  refs.onlineHostLobby.classList.add("hidden");
  refs.startOnlineHostBtn.disabled = false;
}

function updateFloatingRoomCode(code = state.online?.code) {
  if (!refs.floatingRoomCode || !refs.floatingRoomCodeText) return;
  refs.floatingRoomCode.classList.add('hidden');
  refs.floatingRoomCodeText.textContent = code || "------";
}

async function joinOnlineRoom() {
  try {
    const code = prompt("Código seguro de sala (8 letras o números):");
    if (!code) return;
    const playerName = safeName(refs.player1Input.value, "Ninja");
    const ready = await window.NinjaOnline?.init();
    if (!ready) {
      alert("Firebase no está configurado todavía. Revisa firebase-config.js y Realtime Database.");
      return;
    }

    const joined = await window.NinjaOnline.joinRoom(code, playerName);
    hideOnlineHostLobby();
    attachOnlineSession({
      code: joined.code,
      playerId: joined.playerId,
      isHost: joined.isHost === true,
      isTeacher: joined.isTeacher === true,
      playerName
    });
    if (joined.isTeacher) showTeacherDashboard();
  } catch (error) {
    alert(formatOnlineError("No se pudo unir a la sala", error));
  }
}

function formatOnlineError(prefix, error) {
  const message = error?.message || String(error || "Error desconocido");
  if (/auth\/operation-not-allowed|configuration-not-found/i.test(error?.code || message)) return `${prefix}: activa Authentication > Métodos de acceso > Anónimo en Firebase y recarga la app.`;
  if (/permission denied/i.test(message)) {
    return `${prefix}: acceso denegado. La sala puede haber caducado o el anfitrión puede haber retirado tu acceso. Usa la versión actual y un código seguro de 8 caracteres. El anfitrión debe tener Authentication anónima y las reglas actuales publicadas.`;
  }
  return `${prefix}: ${message}`;
}

function ensureDecimalResultModeCompatibility() {
  if (state.decimalsEnabled) return true;

  const needsMode = requiresDecimalResultMode();
  if (!needsMode) return true;

  const accept = confirm("⚠️ La configuración activa puede generar resultados decimales.\n\n¿Quieres activar 'decimales' para esta partida?");
  if (!accept) return false;

  state.decimalsEnabled = true;
  refs.decimalsToggle.checked = true;
  refs.decimalPlacesWrap.classList.toggle("hidden", false);
  updateOpsSummary();
  savePreferences();
  return true;
}

function requiresDecimalResultMode() {
  if (state.activity === "problemas") return false;
  const divCfg = state.operationSettings.div;
  if (divCfg?.enabled) {
    const dividendDigits = clamp(Number(divCfg.dividendMax), 1, 9);
    const divisorDigits = clamp(Number(divCfg.divisorMax), 1, 9);
    if (divisorDigits > dividendDigits) return true;
  }

  if (state.operationSettings.divHard?.enabled) return true;
  if (state.operationSettings.percent?.enabled) return true;
  return false;
}

function buildOnlineConfig() {
  const problems=clonePlain(state.problemSettings);
  if(state.activity!=='problemas'||problems._family!=='propios')delete problems._story;
  return {
    training:state.training==='exam'?'exam':'normal',
    progressiveEnabled: state.progressiveEnabled, teamsEnabled: state.teamsEnabled, teamCount: state.teamCount, teamNames: clonePlain(state.teamNames), teamAssignments: clonePlain(state.teamAssignments),
    endCondition: state.endCondition, goalCount: state.goalCount,
    activity: state.activity,
    problemMix: state.problemMix,
    problemSettings: problems,
    operationSettings: clonePlain(state.operationSettings),
    displayMode: state.displayMode,
    multiplicationSymbol: state.multiplicationSymbol, divisionSymbol: state.divisionSymbol,
    streaksEnabled: state.streaksEnabled,
    decimalsEnabled: state.decimalsEnabled,
    decimalPlaces: state.decimalPlaces,
    allowNegative: state.allowNegative,
    penalizeWrong: state.penalizeWrong,
    enabledKeys: getEnabledOperationKeys()
  };
}

function attachOnlineSession(session) {
  if(typeof claimClassroomTab==='function'&&!claimClassroomTab(session))return false;
  detachOnlineSession(Boolean(state.online&&state.online.code!==session.code));
  if(typeof refreshClassroomTab==='function')refreshClassroomTab(session);
  state.online = {
    ...session,
    active: false,
    room: null,
    currentOperationIndex: 0,
    correctCount: 0,
    wrongCount: 0,
    teacherResultsShown: false,
    unsubscribe: null
  };
  state.mode = session.isTeacher ? "teacher" : "online";
  setActiveByData(".mode-btn[data-mode]", "mode", state.mode);
  applyModeDependentUI();

  state.online.unsubscribe = window.NinjaOnline.subscribeRoom(session.code, (room) => {
    handleOnlineRoomUpdate(room);
  }, error => {
    if (state.online?.code !== session.code) return;
    goHome(); alert(formatOnlineError('Se ha cerrado el acceso a esta sala', error));
  });
  const activeSession = state.online;
  state.online.presenceTimer = setInterval(() => {
    if (state.online !== activeSession) return;
    if(typeof ownsClassroomTab==='function'&&!ownsClassroomTab(activeSession)){detachOnlineSession(false);goHome();return;}
    if(typeof refreshClassroomTab==='function')refreshClassroomTab(activeSession);
    if (activeSession.room) {
      if (activeSession.isTeacher) renderTeacherDashboard(activeSession.room);
      else if (activeSession.room.status === 'lobby') renderOnlineLobby(activeSession.room);
      else if (activeSession.active) updateOnlineLeaderboard(activeSession.room);
    }
    if (!activeSession.playerId || activeSession.connected === false) return;
    window.NinjaOnline.heartbeat(activeSession.code, activeSession.playerId).catch(() => {});
  }, 15000);
  if (window.NinjaOnline.watchConnection) state.online.unsubscribeConnection = window.NinjaOnline.watchConnection(connected => {
    if (state.online !== activeSession) return;
    state.online.connected = connected; updateConnectionIndicator();
    if (connected && activeSession.playerId) window.NinjaOnline.setPresence(activeSession.code, activeSession.playerId).catch(() => {});
  });
}

function detachOnlineSession(markOffline = true) {
  if (!state.online) return;
  const ownsTab=typeof ownsClassroomTab!=='function'||ownsClassroomTab(state.online);
  if(typeof releaseClassroomTab==='function')releaseClassroomTab(state.online);
  clearInterval(state.online.presenceTimer);
  if (typeof state.online.unsubscribe === "function") state.online.unsubscribe();
  if (typeof state.online.unsubscribeConnection === 'function') state.online.unsubscribeConnection();
  if(!markOffline && state.online.playerId && window.NinjaOnline?.enabled && window.NinjaOnline.cancelPresence)window.NinjaOnline.cancelPresence(state.online.code,state.online.playerId).catch(()=>{});
  if (markOffline && ownsTab && state.online.code && state.online.playerId && window.NinjaOnline?.enabled) {
    window.NinjaOnline.leaveRoom(state.online.code, state.online.playerId).catch(() => {});
  }
  state.online = null;
  updateConnectionIndicator();
}

function handleOnlineRoomUpdate(room) {
  if (!state.online || !room) return;
  const previousStatus = state.online.room?.status;
  state.online.room = room;
  const ownName = room.players?.[state.online.playerId]?.name;
  if (ownName && !state.online.isTeacher) {
    state.online.playerName = ownName;
    if (state.online.active && state.players[0]) {
      state.players[0].name = ownName;
      const label = refs.playersWrap.querySelector('.player-name');
      if (label) label.textContent = ownName;
    }
  }

  if (room.config) {
    try {
      state.online.config = JSON.parse(room.config);
    } catch {
      state.online.config = {};
    }
  }
  state.online.durationSeconds = Number(room.durationSeconds || state.online.durationSeconds || 60);
  if (state.online.isHost && room.status === 'finished') captureLearningRound(room);

  if (room.status === "lobby" && previousStatus && previousStatus !== "lobby") {
    state.finishing = false; state.roundCompleted = false;
    stopTimer();
    stopEventSystem();
    state.isRunning = false;
    state.timeLeft = state.online.durationSeconds;
    state.online.active = false;
    state.online.teacherCountdown = false;
    state.online.teacherResultsShown = false;
    state.online.completedRound = null;
    refs.startOverlay.classList.add("hidden");
    refs.resultsOverlay.classList.add("hidden");
    refs.body.classList.remove("game-running");
    if (state.online.isTeacher) showTeacherDashboard();
  }

  if (room.status === "running" && !state.online.active && state.online.completedRound !== roundKey(room)) {
    if (!state.online.isTeacher && room.players?.[state.online.playerId]?.isFinished) { state.online.completedRound = roundKey(room); showResults(); }
    else if (state.online.isTeacher) startTeacherMonitor(room);
    else launchOnlineGame(room);
  }

  if (state.online.isTeacher) renderTeacherDashboard(room);
  else if (state.online.active) updateOnlineLeaderboard(room);
  else if (room.status === "lobby") renderOnlineLobby(room);

  if (room.status === "finished" && state.online.isTeacher) {
    renderTeacherDashboard(room);
  } else if (room.status === "finished" && (state.isRunning || state.online.active)) {
    finishGame();
  } else if (room.status === 'finished' && state.mode === 'online' && state.online.completedRound === roundKey(room)) {
    showResults();
  }
  if (typeof syncDynamicsRoom === 'function') syncDynamicsRoom(room);
  const connected = Object.values(room.players || {}).filter(shouldShowOnlinePlayer);
  if (room.status === 'running' && state.online.isHost && state.online.config?.endCondition && state.online.config.endCondition !== 'time' && connected.length && connected.every(p => p.isFinished)) window.NinjaOnline.finishRoom(state.online.code).catch(() => {});
}

function showTeacherDashboard() {
  refs.body.classList.add("game-running");
  refs.resultsOverlay.classList.add("hidden");
  refs.resultsScores.classList.remove("teacher-podium-results");
  refs.resultsOverlay.querySelector(".results-card")?.classList.remove("teacher-results-card");
  refs.dojoScreen.classList.add("hidden");
  refs.arenaScreen.classList.remove("hidden");
  refs.arenaScreen.classList.add("teacher-mode");
  refs.playersWrap.classList.add("hidden");
  refs.duelLead.classList.add("hidden");
  refs.eventRoulette.classList.add("hidden");
  refs.teacherDashboard.classList.remove("hidden");
  refs.teacherDashboard.classList.remove("finished", "many-players", "mega-players");
  updateTeacherCreatePanel(true);
  updateFloatingRoomCode();
  refs.matchBadge.textContent = `🧑‍🏫 Sala ${state.online?.code || ""} · esperando alumnos`;
  refs.teacherRoomCode.textContent = `Código ${state.online?.code || "---"}`;
  updateTeacherClockDisplay(null, "Esperando");
  refs.teacherStartBtn.disabled = false;
  refs.teacherStartBtn.classList.remove("hidden");
  refs.teacherSummary.innerHTML = `
    <div class="teacher-stat-card"><span>👥</span><strong>0</strong><small>ninjas</small></div>
    <div class="teacher-stat-card"><span>✅</span><strong>0</strong><small>aciertos</small></div>
    <div class="teacher-stat-card"><span>🎯</span><strong>0%</strong><small>precisión</small></div>
    <div class="teacher-stat-card"><span>⚡</span><strong>Listo</strong><small>estado</small></div>
  `;
  refs.teacherRace.innerHTML = "";
  refs.teacherGrid.innerHTML = "";
  refs.teacherGrid.style.gridTemplateRows='';refs.teacherGrid.style.gridTemplateColumns='';
  syncLearningControls();
}

function startTeacherMonitor(room) {
  applyOnlineConfig(state.online.config || {});
  state.online.active = true;
  state.online.teacherCountdown = true;
  updateTeacherCreatePanel(false);
  refs.teacherStartBtn.classList.add("hidden");
  state.online.startedAt = Number(room.startedAt || Date.now());
  state.gameDuration = Number(room.durationSeconds || state.online.durationSeconds || 60);
  state.timeLeft = state.gameDuration;
  state.isRunning = false;
  stopTimer();
  updateTeacherClockDisplay(null, "Cuenta atrás");

  runStartSequence(() => {
    if (!state.online?.isTeacher || state.online.room?.status === 'finished' || state.online.room?.status === 'lobby') return;
    state.online.teacherCountdown = false;
    state.online.startedAt = Number(room.startedAt || Date.now());
    state.timeLeft = state.gameDuration;
    state.isRunning = true;
    syncLearningControls();
    updateTeacherClockDisplay(state.timeLeft);

    state.timerId = setInterval(() => {
      if (state.endCondition !== 'time') { updateTeacherClockDisplay(null); return; }
      state.timeLeft = roundRemaining(state.online.room);
      updateTeacherClockDisplay(state.timeLeft);
      syncDynamicsStatus();
      if (isRoundPaused()) return;
      if (state.timeLeft <= 0) {
        stopTimer();
        state.isRunning = false;
        refs.teacherDashboard.classList.add("finished");
        refs.teacherRace.innerHTML = "";
        if (state.online?.isHost && window.NinjaOnline?.enabled) {
          window.NinjaOnline.finishRoom(state.online.code).catch(() => {});
        }
      }
    }, 1000);
  });
}

function launchOnlineGame(room) {
  state.finishing = false; state.roundCompleted = false; state.isRunning = false; state.players = []; state.operationsByPlayer = new Map();
  hideOnlineHostLobby();
  updateFloatingRoomCode();
  applyOnlineConfig(state.online.config || {});
  state.online.active = true;
  state.online.seed = Number(room.seed || 1);
  const saved = room.players?.[state.online.playerId] || {};
  state.online.currentOperationIndex = Number(saved.operationIndex || 0);
  state.online.correctCount = Number(saved.correctCount || 0);
  state.online.wrongCount = Number(saved.wrongCount || 0);

  const totalDuration = Number(room.durationSeconds || state.online.durationSeconds || 60);
  runStartSequence(() => {
    if (!state.online || state.online.room?.status === 'finished' || state.online.room?.status === 'lobby') return;
    launchGame(getEnabledOperationKeys(), totalDuration);
  });
}

function applyOnlineConfig(config) {
  state.training=config.training==='exam'?'exam':config.training==='smart'&&state.mode==='single'?'smart':'normal';
  if(globalThis.NinjaNotation)Object.assign(state,NinjaNotation.options(config));
  if (globalThis.NinjaDynamics) Object.assign(state,globalThis.NinjaDynamics.options(config));
  state.teamAssignments = config.teamAssignments || {};
  state.endCondition = ['unlimited', 'questions', 'correct'].includes(config.endCondition) ? config.endCondition : 'time';
  state.goalCount = clamp(Math.trunc(Number(config.goalCount)) || 10, 1, 1000);
  state.activity = config.activity === "problemas" ? "problemas" : "calculo";
  state.problemMix = ["combinados", "mixto"].includes(config.problemMix) ? config.problemMix : "individuales";
  if (config.problemSettings && window.NinjaProblems) state.problemSettings = window.NinjaProblems.normalize(config.problemSettings);
  if (config.operationSettings) state.operationSettings = mergeOperationSettings(config.operationSettings);
  if (["horizontal", "vertical", "mixed"].includes(config.displayMode)) state.displayMode = config.displayMode;
  if (typeof config.streaksEnabled === "boolean") state.streaksEnabled = config.streaksEnabled;
  if (typeof config.decimalsEnabled === "boolean") state.decimalsEnabled = config.decimalsEnabled;
  if (Number.isFinite(Number(config.decimalPlaces))) state.decimalPlaces = clamp(Number(config.decimalPlaces), 1, 3);
  if (typeof config.allowNegative === "boolean") state.allowNegative = config.allowNegative;
  if (typeof config.penalizeWrong === "boolean") state.penalizeWrong = config.penalizeWrong;
  syncSettingsUIFromState();
  updateOpsSummary();
}

function mergeOperationSettings(saved) {
  const base = clonePlain(state.operationSettings);
  Object.keys(base).forEach((key) => {
    base[key].enabled = false;
    if(key==='mul')Object.assign(base[key],{tableMode:0,tablesMask:1023});
    if(key==='divTables')base[key].tablesMask=1023;
    if (!saved[key]) return;
    base[key] = { ...base[key], ...saved[key] };
  });
  return base;
}

function clonePlain(value) {
  return JSON.parse(JSON.stringify(value));
}

function updateOnlineLeaderboard(room) {
  const players = Object.values(room.players || {}).filter(shouldShowOnlinePlayer).sort((a, b) => (b.score || 0) - (a.score || 0));
  refs.matchBadge.textContent = `🌐 Sala ${state.online.code} · ${players.map((p) => `${p.name}: ${p.score || 0}`).join(" · ")}`;
  updateFloatingRoomCode();
}

function renderOnlineLobby(room) {
  if (!refs.onlineLobbyPlayers) return;
  const isHost = Boolean(state.online?.isHost);
  showOnlineHostLobby(state.online.code, isHost);
  updateFloatingRoomCode(null);

  const players = Object.entries(room.players || {})
    .map(([id, player]) => ({ id, ...player }))
    .filter(shouldShowOnlinePlayer)
    .sort((a, b) => String(a.name || "").localeCompare(String(b.name || ""), "es"));
  refs.matchBadge.textContent = `🌐 Sala ${state.online.code} · esperando · ${players.length} jugadores`;
  if (refs.onlineLobbyCount) refs.onlineLobbyCount.textContent = String(players.length);

  if (players.length === 0) {
    refs.onlineLobbyPlayers.innerHTML = "<span class='online-lobby-empty'>Esperando jugadores...</span>";
    return;
  }

  refs.onlineLobbyPlayers.innerHTML = players.map((player, index) => `
    <div class="online-lobby-player">
      <span class="online-lobby-medal">${index === 0 ? "👑" : "🥷"}</span>
      <strong>${escapeHtml(player.name || "Ninja")}</strong>
      <small>${player.isConnected === false ? "desconectado" : "listo"} · ${Number(player.score || 0)} pts</small>
      ${isHost ? `<button class="remove-player-btn" type="button" data-remove-player="${escapeHtml(player.id)}" aria-label="Eliminar a ${escapeHtml(player.name || "Ninja")}">✕</button>` : ""}
    </div>
  `).join("");
}

function compareMatchPlayers(a, b) {
  return Number(b.score || 0) - Number(a.score || 0) || Number(b.correctCount || 0) - Number(a.correctCount || 0)
    || Number(b.operationIndex || 0) - Number(a.operationIndex || 0) || String(a.name || '').localeCompare(String(b.name || ''), 'es');
}

function fitTeacherGrid() {
  const grid = refs.teacherGrid;
  if (!grid || refs.teacherDashboard.classList.contains('hidden') || !grid.children.length) return;
  const width = grid.clientWidth, height = grid.clientHeight, count = grid.children.length;
  if (!width || !height) return;
  const gap = width < 600 ? 4 : 7;
  let best;
  for (let columns = 1; columns <= count; columns++) {
    const rows = Math.ceil(count / columns), w = (width - gap * (columns - 1)) / columns, h = (height - gap * (rows - 1)) / rows;
    if (w <= 0 || h <= 0) continue;
    const score = Math.min(w / 210, h / 120) - Math.abs(Math.log(w / h)) * 0.04 - (rows * columns - count) * 0.015;
    if (!best || score > best.score) best = { columns, rows, w, h, score };
  }
  if (!best) return;
  const rowHeight = Math.min(best.h, Math.max(100, best.w * 0.75), 250);
  grid.style.gridTemplateColumns = `repeat(${best.columns}, minmax(0, 1fr))`;
  grid.style.gridTemplateRows = `repeat(${best.rows}, ${rowHeight}px)`;
  grid.style.gap = `${gap}px`;
  grid.dataset.density = rowHeight < 140 || best.w < 180 ? 'compact' : 'normal';
  grid.style.setProperty('--teacher-detail-size', `${Math.max(7, Math.min(15, rowHeight * 0.12))}px`);
  grid.dataset.space = rowHeight < 75 ? 'tight' : 'regular';
  grid.style.setProperty('--teacher-card-pad', `${rowHeight < 75 ? 2 : rowHeight < 110 ? 6 : 10}px`);
  for (const card of grid.children) {
    const name = card.querySelector('.teacher-student-name');
    if (!name) continue;
    let size = Math.max(9, Math.min(22, rowHeight * 0.17, best.w * 0.1));
    name.style.fontSize = `${size}px`;
    const minimum = rowHeight < 60 ? 5 : 7;
    while (size > minimum && (card.scrollHeight > card.clientHeight + 1 || name.scrollWidth > name.clientWidth + 1)) {
      size -= 0.5; name.style.fontSize = `${size}px`;
    }
  }
}

function renderTeacherDashboard(room) {
  if (!refs.teacherDashboard || refs.teacherDashboard.classList.contains("hidden")) return;
  const isFinished = room.status === "finished" || (state.endCondition === 'time' && !state.online?.teacherCountdown && state.timeLeft <= 0 && !state.isRunning && state.online?.active);
  const rawPlayers = Object.entries(room.players || {})
    .map(([id, player]) => ({ id, ...player }))
    .filter(shouldShowOnlinePlayer)
    .sort(compareMatchPlayers);
  const players = rawPlayers.map((player, index) => ({ ...player, finalRank: index + 1 }));

  refs.teacherRoomCode.textContent = `Código ${state.online?.code || "---"}`;
  if (state.online?.teacherCountdown) {
    updateTeacherClockDisplay(null, "Cuenta atrás");
  } else if (room.status === "running") {
    updateTeacherClockDisplay(Math.max(0, state.timeLeft || 0));
  } else if (isFinished) {
    updateTeacherClockDisplay(0, "Finalizado");
  } else {
    updateTeacherClockDisplay(null, "Esperando");
  }
  refs.teacherStartBtn.classList.toggle("hidden", room.status !== "lobby" && !isFinished);
  refs.teacherStartBtn.textContent = isFinished ? "🔄 Revancha" : "⚔️ Empezar sala";
  refs.teacherStartBtn.disabled = false;
  updateTeacherCreatePanel(room.status === "lobby" || isFinished);
  refs.matchBadge.textContent = `🧑‍🏫 Sala ${state.online?.code || ""} · ${players.length} participantes`;
  updateFloatingRoomCode();
  refs.teacherDashboard.classList.toggle("many-players", players.length >= 6);
  refs.teacherDashboard.classList.toggle("mega-players", players.length >= 18);
  refs.teacherDashboard.classList.toggle("finished", isFinished);

  const totalCorrect = players.reduce((sum, p) => sum + Number(p.correctCount || 0), 0);
  const totalWrong = players.reduce((sum, p) => sum + Number(p.wrongCount || 0), 0);
  const totalAnswers = totalCorrect + totalWrong;
  const accuracy = totalAnswers ? Math.round((totalCorrect / totalAnswers) * 100) : 0;
  const activePlayers = players.filter((p) => p.isConnected !== false).length;
  const lastAction = players
    .filter((p) => p.lastResult)
    .sort((a, b) => Number(b.lastActionAt || 0) - Number(a.lastActionAt || 0))[0];
  const winner = players[0];
  const lastText = isFinished && winner
    ? `🏆 ${escapeHtml(winner.name || "Ninja")}`
    : lastAction
    ? `${lastResultIcon(lastAction.lastResult)} ${escapeHtml(lastAction.name || "Ninja")}`
    : (room.status === "running" ? "En juego" : "Esperando");

  refs.teacherSummary.innerHTML = `
    <div class="teacher-stat-card"><span>👥</span><strong>${activePlayers}</strong><small>ninjas</small></div>
    <div class="teacher-stat-card"><span>✅</span><strong>${totalCorrect}</strong><small>aciertos</small></div>
    <div class="teacher-stat-card"><span>🎯</span><strong>${accuracy}%</strong><small>precisión</small></div>
    <div class="teacher-stat-card hot"><span>⚡</span><strong>${lastText}</strong><small>última acción</small></div>
  `;

  if (players.length === 0) {
    refs.teacherRace.innerHTML = "";
    refs.teacherGrid.innerHTML = "";
    refs.teacherGrid.style.gridTemplateRows='';refs.teacherGrid.style.gridTemplateColumns='';
    return;
  }

  const maxProgress = Math.max(10, ...players.map((p) => Number(p.operationIndex || 0)));
  refs.teacherRace.innerHTML = "";

  refs.teacherGrid.innerHTML = players.map((player, index) => {
    const progressPct = Math.min(100, (Number(player.operationIndex || 0) / maxProgress) * 100);
    const medal = index === 0 ? "🏆" : index === 1 ? "🥈" : index === 2 ? "🥉" : "🥷";
    const lastResult = player.lastResult || "waiting";
    const lastClass = lastResult === "correct" ? "ok" : lastResult === "wrong" ? "bad" : lastResult === "skip" ? "skip" : "";
    const rank = index + 1;
    const lastLabel = player.lastResult
      ? `${lastResultIcon(lastResult)} ${lastResultText(lastResult)}${player.lastAnswer !== undefined ? ` · ${escapeHtml(player.lastAnswer)}` : ""}`
      : "🕹️ Preparado";
    return `
      <article class="teacher-card ${index === 0 ? "leader" : ""} ${lastClass} ${isFinished ? "final-card" : ""}">
        <button class="remove-player-btn teacher-remove" type="button" data-remove-player="${escapeHtml(player.id)}" aria-label="Eliminar a ${escapeHtml(player.name || "Ninja")}">✕</button>
        <div class="teacher-card-top">
          <strong class="teacher-student-name" title="${escapeHtml(player.name || 'Ninja')}">${escapeHtml(player.name || "Ninja")}</strong>
          <span class="teacher-medal" aria-label="Puesto ${rank}">${player.isFinished ? '🏁' : '🟢'} ${medal} <b class="teacher-rank">#${rank}</b></span>
          <span class="teacher-points">${Number(player.score || 0)} pts</span>
        </div>
        <div class="teacher-progress"><span style="width:${progressPct}%"></span></div>
        <div class="teacher-last">${lastLabel}</div>
        <div class="teacher-stats">
          <span title="Aciertos">✅🟢 ${Number(player.correctCount || 0)}</span>
          <span title="Fallos">❌🔴 ${Number(player.wrongCount || 0)}</span>
        </div>
      </article>
    `;
  }).join("");
  fitTeacherGrid();
  requestAnimationFrame(fitTeacherGrid);

  if (isFinished && players.length > 0 && (!state.online?.teacherResultsShown || !refs.resultsOverlay.classList.contains('hidden'))) {
    state.online.teacherResultsShown = true;
    showTeacherPodiumResults(players);
  }
}

function showTeacherPodiumResults(players) {
  const scores = [...players]
    .sort(compareMatchPlayers)
    .map((player, index) => ({ ...player, finalRank: index + 1 }));
  const topThree = scores.slice(0, 3);
  const podiumOrder = [topThree[1], topThree[0], topThree[2]].filter(Boolean);
  const rest = scores.slice(3);

  refs.resultsTitle.textContent = "🏆 Clasificación final del Dojo";
  refs.resultsSubtitle.textContent = scores[0]
    ? `Ganador/a: ${scores[0].name || "Ninja"} · ${Number(scores[0].score || 0)} puntos`
    : "Partida terminada.";
  refs.resultsScores.classList.add("teacher-podium-results");
  refs.resultsOverlay.querySelector(".results-card")?.classList.add("teacher-results-card");
  refs.resultsScores.innerHTML = `
    <div class="teacher-podium">
      ${podiumOrder.map((player) => {
        const rank = Number(player.finalRank || 0);
        const medal = rank === 1 ? "🏆" : rank === 2 ? "🥈" : "🥉";
        return `
          <article class="podium-card podium-${rank}">
            <div class="podium-medal">${medal}</div>
            <strong>${escapeHtml(player.name || "Ninja")}</strong>
            <span class="podium-rank">Puesto #${rank}</span>
            <span class="podium-points">${Number(player.score || 0)} pts</span>
            <small>✅🟢 ${Number(player.correctCount || 0)} · ❌🔴 ${Number(player.wrongCount || 0)}</small>
          </article>
        `;
      }).join("")}
    </div>
    ${rest.length ? `
      <div class="teacher-ranking-list">
        ${rest.map((player) => `
          <div class="teacher-ranking-row">
            <span class="rank-number">#${Number(player.finalRank || 0)}</span>
            <strong>${escapeHtml(player.name || "Ninja")}</strong>
            <span>${Number(player.score || 0)} pts</span>
            <small>✅ ${Number(player.correctCount || 0)} · ❌ ${Number(player.wrongCount || 0)}</small>
          </div>
        `).join("")}
      </div>
    ` : ""}
  `;

  const rematchBtn = document.getElementById("rematchBtn");
  if (rematchBtn) rematchBtn.textContent = "🔄 Nueva ronda";
  if(typeof appendTeamResults==="function")appendTeamResults();
  refs.resultsOverlay.classList.remove("hidden");
}

function shouldShowOnlinePlayer(player) {
  if (!player) return false;
  if (player.isConnected === false) return false;
  const lastSeen = Number(player.lastSeenAt);
  const now = window.NinjaOnline?.now ? window.NinjaOnline.now() : Date.now();
  return !Number.isFinite(lastSeen) || lastSeen <= 0 || now - lastSeen <= 90000;
}

async function handleRemovePlayerClick(event) {
  const button = event.target.closest("[data-remove-player]");
  if (!button || !state.online?.code || !state.online?.isHost || !window.NinjaOnline?.enabled) return;
  event.preventDefault();
  event.stopPropagation();
  const playerId = button.getAttribute("data-remove-player");
  if (!playerId) return;
  captureLearningRound();
  button.disabled = true;
  try {
    await window.NinjaOnline.removePlayer(state.online.code, playerId);
  } catch (error) {
    button.disabled = false;
    alert(formatOnlineError("No se pudo eliminar al alumno", error));
  }
}

function lastResultIcon(result) {
  if (result === "solution") return "💡";
  if (result === "correct") return "✅🟢";
  if (result === "wrong") return "❌🔴";
  if (result === "skip") return "⏭️🟡";
  return "🕹️";
}

function lastResultText(result) {
  if (result === "solution") return "Solución consultada";
  if (result === "correct") return "Acierto";
  if (result === "wrong") return "Fallo";
  if (result === "skip") return "Saltó";
  return "Listo";
}

function updateTeacherClockDisplay(seconds = null, label = "Tiempo restante") {
  if (!refs.teacherClock) return;
  if (state.endCondition !== 'time' && label === 'Tiempo restante') { refs.teacherClock.classList.remove('warning', 'danger', 'last-ten', 'waiting'); refs.teacherClock.innerHTML = `<span>${state.endCondition === 'unlimited' ? 'Sin tiempo' : 'Objetivo por alumno'}</span><strong>${state.endCondition === 'unlimited' ? 'Libre' : state.goalCount}</strong>`; return; }
  const hasSeconds = seconds !== null && Number.isFinite(Number(seconds));
  const safeSeconds = hasSeconds ? Math.max(0, Math.round(Number(seconds))) : null;
  const duration = Math.max(1, Number(state.gameDuration || state.online?.durationSeconds || 60));
  const ratio = hasSeconds ? clamp(safeSeconds / duration, 0, 1) : 0;

  refs.teacherClock.style.setProperty("--teacher-countdown-progress", String(ratio));
  refs.teacherClock.classList.toggle("waiting", !hasSeconds);
  refs.teacherClock.classList.toggle("warning", hasSeconds && ratio <= 0.33 && ratio > 0.16);
  refs.teacherClock.classList.toggle("danger", hasSeconds && ratio <= 0.16);
  refs.teacherClock.classList.toggle("last-ten", hasSeconds && safeSeconds > 0 && safeSeconds <= 10);

  const timeText = hasSeconds ? formatSeconds(safeSeconds) : "⏳";
  refs.teacherClock.innerHTML = `
    <span>${escapeHtml(label)}</span>
    <strong>${escapeHtml(timeText)}</strong>
  `;
}

function launchGame(enabledKeys, duration) {
  ['hintDialog', 'reviewDialog'].forEach(id => document.getElementById(id)?.close());
  state.finishing = false; state.roundCompleted = false; state.reviewErrors = []; state.roundStartedAt = Date.now();
  state.problemIndex = 0;
  state.problemSeed = Math.floor(Math.random() * 2147483647);
  refs.body.classList.toggle("problems-running", state.activity === "problemas");

  initAudio();
  playGong();
  stopTimer();
  stopEventSystem();
  refs.body.classList.add("game-running");

  state.gameDuration = duration;
  state.timeLeft = duration;
  state.isRunning = true;
  state.operationsByPlayer = new Map();
  refs.eventRoulette.classList.add("hidden");

  refs.resultsOverlay.classList.add("hidden");
  refs.dojoScreen.classList.add("hidden");
  refs.arenaScreen.classList.remove("hidden");
  refs.arenaScreen.classList.remove("teacher-mode");
  refs.teacherDashboard.classList.add("hidden");
  refs.playersWrap.classList.remove("hidden");
  hideOnlineHostLobby();
  updateFloatingRoomCode(state.mode === "online" ? state.online?.code : null);

  state.players = buildPlayersForMode();
  beginTraining();
  state.players.forEach(p => { p.correctCount = 0; p.wrongCount = 0; p.resolvedCount = 0; p.learningStats = {}; p.progressLevel=1;p.progressClean=0;p.progressErrors=0;p.questionIndex=0; });
  if (state.mode === 'online' && state.online?.active) {
    const saved = state.online.room?.players?.[state.online.playerId];
    if (saved && state.players[0]) Object.assign(state.players[0], { name: saved.name || state.players[0].name, score: Number(saved.score || 0), correctCount: Number(saved.correctCount || 0), wrongCount: Number(saved.wrongCount || 0), resolvedCount: Number(saved.resolvedCount || 0), learningStats: clonePlain(saved.learningStats || {}) });
  }
  renderArena();
  refs.playersWrap.classList.toggle('exam-running',state.examActive);
  placeRouletteForMode();
  assignInitialOperations();
  const resume = state.mode === 'online' ? state.online?.room?.players?.[state.online.playerId] : null;
  if (resume?.pendingFollowUpFrom !== undefined && resume.pendingFollowUpFrom !== null) {
    const parent = createOnlineOperation(Number(resume.pendingFollowUpFrom));
    if (parent.followUp) state.operationsByPlayer.set(0, decorateOperation({ ...parent.followUp, parentOperationIndex: Number(resume.pendingFollowUpFrom) }));
    repaintPlayers();
  }
  updateTimerStyles();
  refs.matchBadge.textContent = buildMatchBadge(enabledKeys);
  syncLearningControls();

  refs.duelLead.classList.toggle("hidden", state.mode !== "duel");
  if (state.mode === "duel") {
    refs.duelLeftName.textContent = state.players[0].name;
    refs.duelRightName.textContent = state.players[1].name;
    updateDuelLeadBar();
  }

  if (!state.examActive && state.streaksEnabled && !state.progressiveEnabled && state.mode !== "online" && state.activity !== "problemas") scheduleNextEvent();
  if(state.mode==="online"&&state.online?.room&&typeof syncDynamicsRoom==="function")syncDynamicsRoom(state.online.room);

  state.timerId = setInterval(() => {
    if(isRoundPaused()){if(state.endCondition==='time')state.timeLeft=roundRemaining();updateTimerStyles();return;}
    if (state.endCondition !== 'time') { updatePanelTimersDisplay(); return; }
    if(state.mode==="online"&&state.online?.active)state.timeLeft=roundRemaining();else state.timeLeft-=1;
    const safeTime = Math.max(0, state.timeLeft);
    if (safeTime > 0 && safeTime <= 10) {
      playFinalCountdownTick(safeTime);
    }
    updateTimerStyles();
    if (state.timeLeft <= 0) finishGame();
  }, 1000);
}

function runStartSequence(onFinish) {
  refs.startOverlay.classList.remove("hidden");
  refs.startOverlay.classList.remove("slash");
  let value = 3;
  refs.countdownNumber.textContent = String(value);
  playStartCountdownTick(value);
  pulseCountdownNumber();
  vibrateDevice(25);

  const id = setInterval(() => {
    value -= 1;
    if (value > 0) {
      refs.countdownNumber.textContent = String(value);
      playStartCountdownTick(value);
      pulseCountdownNumber();
      vibrateDevice(value <= 2 ? 60 : 25);
      return;
    }

    clearInterval(id);
    refs.countdownNumber.textContent = "⚔️";
    refs.startOverlay.classList.add("slash");
    playStartCountdownFinal();
    pulseCountdownNumber();
    vibrateDevice([35, 25, 45]);
    setTimeout(() => {
      refs.startOverlay.classList.add("hidden");
      refs.startOverlay.classList.remove("slash");
      onFinish();
    }, 900);
  }, 1000);
}

function getSelectedDurationSeconds() {
  if (state.endCondition !== 'time') return 0;
  const preset = refs.timePresetSelect.value;
  if (preset !== "custom") return Number(preset);

  const min = clamp(Number(refs.customMinInput.value), 0, 30);
  const sec = clamp(Number(refs.customSecInput.value), 0, 59);
  return (min * 60) + sec;
}

function buildPlayersForMode() {
  const p1 = safeName(refs.player1Input.value, "Ninja");
  if (state.mode === "single" || state.mode === "online") {
    return [{ id: 0, name: p1, score: 0, input: "", streak: 0, color: "red" }];
  }

  const p2 = safeName(refs.player2Input.value, "Ninja Azul");
  return [
    { id: 0, name: p1, score: 0, input: "", streak: 0, color: "red" },
    { id: 1, name: p2, score: 0, input: "", streak: 0, color: "blue" }
  ];
}

function renderArena() {
  refs.playersWrap.innerHTML = "";
  refs.playersWrap.className = "players-wrap";

  if (state.mode === "single" || state.mode === "online") {
    refs.playersWrap.classList.add("single-layout");
  } else {
    refs.playersWrap.classList.add(state.orientation === "face" ? "duel-face" : "duel-vertical");
  }

  state.players.forEach((player, index) => {
    const panel = document.createElement("article");
    panel.className = `player-panel player-${player.color}`;
    panel.dataset.playerId = String(player.id);
    if (state.mode === "duel" && index === 0) panel.classList.add("player-top");

    panel.innerHTML = `
      <div class="player-head">
        <p class="player-name">${escapeHtml(player.name)}</p>
        <div class="player-score" id="score-${player.id}">Puntos: 0</div>
        <div class="learning-actions"><button class="hint-btn" type="button" data-action="hint" data-player="${player.id}" aria-label="Pistas progresivas">🧭<span> Pista</span></button><button class="solution-btn" type="button" data-action="solution" data-player="${player.id}">💡 Ver solución</button></div>
      </div>
      <div class="score-track"><div class="score-ninja" id="scoreNinja-${player.id}">🥷</div></div>
      <div class="score-label">🔴 0 · 🟢 250+</div>
      <div class="streak-badge hidden" id="streak-${player.id}">🔥 Racha x2</div>
      <div class="panel-timer" id="panelTimer-${player.id}">60</div>
      <div class="operation" id="operation-${player.id}">...</div>
      <div class="decimal-hint hidden" id="decimalHint-${player.id}">🔢 Máx 1 dec.</div>
      <div class="event-inline" id="eventInline-${player.id}" aria-live="polite"></div>
      <div class="answer-box" id="answer-${player.id}"></div>
      <div class="numpad" id="numpad-${player.id}"></div>
      <div class="action-row">
        <button class="action-btn clear" type="button" data-action="clear" data-player="${player.id}">C</button>
        <button class="action-btn skip" type="button" data-action="skip" data-player="${player.id}" aria-label="Saltar pregunta">⏭️<span class="action-label"> Saltar</span></button>
        <button class="action-btn submit" type="button" data-action="submit" data-player="${player.id}" aria-label="Enviar respuesta">🚀<span class="action-label"> ¡ATACAR!</span></button>
      </div>
    `;

    refs.playersWrap.appendChild(panel);
    buildNumpad(panel.querySelector(`#numpad-${player.id}`), player.id);
  });

  refs.playersWrap.querySelectorAll("button[data-action]").forEach((button) => {
    button.addEventListener("pointerdown", handleButtonAction);
  });

  repaintPlayers();
  updatePanelTimersDisplay();
  clearInlineEvents();
}

function updatePanelTimersDisplay() {
  const safeTime = Math.max(0, state.timeLeft);
  const ratio = clamp(state.timeLeft / Math.max(1, state.gameDuration), 0, 1);
  const countdownProgress = clamp(state.timeLeft / 10, 0, 1);

  refs.playersWrap.querySelectorAll(".panel-timer").forEach((timerEl) => {
    timerEl.dataset.mode = state.endCondition;
    timerEl.title = state.endCondition === 'time' ? 'Tiempo restante' : state.endCondition === 'unlimited' ? 'Sin límite de tiempo' : state.endCondition === 'correct' ? 'Aciertos sin ver solución / objetivo' : 'Preguntas resueltas, con o sin solución / objetivo';
    if (state.endCondition !== 'time') {
      const player = state.players.find(p => String(p.id) === timerEl.id.split('-').at(-1));
      const current = state.endCondition === 'correct' ? player?.correctCount || 0 : player?.resolvedCount || 0;
      timerEl.textContent = state.endCondition === 'unlimited' ? 'Sin tiempo' : `${current}/${state.goalCount}`;
      timerEl.classList.remove('warning', 'danger', 'last-ten'); timerEl.style.setProperty('--countdown-progress', '0'); return;
    }
    timerEl.textContent = formatSeconds(safeTime);
    timerEl.classList.toggle("warning", ratio <= 0.33 && ratio > 0.16);
    timerEl.classList.toggle("danger", ratio <= 0.16);
    timerEl.classList.toggle("last-ten", state.timeLeft > 0 && state.timeLeft <= 10);
    timerEl.style.setProperty("--countdown-progress", String(countdownProgress));
  });
}

function showInlineEvents(text) {
  refs.playersWrap.querySelectorAll(".event-inline").forEach((eventEl) => {
    eventEl.textContent = text;
    eventEl.classList.add("active");
  });
}

function clearInlineEvents() {
  refs.playersWrap.querySelectorAll(".event-inline").forEach((eventEl) => {
    eventEl.textContent = "";
    eventEl.classList.remove("active");
  });
}

function placeRouletteForMode() {
  refs.eventRoulette.classList.remove("single-pos", "duel-pos", "fade-out");

  if (state.mode === "single") {
    const panel = refs.playersWrap.querySelector(".player-panel");
    if (panel && refs.eventRoulette.parentElement !== panel) {
      panel.appendChild(refs.eventRoulette);
    }
    refs.eventRoulette.classList.add("single-pos");
    return;
  }

  if (refs.eventRoulette.parentElement !== refs.arenaScreen) {
    refs.arenaScreen.appendChild(refs.eventRoulette);
  }
  refs.eventRoulette.classList.add("duel-pos");
}

function buildNumpad(numpadEl, playerId) {
  numpadEl.dataset.roots=String(state.operationsByPlayer.get(playerId)?.answerFormat==='roots');
  numpadEl.dataset.power=String(state.operationsByPlayer.get(playerId)?.answerFormat==='power');
  numpadEl.dataset.remainder=String(state.operationsByPlayer.get(playerId)?.answerFormat==='remainder');
  const operation = state.operationsByPlayer.get(playerId);
  numpadEl.classList.toggle('choices-input', Boolean(operation?.choices));
  if (operation?.choices) {
    numpadEl.classList.remove('comparison-input', 'fraction-input', 'with-negative');
    operation.choices.forEach((label,index) => {
      const button = document.createElement('button'); button.type = 'button'; button.className = 'key-btn choice-btn';
      button.dataset.player = String(playerId); button.dataset.key = String(index + 1);
      button.textContent = `${index + 1}. ${label}`; button.addEventListener('pointerdown',handleButtonAction); numpadEl.appendChild(button);
    });
    return;
  }
  const comparison = Boolean(state.operationsByPlayer.get(playerId)?.comparison);
  numpadEl.classList.toggle('comparison-input', comparison);
  const fractionsEnabled = Boolean(operation?.requiresFractionInput) || (state.activity === 'problemas' && state.problemSettings._family === 'fracciones') || Boolean(state.operationSettings.equivalence?.enabled) || getEnabledOperationKeys().some((key) => FRACTION_OPERATION_KEYS.includes(key));
  const factorsEnabled = state.activity !== "problemas" && Boolean(state.operationSettings.primeFactors.enabled);
  numpadEl.classList.toggle("fraction-input", fractionsEnabled || factorsEnabled);
  const negatives = Boolean(operation?.signedInput || (state.activity !== "problemas" && state.allowNegative));
  numpadEl.classList.toggle("with-negative", negatives);
  let keys = negatives
    ? ["7", "8", "9", "4", "5", "6", "1", "2", "3", "-", DECIMAL_SEPARATOR, "0"]
    : ["7", "8", "9", "4", "5", "6", "1", "2", "3", DECIMAL_SEPARATOR, "0"];
  if (fractionsEnabled || factorsEnabled) {
    const both = fractionsEnabled && factorsEnabled;
    keys = ["7", "8", "9", fractionsEnabled ? "/" : "x", "4", "5", "6", both ? "x" : DECIMAL_SEPARATOR, "1", "2", "3", ...(both ? [DECIMAL_SEPARATOR] : []), "0", ...(negatives ? ["-"] : [])];
  }
  if (comparison) { keys = ['<', '=', '>']; numpadEl.classList.remove('fraction-input', 'with-negative'); }
  if(operation?.answerFormat==='power')keys=keys.map(key=>key===DECIMAL_SEPARATOR?'^':key);
  if(operation?.answerFormat==='roots')keys.splice(keys.indexOf('0'),0,';');
  keys.forEach((key) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "key-btn";
    button.dataset.player = String(playerId);
    button.dataset.key = key;
    button.textContent = key === '/' && operation?.answerFormat === 'remainder' ? 'R' : key === "x" ? state.multiplicationSymbol : key;
    button.addEventListener('pointerdown', handleButtonAction);
    if (key === "/") button.title = operation?.answerFormat==='remainder'?'Cociente y resto: también puedes pulsar R, F o /':'Fracción: también puedes pulsar F o :';
    if(key==='^')button.title='Exponente: ^, P o × del teclado numérico';
    if(key===';')button.title='Separar raíces: ;, S o + del teclado numérico';
    if (key === "x") button.title = "Producto: también puedes pulsar X o *";
    numpadEl.appendChild(button);
  });
}

function handleButtonAction(event) {
  if (!state.isRunning || isRoundPaused()) return;
  event.preventDefault();

  const button = event.currentTarget;
  const playerId = Number(button.dataset.player);
  const player = state.players.find((p) => p.id === playerId);
  if (!player) return;

  const typed = button.dataset.key;
  if (typed !== undefined) {
    if (!appendInputChar(player, typed)) return;
    playSwoosh();
    repaintPlayerInput(player.id);
    return;
  }

  const action = button.dataset.action;
  if(state.examActive&&['hint','solution','skip'].includes(action))return;
  if (action === 'hint') { showProgressiveHint(player.id); return; }
  if (action === "solution") {
    const operation = state.operationsByPlayer.get(playerId);
    if (!operation) return;
    if (operation.solutionRevealed) advanceAssistedOperation(player);
    else {
      markSolutionShown(player,operation);
    }
    return;
  }
  if (action === "clear") {
    player.input = "";
    repaintPlayerInput(player.id);
    return;
  }

  if (action === "skip") {
    skipCurrentOperation(player.id);
    return;
  }

  if (action === "submit") submitPlayerAnswer(player.id);
}

function advanceAssistedOperation(player) {
  if (isRoundPaused()) return;
  if (typeof dynamicsOutcome === "function") dynamicsOutcome(player,"assisted",state.operationsByPlayer.get(player.id));
  player.resolvedCount = (player.resolvedCount || 0) + 1;
  player.input = "";
  player.streak = 0;
  if (state.mode === "online" && state.online?.active) {
    state.online.currentOperationIndex += 1;
    updateOnlinePlayerProgress(player, { lastResult: "solution", lastAnswer: "solución consultada", lastActionAt: Date.now() });
  }
  generateNewOperationForPlayer(player.id, true);
  repaintPlayers();
  checkLearningGoal(player);
}

function skipCurrentOperation(playerId) {
  if(state.examActive)return;
  if (!state.isRunning || isRoundPaused()) return;
  const player = state.players.find((p) => p.id === playerId);
  if (!player) return;
  if (player.score < SKIP_PENALTY) {
    showEventBanner("🚫 ¡No tienes puntos suficientes para saltar!");
    setTimeout(() => {
      clearInlineEvents();
    }, 1200);
    flashPlayer(player.id, false);
    playFail();
    return;
  }

  player.score = Math.max(0, player.score - SKIP_PENALTY);
  if (typeof dynamicsOutcome === "function") dynamicsOutcome(player,"skip",state.operationsByPlayer.get(player.id));
  globalThis.NinjaLearning.record(player, state.operationsByPlayer.get(playerId), 'skip');
  player.streak = 0;
  player.input = "";
  flashPlayer(player.id, false);
  playSkip();
  if (state.mode === "online" && state.online?.active) {
    state.online.currentOperationIndex += 1;
    updateOnlinePlayerProgress(player, {
      lastResult: "skip",
      lastAnswer: "saltada",
      lastActionAt: Date.now()
    });
  }
  generateNewOperationForPlayer(player.id, true);
  repaintPlayers();
}

function bindKeyboardSupport() {
  window.addEventListener("keydown", (event) => {
    if (!state.isRunning || isRoundPaused()) return;
    if (document.querySelector('dialog[open]')) return;
    if (event.ctrlKey || event.metaKey || event.altKey) return;

    const code = event.code || "";
    const key = event.key || "";
    const isNumpad = code.startsWith("Numpad");
    const playerId = (state.mode === "single" || state.mode === "online") ? 0 : (isNumpad ? 1 : 0);
    const player = state.players.find((p) => p.id === playerId);
    if (!player) return;

    const comparison = state.operationsByPlayer.get(playerId)?.comparison;
    const inputKey = state.operationsByPlayer.get(playerId)?.answerFormat==='roots'&&code==='NumpadAdd'?';':state.operationsByPlayer.get(playerId)?.answerFormat==='power'&&code==='NumpadMultiply'?'^':comparison && isNumpad && ['NumpadSubtract', 'NumpadMultiply', 'NumpadAdd'].includes(code) ? ({ NumpadSubtract: '<', NumpadMultiply: '=', NumpadAdd: '>' })[code] : extractInputKey(event);
    if (inputKey !== null) {
      event.preventDefault();
      if (!appendInputChar(player, inputKey)) return;
      playSwoosh();
      repaintPlayerInput(player.id);
      return;
    }

    const submitKey = (key === "Enter" && !isNumpad) || code === "NumpadEnter";
    if (submitKey) {
      event.preventDefault();
      submitPlayerAnswer(player.id);
      return;
    }

    const backspaceKey = key === "Backspace" || key === "Delete";
    if (backspaceKey) {
      event.preventDefault();
      player.input = player.input.slice(0, -1);
      repaintPlayerInput(player.id);
    }
  });
}

function appendInputChar(player, char) {
  if (isRoundPaused()) return false;
  if (!player || typeof char !== "string") return false;
  const options = state.operationsByPlayer.get(player.id)?.choices;
  if (options) { if (/^[1-9]$/.test(char) && Number(char) <= options.length) { player.input = char; return true; } return false; }
  if (/^[<=>]$/.test(char)) { if (!state.operationsByPlayer.get(player.id)?.comparison) return false; player.input = char; return true; }
  if (player.input.length >= MAX_INPUT_LENGTH) return false;
  if(state.operationsByPlayer.get(player.id)?.answerFormat==='roots'){
    const next=NinjaSecondary.appendRoot(player.input,char);if(next===null)return false;player.input=next;return true;
  }
  if(char==='^'){if(state.operationsByPlayer.get(player.id)?.answerFormat!=='power'||!/^\d+$/.test(player.input))return false;player.input+='^';return true;}

  if (char === "x") {
    const operation = state.operationsByPlayer.get(player.id);
    if (!operation?.primeFactors || !/^\d+(?:x\d+)*$/.test(player.input)) return false;
    player.input += "x";
    return true;
  }

  if (char === "/") {
    if (!/^-?\d+$/.test(player.input)) return false;
    player.input += "/";
    return true;
  }

  if (char === "-") {
    if(state.operationsByPlayer.get(player.id)?.answerFormat==='power'&&/^\d+\^$/.test(player.input)){player.input+='-';return true;}
    if ((!state.allowNegative && !state.operationsByPlayer.get(player.id)?.signedInput) || player.input !== "") return false;
    player.input = "-";
    return true;
  }

  if (char === DECIMAL_SEPARATOR) {
    if (player.input.includes(DECIMAL_SEPARATOR) || player.input.includes("/")) return false;
    if (player.input === "") player.input = `0${DECIMAL_SEPARATOR}`;
    else if (player.input === "-") player.input = `-0${DECIMAL_SEPARATOR}`;
    else player.input += DECIMAL_SEPARATOR;
    return true;
  }

  if (!/^[0-9]$/.test(char)) return false;
  player.input += char;
  return true;
}

function extractInputKey(event) {
  const key = event.key || "";
  const code = event.code || "";
  if(key===';'||key.toLowerCase()==='s')return ';';
  if(key==='^'||key.toLowerCase()==='p')return '^';
  if (/^[<=>]$/.test(key) || code === 'NumpadEqual') return code === 'NumpadEqual' ? '=' : key;

  if (/^[0-9]$/.test(key)) return key;
  if (key === "/" || key === ":" || key.toLowerCase() === "f" || key.toLowerCase() === 'r' || code === "NumpadDivide") return "/";
  if (key.toLowerCase() === "x" || key === "*" || key === "\u00D7" || key === "\u00B7" || code === "NumpadMultiply") return "x";
  if (key === "-" || code === "NumpadSubtract") return "-";

  if (key === DECIMAL_SEPARATOR || key === "." || code === "NumpadDecimal") {
    return DECIMAL_SEPARATOR;
  }

  if (code.startsWith("Numpad")) {
    const match = code.match(/^Numpad([0-9])$/);
    if (match) return match[1];
  }
  return null;
}

function submitPlayerAnswer(playerId) {
  if (!state.isRunning || isRoundPaused()) return;
  if (state.online?.connected === false) { showEventBanner('📡 Sin conexión. Espera a que se reconecte antes de responder.'); return; }

  const player = state.players.find((p) => p.id === playerId);
  const operation = state.operationsByPlayer.get(playerId);
  if (!player || !operation) return;
  if (operation.solutionRevealed) {
    advanceAssistedOperation(player);
    return;
  }
  if (player.input === '') return;

  const submittedAnswer = player.input;
  const numericInput = parsePlayerInput(player.input);
  if (!['remainder','power','roots'].includes(operation.answerFormat) && !operation.primeFactors && !operation.comparison && Number.isNaN(numericInput)) {
    player.input = "";
    repaintPlayerInput(player.id);
    return;
  }

  if (isCorrectOperationAnswer(submittedAnswer, operation)) {
    player.correctCount = (player.correctCount || 0) + 1; player.resolvedCount = (player.resolvedCount || 0) + 1;
    globalThis.NinjaLearning.record(player, operation, 'correct');
    learnAttempt(player,operation,true);
    player.score += getCorrectPoints(operation);
    if (typeof dynamicsOutcome === "function") dynamicsOutcome(player,"correct",operation);
    player.streak += 1;
    player.input = "";
    flashPlayer(player.id, true);
    playSuccess();
    triggerStreakEffect(player.id);
    if (state.mode === "online" && state.online?.active) {
      state.online.currentOperationIndex += 1;
      state.online.correctCount += 1;
      updateOnlinePlayerProgress(player, {
        lastResult: "correct",
        lastAnswer: operation.choices?.[Number(submittedAnswer)-1] || submittedAnswer,
        lastActionAt: Date.now()
      });
    }
    generateNewOperationForPlayer(player.id, true);
  } else {
    player.wrongCount = (player.wrongCount || 0) + 1;
    globalThis.NinjaLearning.record(player, operation, 'wrong');
    learnAttempt(player,operation,false);
    if(state.examActive)player.resolvedCount++;
    if (!state.reviewErrors.some(e => e.playerId === player.id && e.operation.signature === operation.signature)) state.reviewErrors.push({ playerId: player.id, name: player.name, answer: submittedAnswer, operation: clonePlain(operation) });
    applyWrongOutcome(player);
    if (typeof dynamicsOutcome === "function") dynamicsOutcome(player,"wrong",operation);
    player.streak = 0;
    player.input = "";
    flashPlayer(player.id, false);
    playFail();
    if (state.mode === "online" && state.online?.active) {
      state.online.wrongCount += 1;
      if(state.examActive)state.online.currentOperationIndex++;
      updateOnlinePlayerProgress(player, {
        lastResult: "wrong",
        lastAnswer: operation.choices?.[Number(submittedAnswer)-1] || submittedAnswer,
        lastActionAt: Date.now()
      });
    }
    if(state.examActive)generateNewOperationForPlayer(player.id,true);
  }

  repaintPlayers();
  checkLearningGoal(player);
}

function assignInitialOperations() {
  if (state.mode === "single" || state.mode === "online") {
    generateNewOperationForPlayer(0, false);
    repaintPlayers();
    return;
  }

  generateNewOperationForPlayer(0, false);
  generateNewOperationForPlayer(1, false);

  let tries = 0;
  while (
    state.operationsByPlayer.get(0)?.signature === state.operationsByPlayer.get(1)?.signature &&
    tries < 25
  ) {
    generateNewOperationForPlayer(1, false);
    tries += 1;
  }

  repaintPlayers();
}

function generateNewOperationForPlayer(playerId, enforceDifferentInDuel) {
  const previous = state.operationsByPlayer.get(playerId);
  const owner=state.players.find(p=>p.id===playerId);
  if(!previous&&state.mode==='online'&&Number.isInteger(state.online?.room?.players?.[state.online.playerId]?.pendingFollowUpFrom))return;
  if(state.examActive&&state.endCondition==='questions'&&owner?.resolvedCount>=state.goalCount)return;
  function exhausted(){
    state.examEndedEarly=true;
    queueMicrotask(()=>{if(state.isRunning&&state.examEndedEarly)finishGame();});
  }
  if(owner)owner.questionIndex=previous&&enforceDifferentInDuel?(owner.questionIndex||0)+1:owner.questionIndex||0;
  if (enforceDifferentInDuel && previous?.followUp) { state.operationsByPlayer.set(playerId, decorateOperation({ ...previous.followUp, parentOperationIndex: state.mode === 'online' ? state.online.currentOperationIndex - 1 : undefined })); return; }
  const enabledKeys = getEnabledOperationKeys();
  if (enabledKeys.length === 0) return;

  if (state.mode === "online" && state.online?.active) {
    const op=createOnlineOperation(state.online.currentOperationIndex);
    if(!op)return exhausted();
    state.operationsByPlayer.set(playerId,op);
    return;
  }

  const level=state.progressiveEnabled&&typeof dynamicsLevelFor==="function"?dynamicsLevelFor(owner):1;
  const make=()=>generateAtLevel(level,()=>createOperation(randomFrom(enabledKeys)));
  let operation = trainingQuestion(make,owner,previous);
  if(!operation)return exhausted();

  if (state.mode === "duel" && enforceDifferentInDuel && !state.examActive) {
    const otherId = playerId === 0 ? 1 : 0;
    const other = state.operationsByPlayer.get(otherId);
    let tries = 0;

    while (other && operation.signature === other.signature && tries < 40) {
      operation = generateAtLevel(level,()=>createOperation(randomFrom(enabledKeys)));
      tries += 1;
    }
  }

  state.operationsByPlayer.set(playerId, operation);
}

function generateAtLevel(level,callback) { return typeof withDynamicsLevel === "function" ? withDynamicsLevel(level,callback) : callback(); }
function createOperation(kind) {
  if(state.reviewPractice?.length && state.mode==='single'){
    const original=state.reviewPractice[(state.reviewPracticeIndex++||0)%state.reviewPractice.length];
    return decorateOperation({...clonePlain(original),requiresFractionInput:original.requiresFractionInput||FRACTION_OPERATION_KEYS.includes(original.skillKind||original.kind)||original.problem?.family==='fracciones',solutionRevealed:false,hintStage:0});
  }
  const operation = typeof createProgressiveOperation === "function" ? createProgressiveOperation(kind) : createBaseOperation(kind);
  if (kind !== "problem") operation.skillKind = kind;
  return operation;
}
function createBaseOperation(kind) {
  if (kind === "problem") return decorateOperation(window.NinjaProblems.generate(state.problemSettings, state.problemIndex++, state.problemSeed, { mix: state.problemMix }));
  const cfg = state.operationSettings[kind];
  if (globalThis.NinjaSpatial?.defaults[kind]) return decorateOperation(globalThis.NinjaSpatial.generateCalculation(kind,cfg));
  if (globalThis.NinjaCalculationChallenges?.defaults[kind]) return decorateOperation(globalThis.NinjaCalculationChallenges.generate(kind, cfg));
  if (!cfg) return decorateOperation(generateAdditionWithCarry(2));
  if (['missing', 'compare', 'power', 'round'].includes(kind)) return decorateOperation(globalThis.NinjaExpansion.newCalculation(kind, cfg));
  if (globalThis.NinjaUnits?.kinds[kind]) return decorateOperation(globalThis.NinjaUnits.generateConversion(globalThis.NinjaUnits.kinds[kind], cfg, state.decimalsEnabled ? state.decimalPlaces : 0));
  if (kind === "sqrt") return decorateOperation(generateExactSquareRoot(cfg.digits));
  if (kind === "primeFactors") return decorateOperation(generatePrimeFactorization(cfg.digits));
  if (kind === 'mcm' || kind === 'mcd') return decorateOperation(globalThis.NinjaMathExtra.generateNumberTheory(kind, cfg));
  if (kind === "combined") return decorateOperation(generateCombinedOperationEasy(cfg.digits));
  if (kind === "combinedAdv") return decorateOperation(generateCombinedOperationAdvanced(cfg.digits));
  if (kind === "fraction") return decorateOperation(generateFractionOperatorOperation(cfg));
  if (FRACTION_OPERATION_KEYS.includes(kind)) return decorateOperation(generateFractionArithmetic(kind, cfg));
  if (kind === "percent") return decorateOperation(generatePercentOperation(cfg.digits));
  if (kind === "divHard") return decorateOperation(generateHardDivision(cfg));
  if (kind === 'divTables' || kind === 'mul' && cfg.tableMode === 1) return decorateOperation(NinjaPractice.generate(kind,cfg));

  if (state.decimalsEnabled && ["addNoCarry", "addCarry", "subNoBorrow", "subBorrow", "mul"].includes(kind)) {
    return decorateOperation({ ...generateDecimalOperation(kind, cfg), skillKind: kind });
  }

  let base;
  if (kind === "addNoCarry") base = generateAdditionNoCarry(cfg.digits);
  else if (kind === "addCarry") base = generateAdditionWithCarry(cfg.digits);
  else if (kind === "subNoBorrow") base = generateSubtractionNoBorrow(cfg.digits);
  else if (kind === "subBorrow") base = generateSubtractionWithBorrow(cfg.digits);
  else if (kind === "mul") base = generateMultiplication(cfg);
  else base = generateDivision(cfg);

  if (state.allowNegative && ["addNoCarry", "addCarry", "subNoBorrow", "subBorrow", "mul", "div"].includes(kind)) {
    base = withNegativeOperands(base);
  }

  return decorateOperation({ ...base, skillKind: kind });
}

function isPrimeInteger(value) {
  if (!Number.isSafeInteger(value) || value < 2) return false;
  for (let divisor = 2; divisor * divisor <= value; divisor++) {
    if (value % divisor === 0) return false;
  }
  return true;
}

function generatePrimeFactorization(digits) {
  const places = clamp(Math.trunc(Number(digits) || 2), 1, 3);
  const candidates = [];
  for (let n = Math.max(4, 10 ** (places - 1)); n < 10 ** places; n++) {
    if (!isPrimeInteger(n)) candidates.push(n);
  }
  const number = randomFrom(candidates);
  const primeFactors = [];
  let remaining = number;
  for (let prime = 2; prime * prime <= remaining; prime++) {
    while (remaining % prime === 0) {
      primeFactors.push(prime);
      remaining /= prime;
    }
  }
  if (remaining > 1) primeFactors.push(remaining);
  return { kind: "primeFactors", expression: String(number), answer: number, primeFactors, signature: `primeFactors:${number}` };
}

function isCorrectPrimeFactorization(text, target) {
  if (typeof text !== "string" || text.length > MAX_INPUT_LENGTH) return false;
  const normalized = text.trim().toLowerCase().replace(/[\u00D7*\u00B7]/g, "x").replace(/\s+/g, "");
  if (!/^\d+(?:x\d+)+$/.test(normalized)) return false;
  let product = 1n;
  for (const token of normalized.split("x")) {
    const factor = Number(token);
    // Bound user input before testing primality.
    if (factor > target || !isPrimeInteger(factor)) return false;
    product *= BigInt(factor);
    if (product > BigInt(target)) return false;
  }
  return product === BigInt(target);
}

function generateExactSquareRoot(digits) {
  const places = clamp(Math.trunc(Number(digits) || 2), 1, 3);
  const minRoot = Math.ceil(Math.sqrt(10 ** (places - 1)));
  const maxRoot = Math.floor(Math.sqrt((10 ** places) - 1));
  const answer = minRoot + Math.floor(Math.random() * (maxRoot - minRoot + 1));
  const radicand = answer * answer;
  return {
    kind: "sqrt",
    expression: `\u221A${radicand}`,
    htmlExpression: `<span class="square-root" role="img" aria-label="Raíz cuadrada de ${radicand}"><svg class="square-root-sign" viewBox="0 0 32 48" aria-hidden="true" focusable="false"><path d="M2 27 L9 23 L17 43 L29 3 L32 3" /></svg><span class="square-root-value" aria-hidden="true">${radicand}</span></span>`,
    answer,
    signature: `sqrt:${radicand}`
  };
}

function createOnlineOperation(index) {
  return state.training==='exam'?examOnlineQuestion(index):rawOnlineOperation(index);
}
function rawOnlineOperation(index,position=index) {
  if(state.activity==="problemas"&&typeof createOnlineProblem==="function")return createOnlineProblem(index);
  if (state.activity === "problemas") return decorateOperation(window.NinjaProblems.generate(state.problemSettings, index, Number(state.online?.seed || 1), { mix: state.problemMix }));
  const enabledKeys = getEnabledOperationKeys();
  const seed = Number(state.online?.seed || 1);
  return withSeededRandom(seed + (index * 9973), () => {
    const kind = randomFrom(enabledKeys);
    return generateAtLevel(state.progressiveEnabled&&globalThis.NinjaDynamics?globalThis.NinjaDynamics.indexTier(position):1,()=>createOperation(kind));
  });
}

function withSeededRandom(seed, callback) {
  const originalRandom = Math.random;
  Math.random = mulberry32(seed);
  try {
    return callback();
  } finally {
    Math.random = originalRandom;
  }
}

function mulberry32(seed) {
  let t = Math.floor(seed) || 1;
  return function seededRandom() {
    t += 0x6D2B79F5;
    let x = t;
    x = Math.imul(x ^ (x >>> 15), x | 1);
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

function updateOnlinePlayerProgress(player, extra = {}) {
  if (!state.online?.code || !state.online?.playerId || !window.NinjaOnline?.enabled) return;
  const current = state.operationsByPlayer.get(player.id), advances = ['correct', 'solution', 'skip'].includes(extra.lastResult)||state.examActive&&extra.lastResult==='wrong';
  const pendingFollowUpFrom = advances ? current?.followUp ? state.online.currentOperationIndex - 1 : null : current?.parentOperationIndex ?? null;
  return window.NinjaOnline.updatePlayer(state.online.code, state.online.playerId, {
    name: player.name,
    score: player.score,
    streak: player.streak,
    operationIndex: state.online.currentOperationIndex,
    correctCount: state.online.correctCount,
    wrongCount: state.online.wrongCount,
    resolvedCount: player.resolvedCount || 0, learningStats: player.learningStats || {},
    pendingFollowUpFrom,
    assistedOperationIndex: advances ? null : current?.solutionRevealed ? state.online.currentOperationIndex : null,
    isConnected: true,
    ...extra
  }, state.online.room?.seed).catch(() => ({committed:false}));
}

function generateDecimalOperation(kind, cfg) {
  const places = clamp(state.decimalPlaces, 1, 3);

  if (kind !== 'mul') {
    const generate = {addNoCarry:generateAdditionNoCarry,addCarry:generateAdditionWithCarry,
      subNoBorrow:generateSubtractionNoBorrow,subBorrow:generateSubtractionWithBorrow}[kind];
    const scale = 10 ** places;
    const raw = generate(clamp(cfg.digits, 1, 9) + places);
    const base = {kind:raw.kind,a:raw.a/scale,b:raw.b/scale,answer:raw.answer/scale};
    return state.allowNegative ? withNegativeOperands(base) : base;
  }

  const a = roundTo(randomDecimalByDigits(clamp(cfg.multiplicandMax, 1, 9), places), places);
  const b = roundTo(randomDecimalByDigits(clamp(cfg.factorMax, 1, 9), places), places);
  const base = { kind: "mul", a, b, answer: a * b };
  return state.allowNegative ? withNegativeOperands(base) : base;
}

function withNegativeOperands(base) {
  if (!base || !["add", "sub", "mul", "div"].includes(base.kind)) return base;
  let a = maybeNegate(base.a);
  let b = maybeNegate(base.b);
  if (base.kind === "div" && b === 0) b = base.b || 1;
  let answer = base.answer;
  if (base.kind === "add") answer = a + b;
  else if (base.kind === "sub") answer = a - b;
  else if (base.kind === "mul") answer = a * b;
  else if (base.kind === "div") answer = a / b;
  const answerPlaces = state.decimalsEnabled ? clamp(state.decimalPlaces, 1, 3) : 2;

  return {
    ...base,
    a,
    b,
    answer: Number.isInteger(answer) ? answer : roundTo(answer, answerPlaces),
    signature: `${base.kind}:${numericSignature(a)}:${numericSignature(b)}`
  };
}

function maybeNegate(value) {
  if (value === 0) return value;
  return Math.random() < 0.5 ? -value : value;
}

function renderProblemText(text) {
  return escapeHtml(text).replace(/(\d+|[a-zA-Z]|\))\^(-?\d+|\?)/g,'$1<sup>$2</sup>').replace(/(\d+|\?)\/(\d+|\?)/g, (_, numerator, denominator) => fractionHtml({ numerator, denominator })).replace(/[±Δ]/g,s=>`<span class="math-symbol">${s}</span>`).replace(/√/g,'<svg class="inline-root-sign" viewBox="0 0 32 48" role="img" aria-label="raíz cuadrada" focusable="false"><path d="M2 27 L9 23 L17 43 L29 3 L32 3" /></svg>');
}

function problemDiagramHtml(operation){return globalThis.NinjaReasoning?NinjaReasoning.visual(operation.problem,state.problemSettings._showDrawings):operation.problem?.diagram||'';}

function renderProblem(operation) {
  const p = operation.problem;
  const literacyClass = globalThis.NinjaLiteracyProblems?.labels[p.family] ? ' literacy-paper' : globalThis.NinjaSpatial?.labels[p.family] ? ' literacy-paper spatial-paper' : '';
  const question = `<p class="problem-question"><span class="problem-full">${renderProblemText(p.text)}</span><span class="problem-compact">${renderProblemText(p.compactText)}</span></p>${problemDiagramHtml(operation)}`;
  if (operation.solutionRevealed) {
    return `<div class="problem-paper problem-review${literacyClass} ${p.family ? 'advanced-paper' : ''}" data-family="${escapeHtml(p.family || 'enteros')}"><section class="problem-review-reading"><span class="problem-review-label">📖 Enunciado</span>${question}</section><section class="problem-review-working"><span class="problem-review-label">💡 Solución paso a paso</span><ol class="problem-steps">${p.steps.map((step, index) => {
      const equation = p.calculations[index];
      const compact = index === p.steps.length - 1 ? equation.split('=').slice(1).join('=') || equation : equation.split('=').at(-1);
      return `<li data-step-kind="${step.startsWith('Descomponemos') ? 'factors' : 'calculation'}" title="${escapeHtml(step)}"><span class="problem-reason">${escapeHtml(step.split(':')[0].replace(/\.+$/, ''))}.</span><span class="problem-calculation"><span class="problem-math-full">${renderProblemText(equation)}</span><span class="problem-math-compact">${escapeHtml(compact)}</span></span></li>`;
    }).join('')}</ol><strong class="problem-final">${operation.answerLabel !== undefined ? escapeHtml(operation.answerLabel) : operation.answerDisplay !== undefined ? escapeHtml(operation.answerDisplay) : operation.answerFraction ? fractionHtml(operation.answerFraction) : escapeHtml(BigInt(operation.answerExact).toLocaleString("es-ES"))} ${escapeHtml(p.unit)}</strong></section></div>`;
  }
  return `<div class="problem-paper${literacyClass}"><span class="problem-kicker">📖 Lee y resuelve</span>${question}</div>`;
}

function decorateOperation(base) {
  if (['mul','combined','combinedAdv'].includes(base.kind) && !base.problem && !base.challenge) {
    // Share exact arithmetic with the worksheet, including products beyond Number.MAX_SAFE_INTEGER.
    const exactValue = NinjaWorksheets.arithmetic(base)?.answer;
    if (exactValue) {
      const answerDisplay = NinjaWorksheets.decimal(exactValue);
      base = {...base,exactValue,answerDisplay,answer:Number(answerDisplay.replace(',','.'))};
      if (base.kind === 'mul' && (!Number.isInteger(base.a) || !Number.isInteger(base.b))) {
        base.inputHint = 'Producto exacto, sin redondear: hasta ' + (2*state.decimalPlaces) + ' dec.';
      }
    }
  }
  if (base.challenge) return { ...base, html: `<span class="calculation-challenge"><span>${renderProblemText(base.expression)}${base.kind === 'scaleTen' ? ' = ?' : ''}</span>${base.diagram || ''}</span>` };
  if (base.problem) return { ...base, html: renderProblem(base) };
  if (base.comparison) return { ...base, html: `<span class="comparison-expression">${renderProblemText(base.comparison.left)} <b>?</b> ${renderProblemText(base.comparison.right)}</span>` };
  if (base.kind === 'missing') return { ...base, html: escapeHtml(base.expression) };
  if (base.conversion) return { ...base, html: `<span class="conversion-expression">${escapeHtml(base.conversion.initial)} ${escapeHtml(base.conversion.from)} = ? ${escapeHtml(base.conversion.to)}</span>` };
  if (base.htmlExpression) {
    return {
      ...base,
      html: `<span class="op-expression">${base.htmlExpression} = ?</span>`,
      signature: base.signature || `${base.kind}:${base.expression || "html"}`
    };
  }

  if (base.expression) {
    const text = `${base.expression} = ?`;
    return {
      ...base,
      html: escapeHtml(text),
      signature: base.signature || `${base.kind}:${escapeHtml(base.expression)}`
    };
  }

  const mode = getEffectiveDisplayMode() === "mixed"
    ? (Math.random() < 0.5 ? "horizontal" : "vertical")
    : getEffectiveDisplayMode();

  const symbol = base.kind === "add" ? "+"
    : base.kind === "sub" ? "-"
    : base.kind === "mul" ? "x"
    : "/";

  const displayA = formatNumberForDisplay(base.a);
  const displayB = formatNumberForDisplay(base.b);
  const displayBOperand = base.b < 0 ? `(${displayB})` : displayB;
  const horizontal = `${displayA} ${symbol} ${displayBOperand} = ?`;
  const canVertical = base.kind !== "div";

  if (mode === "vertical" && canVertical) {
    return {
      ...base,
      html: `<div class="op-vertical"><span>${escapeHtml(displayA)}</span><span>${symbol} ${escapeHtml(displayBOperand)}</span><span class="line"></span><span class="q">?</span></div>`,
      signature: `${base.kind}:${numericSignature(base.a)}:${numericSignature(base.b)}`
    };
  }

  return {
    ...base,
    html: escapeHtml(horizontal),
    signature: `${base.kind}:${numericSignature(base.a)}:${numericSignature(base.b)}`
  };
}

function generateCombinedOperationEasy(digits) {
  const a = randomNDigits(digits);
  const b = randomNDigits(digits);
  const c = randomNDigits(digits);

  const builders = state.allowNegative ? [
    () => ({ expression: `${a} x ${b} + ${c}`, answer: (a * b) + c }),
    () => ({ expression: `${a} + ${b} x ${c}`, answer: a + (b * c) }),
    () => ({ expression: `${a} x ${b} - ${c}`, answer: (a * b) - c }),
    () => ({ expression: `${a} + ${b} - ${c}`, answer: a + b - c }),
    () => ({ expression: `${a} - ${b} + ${c}`, answer: a - b + c })
  ] : [
    () => ({ expression: `${a} x ${b} + ${c}`, answer: (a * b) + c }),
    () => ({ expression: `${a} + ${b} x ${c}`, answer: a + (b * c) }),
    () => ({ expression: `${a} x ${b} + ${c}`, answer: (a * b) + c }),
    () => ({ expression: `${Math.max(a, b)} + ${Math.min(a, b)} - ${Math.min(c, Math.max(a, b) + Math.min(a, b))}`, answer: Math.max(a, b) + Math.min(a, b) - Math.min(c, Math.max(a, b) + Math.min(a, b)) })
  ];

  let op = randomFrom(builders)();
  if (op.answer < 0 && !state.allowNegative) op = { expression: `${a} x ${b} + ${c}`, answer: (a * b) + c };
  return {
    kind: "combined",
    expression: op.expression,
    answer: roundTo(op.answer, 2),
    signature: `combinedEasy:${op.expression}`
  };
}

function generateCombinedOperationAdvanced(digits) {
  const resultPlaces = state.decimalsEnabled ? clamp(state.decimalPlaces, 1, 3) : 0;
  const a = randomNDigits(digits);
  const b = randomNDigits(digits);
  const c = randomNDigits(digits);
  const d = randomNDigits(digits);
  const e = randomNDigits(digits);
  const f = randomNDigits(digits);


  const diff2 = Math.max(1, Math.abs(e - f));
  const divA = randomFrom([2,5,10 ** resultPlaces]);
  const divB = randomFrom([2,5,10 ** resultPlaces]);
  const exactDivisor = randomInt(2, 9);
  const exactQuotient = randomNDigits(Math.min(digits, 2));
  const exactDividend = exactDivisor * exactQuotient;

  const integerBuilders = state.allowNegative ? [
    () => ({ expression: `(${a} + ${b}) x (${c} - ${d})`, answer: (a + b) * (c - d) }),
    () => ({ expression: `(${a} - ${b}) x (${c} + ${d})`, answer: (a - b) * (c + d) }),
    () => ({ expression: `(${a} + ${b}) x ${c} - (${d} + ${e})`, answer: ((a + b) * c) - (d + e) }),
    () => ({ expression: `${a} x (${b} + ${c}) - (${d} x ${Math.min(9, e)})`, answer: (a * (b + c)) - (d * Math.min(9, e)) }),
    () => ({ expression: `(${exactDividend} / ${exactDivisor}) + (${a} x ${b})`, answer: exactQuotient + (a * b) }),
    () => ({ expression: `(${a} + ${b}) x (${diff2}) + (${e} - ${Math.min(e, f)})`, answer: ((a + b) * diff2) + (e - Math.min(e, f)) })
  ] : [
    () => ({ expression: `(${a} + ${b}) x (${Math.max(c, d)} - ${Math.min(c, d)})`, answer: (a + b) * (Math.max(c, d) - Math.min(c, d)) }),
    () => ({ expression: `(${Math.max(a, b)} - ${Math.min(a, b)}) x (${c} + ${d})`, answer: (Math.max(a, b) - Math.min(a, b)) * (c + d) }),
    () => ({ expression: `(${a} + ${b}) x ${c} + (${d} + ${e})`, answer: ((a + b) * c) + (d + e) }),
    () => ({ expression: `${a} x (${b} + ${c}) + (${d} x ${Math.min(9, e)})`, answer: (a * (b + c)) + (d * Math.min(9, e)) }),
    () => ({ expression: `(${exactDividend} / ${exactDivisor}) + (${a} x ${b})`, answer: exactQuotient + (a * b) }),
    () => ({ expression: `(${a} + ${b}) x ${diff2} + (${e} + ${f})`, answer: ((a + b) * diff2) + e + f })
  ];

  const decimalBuilders = [
    ...integerBuilders,
    () => ({ expression: `(${a} + ${b}) / (5 + 5)`, answer: (a+b)/10 }),
    () => ({ expression: `(${a} x ${b}) + (${c} / ${divA})`, answer: roundTo((a * b) + (c / divA), resultPlaces) }),
    () => ({ expression: `(${a} + ${b}) x (${diff2}) + (${f} / ${divB})`, answer: roundTo(((a + b) * diff2) + (f / divB), resultPlaces) })
  ];

  const builders = state.decimalsEnabled ? decimalBuilders : integerBuilders;
  let op = randomFrom(builders)();
  if (op.answer < 0 && !state.allowNegative) {
    const safeMul = Math.max(1, c - d + 1);
    op = { expression: `(${a} + ${b}) x (${safeMul})`, answer: (a + b) * safeMul };
  }
  return {
    kind: "combinedAdv",
    expression: op.expression,
    answer: state.decimalsEnabled ? roundTo(op.answer, resultPlaces) : op.answer,
    signature: `combinedAdv:${op.expression}`
  };
}

function simplifyFraction(numerator, denominator) {
  let n = BigInt(numerator);
  let d = BigInt(denominator);
  if (d === 0n) throw new Error("El denominador no puede ser cero");
  if (d < 0n) { n = -n; d = -d; }
  let a = n < 0n ? -n : n;
  let b = d;
  while (b !== 0n) [a, b] = [b, a % b];
  return { numerator: String(n / a), denominator: String(d / a) };
}

function calculateFraction(left, operator, right) {
  const result = calculateFractionBeforeSimplifying(left, operator, right);
  return simplifyFraction(result.numerator, result.denominator);
}

function calculateFractionBeforeSimplifying(left, operator, right) {
  let a = BigInt(left.numerator), b = BigInt(left.denominator);
  let c = BigInt(right.numerator), d = BigInt(right.denominator);
  if (b === 0n || d === 0n) throw new Error("El denominador no puede ser cero");
  if (b < 0n) { a = -a; b = -b; }
  if (d < 0n) { c = -c; d = -d; }
  let numerator, denominator;
  if (operator === "+" || operator === "-") {
    // Use the least common denominator without reducing the resulting fraction.
    denominator = BigInt(simplifyFraction(b, d).numerator) * d;
    numerator = a * (denominator / b) + (operator === "+" ? c : -c) * (denominator / d);
  } else if (operator === "x") {
    numerator = a * c; denominator = b * d;
  } else if (operator === "/") {
    numerator = a * d; denominator = b * c;
  } else throw new Error("Operacion de fracciones desconocida");
  if (denominator === 0n) throw new Error("No se puede dividir entre cero");
  if (denominator < 0n) { numerator = -numerator; denominator = -denominator; }
  return { numerator: String(numerator), denominator: String(denominator) };
}

function fractionHtml(fraction) {
  return `<span class="fraction-real"><span class="fraction-num">${escapeHtml(fraction.numerator)}</span><span class="fraction-den">${escapeHtml(fraction.denominator)}</span></span>`;
}

function generateFractionArithmetic(kind, cfg) {
  const makeOperand = () => {
    const numerator = randomNDigits(clamp(cfg.numeratorMax, 1, 3));
    return {
      numerator: String(state.allowNegative && Math.random() < 0.35 ? -numerator : numerator),
      denominator: String(randomNDigits(clamp(cfg.denominatorMax, 1, 3)))
    };
  };
  const operands = [makeOperand(), makeOperand()];
  const operators = { fractionAdd: "+", fractionSub: "-", fractionMul: "x", fractionDiv: "/" };
  const operator = operators[kind];
  // Keep the generated operand sizes, reducing only the computed result.
  const text = (f) => `(${f.numerator}/${f.denominator})`;
  const html = (f) => BigInt(f.numerator) < 0n ? `<span>(</span>${fractionHtml(f)}<span>)</span>` : fractionHtml(f);
  const symbol = (op) => op === "/" ? "&#247;" : op === "x" ? "&#215;" : op;
  let answerFraction;
  let unsimplifiedAnswer;
  const solve = (left, op, right) => {
    unsimplifiedAnswer = calculateFractionBeforeSimplifying(left, op, right);
    return simplifyFraction(unsimplifiedAnswer.numerator, unsimplifiedAnswer.denominator);
  };
  let expression;
  let htmlExpression;
  if (kind === "fractionCombined") {
    operands.push(makeOperand());
    const pattern = randomInt(0, 3);
    if (pattern < 2) {
      const op = pattern === 0 ? "x" : "/";
      answerFraction = solve(operands[0], "+", calculateFraction(operands[1], op, operands[2]));
      expression = `${text(operands[0])} + ${text(operands[1])} ${op} ${text(operands[2])}`;
      htmlExpression = `${html(operands[0])} + ${html(operands[1])} ${symbol(op)} ${html(operands[2])}`;
    } else {
      const op = pattern === 2 ? "+" : "-";
      if (op === "-" && !state.allowNegative && BigInt(calculateFraction(operands[0], "-", operands[1]).numerator) < 0n) {
        [operands[0], operands[1]] = [operands[1], operands[0]];
      }
      answerFraction = solve(calculateFraction(operands[0], op, operands[1]), "/", operands[2]);
      expression = `(${text(operands[0])} ${op} ${text(operands[1])}) / ${text(operands[2])}`;
      htmlExpression = `<span>(</span>${html(operands[0])} ${op} ${html(operands[1])}<span>)</span> &#247; ${html(operands[2])}`;
    }
  } else {
    if (operator === "-" && !state.allowNegative && BigInt(calculateFraction(operands[0], "-", operands[1]).numerator) < 0n) {
      [operands[0], operands[1]] = [operands[1], operands[0]];
    }
    answerFraction = solve(operands[0], operator, operands[1]);
    expression = `${text(operands[0])} ${operator} ${text(operands[1])}`;
    htmlExpression = `${html(operands[0])} ${symbol(operator)} ${html(operands[1])}`;
  }
  return {
    kind, expression, htmlExpression, operands, answerFraction, unsimplifiedAnswer,
    answer: Number(answerFraction.numerator) / Number(answerFraction.denominator),
    signature: `${kind}:${expression}`
  };
}

function operationSolutionHtml(operation) {
  if (operation.exactValue) return escapeHtml(operation.answerDisplay);
  if(operation.kind==='quadraticEquation'){
    const d=operation.data,den=2n*BigInt(d.a),minusB=-BigInt(d.b);
    const steps=[`a=${d.a}, b=${d.b}, c=${d.c}`,`Δ=(${d.b})^2 − 4 × ${d.a} × (${d.c}) = ${d.delta}; √Δ=${d.sqrt}`,`x1=(${minusB} + ${d.sqrt})/${den} = ${NinjaSecondary.show(d.roots[0])}`,`x2=(${minusB} − ${d.sqrt})/${den} = ${NinjaSecondary.show(d.roots[1])}${d.delta==='0'?' (raíz doble)':''}`];
    const formula=`<span>Fórmula: x = <span class="fraction-real"><span class="fraction-num">${renderProblemText('−b ± √(b^2 − 4ac)')}</span><span class="fraction-den">2a</span></span></span>`;
    return `<span class="quadratic-solution">${renderProblemText(steps[0])}${formula}${steps.slice(1).map(step=>`<span>${renderProblemText(step)}</span>`).join('')}</span>`;
  }
  if(operation.explanation&&globalThis.NinjaReasoning&&Object.hasOwn(NinjaReasoning.defaults,operation.kind))return `<span class="teaching-explanation">${renderProblemText(operation.explanation)}</span>`;
  if (operation.explanation) return `<span class="teaching-explanation">${escapeHtml(operation.explanation)}</span>`;
  if (operation.conversion && !operation.problem) return `<span class="conversion-solution"><small>${escapeHtml(operation.conversion.equivalence)}</small><strong>${escapeHtml(operation.conversion.equation)}</strong></span>`;
  if (operation.primeFactors) return operation.primeFactors.join(" &#215; ");
  const fraction = operation.answerFraction;
  if (fraction) {
    const raw = operation.unsimplifiedAnswer || fraction;
    const simplified = fraction.denominator === "1" ? escapeHtml(fraction.numerator) : fractionHtml(fraction);
    return `<span class="fraction-solution"><span class="fraction-solution-stage"><small>Resultado</small>${fractionHtml(raw)}</span><span aria-hidden="true">=</span><span class="fraction-solution-stage"><small>Simplificada</small>${simplified}</span></span>`;
  }
  return escapeHtml(String(operation.answer).replace(".", DECIMAL_SEPARATOR));
}

function generateFractionOperatorOperation(cfg) {
  const denMax = clamp(cfg.denominatorMax, 1, 9);
  const numMax = clamp(cfg.numeratorMax, 1, 9);
  const denominator = randomInt(Math.max(2, denMax === 1 ? 2 : 10 ** (denMax - 1)), (10 ** denMax) - 1);
  const numeratorMaxValue = Math.min((10 ** numMax) - 1, denominator - 1);
  const numeratorMinValue = 1;
  const numerator = randomInt(numeratorMinValue, Math.max(numeratorMinValue, numeratorMaxValue));
  const k = randomInt(2, 20);
  const base = denominator * k;
  const answer = numerator * k;

  return {
    kind: "fraction",
    expression: `${numerator}/${denominator} de ${base}`,
    htmlExpression: `<span class="fraction-real"><span class="fraction-num">${escapeHtml(numerator)}</span><span class="fraction-den">${escapeHtml(denominator)}</span></span> <span class="fraction-of">de</span> ${escapeHtml(base)}`,
    answer: roundTo(answer, 2),
    signature: `fraction:${numerator}/${denominator}:${base}`
  };
}

function generatePercentOperation(digits) {
  const percent = randomFrom([5, 10, 15, 20, 25, 30, 40, 50, 75]);
  const value = randomNDigits(digits);
  const answer = (value * percent) / 100;
  return {
    kind: "percent",
    inputHint: 'Porcentaje exacto · hasta 2 decimales',
    expression: `${percent}% de ${value}`,
    answer,
    signature: `percent:${percent}:${value}`
  };
}

function generateAdditionNoCarry(digits) {
  if (digits === 1) {
    const a = randomInt(0, 9);
    const b = randomInt(0, 9 - a);
    return { kind: "add", a, b, answer: a + b };
  }

  const cols = [];
  for (let i = 0; i < digits; i += 1) {
    const aDigit = i === 0 ? randomInt(1,8) : randomInt(0,9);
    const bDigit = randomInt(i === 0 ? 1 : 0, 9 - aDigit);
    cols.push([aDigit, bDigit]);
  }

  const [aDigits, bDigits] = unzipCols(cols);
  const a = Number(aDigits.join(""));
  const b = Number(bDigits.join(""));
  return { kind: "add", a, b, answer: a + b };
}

function generateAdditionWithCarry(digits) {
  let a = randomNDigits(digits);
  let b = randomNDigits(digits);
  let tries = 0;
  while (!hasAdditionCarry(a, b) && tries < 120) {
    a = randomNDigits(digits);
    b = randomNDigits(digits);
    tries += 1;
  }
  return { kind: "add", a, b, answer: a + b };
}

function generateSubtractionNoBorrow(digits) {
  if (digits === 1) {
    const b = randomInt(0, 9);
    const a = randomInt(b, 9);
    return { kind: "sub", a, b, answer: a - b };
  }

  const aDigits = [];
  const bDigits = [];
  for (let i = 0; i < digits; i += 1) {
    const bDigit = randomInt(i === 0 ? 1 : 0, 9);
    const aDigit = randomInt(bDigit, 9);
    aDigits.push(aDigit);
    bDigits.push(bDigit);
  }

  const a = Number(aDigits.join(""));
  const b = Number(bDigits.join(""));
  return { kind: "sub", a, b, answer: a - b };
}

function generateSubtractionWithBorrow(digits) {
  if (digits === 1) {
    const b = randomInt(1,9), answer = randomInt(10-b,9);
    return {kind:'sub',a:b+answer,b,answer};
  }
  let a = randomNDigits(digits);
  let b = randomNDigits(digits);
  let tries = 0;
  while ((a < b || !hasSubtractionBorrow(a, b)) && tries < 140) {
    a = randomNDigits(digits);
    b = randomNDigits(digits);
    tries += 1;
  }
  if (a < b) [a, b] = [b, a];
  return { kind: "sub", a, b, answer: a - b };
}

function generateMultiplication(cfg) {
  const a = randomNDigits(clamp(cfg.multiplicandMax, 1, 9));
  const b = randomNDigits(clamp(cfg.factorMax, 1, 9));
  return { kind: "mul", a, b, answer: a * b };
}

function generateDivision(cfg) {
  const dividendDigits = clamp(cfg.dividendMax, 1, 9);
  const divisorDigits = clamp(cfg.divisorMax, 1, 9);
  const dividendMin = minByDigits(dividendDigits);
  const dividendMax = maxByDigits(dividendDigits);
  const divisorMin = minByDigits(divisorDigits);
  const divisorMax = maxByDigits(divisorDigits);
  const exactPossible = divisorDigits <= dividendDigits;
  const places = state.decimalsEnabled ? clamp(state.decimalPlaces, 1, 3) : 0;

  if (state.decimalsEnabled) {
    let decimalTries = 0;
    while (decimalTries < 420) {
      const b = randomInt(divisorMin, divisorMax);
      const core = stripFactors25(b);
      const minMult = Math.ceil(dividendMin / core);
      const maxMult = Math.floor(dividendMax / core);
      if (maxMult < minMult) {
        decimalTries += 1;
        continue;
      }

      const a = core * randomInt(minMult, maxMult);
      if (!isTerminatingDivisionWithinPlaces(a, b, places)) {
        decimalTries += 1;
        continue;
      }

      return { kind: "div", a, b, answer: a / b };
    }
  }

  if (!exactPossible) {
    const gap = divisorDigits - dividendDigits;
    if (gap > places) throw Error('Aumenta los decimales o las cifras del dividendo.');
    const a = randomInt(dividendMin, dividendMax);
    return {kind:'div',a,b:a*10**gap,answer:1/10**gap};
  }

  let tries = 0;
  while (tries < 320) {
    const b = randomInt(divisorMin, divisorMax);
    const minQ = Math.max(1, Math.ceil(dividendMin / b));
    const maxQ = Math.floor(dividendMax / b);
    if (maxQ >= minQ) {
      const answer = randomInt(minQ, maxQ);
      const a = b * answer;
      return { kind: "div", a, b, answer };
    }
    tries += 1;
  }

  return {kind:'div',a:dividendMin,b:divisorMin,answer:dividendMin/divisorMin};
}

function generateHardDivision(cfg) {
  const maxDecimals = clamp(cfg.maxDecimals, 1, 3);
  const places = randomInt(1, state.decimalsEnabled ? Math.min(maxDecimals,state.decimalPlaces) : maxDecimals);
  const divisor = randomNDigits(clamp(cfg.divisorMax, 1, 9));
  const quotient = roundTo(randomInt(1, 9) + (randomInt(1, (10 ** places) - 1) / (10 ** places)), places);
  const dividend = roundTo(divisor * quotient, places);
  const answer = quotient;
  return {
    kind: "div",
    a: dividend,
    b: divisor,
    answer,
    signature: `divHard:${dividend}:${divisor}:${maxDecimals}`
  };
}

function hasAdditionCarry(a, b) {
  const aDigits = String(a).split("").reverse();
  const bDigits = String(b).split("").reverse();
  const len = Math.max(aDigits.length, bDigits.length);
  let carry = 0;

  for (let i = 0; i < len; i += 1) {
    const sum = Number(aDigits[i] || 0) + Number(bDigits[i] || 0) + carry;
    if (sum >= 10) return true;
    carry = sum >= 10 ? 1 : 0;
  }

  return false;
}

function hasSubtractionBorrow(a, b) {
  const aDigits = String(a).split("").reverse();
  const bDigits = String(b).split("").reverse();
  const len = Math.max(aDigits.length, bDigits.length);
  let borrow = 0;

  for (let i = 0; i < len; i += 1) {
    const top = Number(aDigits[i] || 0) - borrow;
    const bottom = Number(bDigits[i] || 0);
    if (top < bottom) return true;
    borrow = top < bottom ? 1 : 0;
  }

  return false;
}

function unzipCols(cols) {
  const left = [];
  const right = [];
  cols.forEach(([a, b]) => {
    left.push(a);
    right.push(b);
  });
  return [left, right];
}

function randomNDigits(digits) {
  if (digits <= 1) return randomInt(1, 9);
  return randomInt(minByDigits(digits), maxByDigits(digits));
}

function randomDecimalByDigits(digits, places) {
  const intPart = randomNDigits(digits);
  const fracMax = (10 ** places) - 1;
  const fracPart = randomInt(1, fracMax);
  return roundTo(intPart + (fracPart / (10 ** places)), places);
}

function minByDigits(digits) {
  if (digits <= 1) return 1;
  return 10 ** (digits - 1);
}

function maxByDigits(digits) {
  return (10 ** digits) - 1;
}

function stripFactors25(value) {
  let x = Math.max(1, Math.floor(Math.abs(value)));
  while (x % 2 === 0) x /= 2;
  while (x % 5 === 0) x /= 5;
  return x;
}

function isTerminatingDivisionWithinPlaces(a, b, places) {
  if (!Number.isFinite(a) || !Number.isFinite(b) || !b) return false;
  if (!Number.isInteger(a) || !Number.isInteger(b)) {
    const scale = 10 ** Math.max(...[a,b].map(n => String(n).split('.')[1]?.length || 0));
    a = Math.round(a*scale); b = Math.round(b*scale);
    if (!b) return false;
  }
  const gcd = gcdInt(a, b);
  let reducedDen = Math.floor(Math.abs(b) / gcd);
  let count2 = 0;
  let count5 = 0;

  while (reducedDen % 2 === 0) {
    reducedDen /= 2;
    count2 += 1;
  }
  while (reducedDen % 5 === 0) {
    reducedDen /= 5;
    count5 += 1;
  }

  if (reducedDen !== 1) return false;
  return Math.max(count2, count5) <= places;
}

function gcdInt(a, b) {
  let x = Math.floor(Math.abs(a));
  let y = Math.floor(Math.abs(b));
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return Math.max(1, x);
}

function getEnabledOperationKeys() {
  if(state.reviewPractice?.length&&state.mode==='single')return ['review'];
  if (state.activity === "problemas") return window.NinjaProblems?.compatible(state.problemSettings, { mix: state.problemMix }).length ? ["problem"] : [];
  return Object.keys(state.operationSettings).filter((key) => state.operationSettings[key].enabled);
}

function buildMatchBadge(enabledKeys) {
  const modeText = state.mode === "single" ? "👤 Entrenamiento"
    : state.mode === "online" ? `🌐 Sala ${state.online?.code || ""}`
    : "⚔️ Batalla";
  return state.activity === "problemas" ? `${modeText} · 📖 Problemas` : `${modeText} · ${enabledKeys.length} operaciones activas`;
}

function repaintPlayers() {
  state.players.forEach((player) => {
    repaintPlayerInput(player.id);

    const scoreEl = document.getElementById(`score-${player.id}`);
    if (scoreEl) scoreEl.textContent = `Puntos: ${player.score}`;

    const scoreNinja = document.getElementById(`scoreNinja-${player.id}`);
    if (scoreNinja) {
      const pct = toPercent(player.score, SCORE_MIN, SCORE_MAX);
      scoreNinja.style.left = `${pct}%`;
    }

    const streakEl = document.getElementById(`streak-${player.id}`);
    if (streakEl) {
      const show = state.streaksEnabled && player.streak >= 2;
      streakEl.classList.toggle("hidden", !show);
      streakEl.textContent = `🔥 Racha x${player.streak}`;
    }

    const opEl = document.getElementById(`operation-${player.id}`);
    const op = state.operationsByPlayer.get(player.id);
    if (opEl && op) {
      opEl.closest('.player-panel').classList.toggle('reviewing-problem', Boolean(op.problem && op.solutionRevealed));
      opEl.classList.toggle("problem-operation", Boolean(op.problem));
      opEl.classList.toggle('challenge-operation', Boolean(op.challenge));
      opEl.classList.toggle('numeric-reasoning',Boolean(globalThis.NinjaReasoning&&Object.hasOwn(NinjaReasoning.defaults,op.kind)));
      opEl.classList.remove("pop");
      opEl.offsetHeight;
      opEl.classList.add("pop");
      const pad = document.getElementById(`numpad-${player.id}`);
      const choiceKey = op.choices ? JSON.stringify(op.choices) : '';
      if (pad && (pad.dataset.roots !== String(op.answerFormat==='roots') || pad.dataset.power !== String(op.answerFormat==='power') || pad.dataset.remainder !== String(op.answerFormat==='remainder') || pad.dataset.choiceKey !== choiceKey || pad.classList.contains('comparison-input') !== Boolean(op.comparison) || (!op.choices && pad.classList.contains('with-negative') !== Boolean(!op.comparison && (op.signedInput || state.activity !== 'problemas' && state.allowNegative))) || (!op.choices && Boolean(op.requiresFractionInput) && !pad.classList.contains('fraction-input')))) { pad.innerHTML = ''; buildNumpad(pad, player.id); pad.dataset.choiceKey = choiceKey; }
      opEl.innerHTML = op.problem ? renderProblem(op) : op.solutionRevealed && (op.conversion || op.explanation) ? operationSolutionHtml(op) : op.solutionRevealed
        ? op.answerFraction || op.explanation ? operationSolutionHtml(op) : op.html.replace("?", operationSolutionHtml(op))
        : op.html;
      opEl.title = op.solutionRevealed ? (op.expression || "") : "";
      if(globalThis.NinjaNotation){opEl.innerHTML=NinjaNotation.html(opEl.innerHTML,state);opEl.title=NinjaNotation.text(opEl.title,state);}
    }
    const solutionButton = refs.playersWrap.querySelector(`.solution-btn[data-player="${player.id}"]`);
    if (solutionButton) {
      solutionButton.textContent = op?.solutionRevealed ? "⏭️ Siguiente" : "💡 Ver solución";
      solutionButton.title = "Consultar la solución no suma puntos ni aciertos";
    }

    const decimalHintEl = document.getElementById(`decimalHint-${player.id}`);
    if (decimalHintEl) {
      const show = Boolean(op?.inputHint) || Boolean(op?.problem) || state.decimalsEnabled || Boolean(op?.answerFraction) || Boolean(op?.primeFactors) || Boolean(op?.comparison);
      decimalHintEl.classList.toggle("hidden", !show);
      decimalHintEl.textContent = op?.conversion ? `📏 Responde solo el número en ${op.conversion.to} · ${op.conversion.decimalPlaces ? `Máx. ${op.conversion.decimalPlaces} dec. · usa coma` : 'Sin decimales'}` : op?.problem?.family === 'porcentajes' ? `💯 ${op.problem.unit === '%' ? 'Porcentaje: solo el número, sin %' : 'Respuesta en euros'} · ${op.problem.decimalPlaces ? `Máx. ${op.problem.decimalPlaces} dec. · usa coma` : 'Sin decimales'}` : op?.problem ? op.answerFraction ? `🍰 Responde como 3/4 · ${op.problem.unit} · tecla F o :` : `📖 Respuesta en ${op.problem.unit}` : op?.primeFactors
        ? "🧩 Producto de primos: 2 x 2 x 3. Usa X o *."
        : op?.answerFraction
        ? "🍰 Responde como 3/4. Usa F o : para escribir /."
        : `🔢 Máx ${state.decimalPlaces} dec.`;
      if (op?.explanation) decimalHintEl.textContent = op.comparison ? '⚖️ Responde <, = o >' : op.kind === 'missing' ? '🧩 Escribe solo el número que falta' : op.kind === 'round' ? '🎯 Escribe el redondeo pedido, con coma si hace falta' : '🔢 Escribe el valor de la potencia';
      if (globalThis.NinjaExpansion?.families[op?.problem?.family]) decimalHintEl.textContent = `📖 Responde solo el número · ${op.problem.unit}`;
      if (op?.inputHint) decimalHintEl.textContent = op.inputHint;
      if (op?.choices) decimalHintEl.textContent = 'Elige una opción y pulsa enviar. Teclado: escribe su número.';
      else if (op?.requiresFractionInput && !op?.inputHint) decimalHintEl.textContent = 'Responde con una fracción. Se aceptan equivalentes. Tecla F o : para /.';
      else if (globalThis.NinjaLiteracyProblems?.labels[op?.problem?.family]) decimalHintEl.textContent = `📖 Responde solo el número${op.problem.unit ? ` en ${op.problem.unit}` : ''}${op.answerFraction?.denominator !== '1' ? ' · usa coma' : ''}`;
      if(globalThis.NinjaNotation)decimalHintEl.textContent=NinjaNotation.text(decimalHintEl.textContent,state);
    }
  });

  if(typeof updateProgressLabels==="function")updateProgressLabels();
  // Hints and labels affect the available height; fit after updating every panel.
  refs.playersWrap.querySelectorAll(".operation").forEach(fitOperationElement);
  requestAnimationFrame(() => refs.playersWrap.querySelectorAll(".operation").forEach(fitOperationElement));
  if (state.mode === "duel") updateDuelLeadBar();
}

function fitOperationElement(opEl) {
  if (!opEl) return;
  opEl.style.fontSize = "";
  const computed = window.getComputedStyle(opEl);
  let size = Number.parseFloat(computed.fontSize);
  if (!Number.isFinite(size)) return;

  const minSize = opEl.classList.contains("problem-operation") || opEl.classList.contains('challenge-operation') ? 11 : refs.body.classList.contains("game-running") ? 15 : 18;
  let attempts = 0;
  while (
    attempts < 18 &&
    size > minSize &&
    (opEl.scrollWidth > opEl.clientWidth || opEl.scrollHeight > opEl.clientHeight)
  ) {
    size -= 2;
    opEl.style.fontSize = `${size}px`;
    attempts += 1;
  }
}

function triggerStreakEffect(playerId) {
  const player = state.players.find((p) => p.id === playerId);
  if (!player || !state.streaksEnabled || player.streak < 2) return;

  const panel = refs.playersWrap.querySelector(`.player-panel[data-player-id="${playerId}"]`);
  if (!panel) return;

  const burst = document.createElement("div");
  burst.className = "streak-burst";
  burst.textContent = `🔥 x${player.streak}`;
  panel.appendChild(burst);
  setTimeout(() => burst.remove(), 720);
}

function updateDuelLeadBar() {
  if (state.players.length < 2) return;
  const diff = state.players[0].score - state.players[1].score;
  const pct = clamp(50 + (diff * 1.5), 0, 100);
  refs.duelNinja.style.left = `${pct}%`;
}

function repaintPlayerInput(playerId) {
  const player = state.players.find((p) => p.id === playerId);
  const answerEl = document.getElementById(`answer-${playerId}`);
  if (!player || !answerEl) return;
  answerEl.textContent = state.operationsByPlayer.get(playerId)?.answerFormat==='remainder' ? player.input.replace('/', ' R ') || '_' : player.input || "_";
  document.querySelectorAll(`#numpad-${playerId} .choice-btn`).forEach(button => button.setAttribute('aria-pressed', String(button.dataset.key === player.input)));
}

function flashPlayer(playerId, success) {
  const panel = refs.playersWrap.querySelector(`.player-panel[data-player-id="${playerId}"]`);
  if (!panel) return;

  panel.classList.remove("flash-ok", "flash-err");
  panel.offsetHeight;
  panel.classList.add(success ? "flash-ok" : "flash-err");

  if (!success) {
    const numpad = panel.querySelector(".numpad");
    if (numpad) {
      numpad.classList.remove("shake");
      numpad.offsetHeight;
      numpad.classList.add("shake");
    }
  }
}

async function finishGame() {
  if (state.finishing || state.roundCompleted) return;
  document.getElementById('hintDialog')?.close();
  state.finishing = true;
  const finishingSession = state.online;
  const finishingRound = finishingSession?.room?.rematchAt;
  state.isRunning = false;
  refs.body.classList.remove("game-running", "online-lobby-running");
  stopTimer();
  if (state.mode === "online" && state.online?.active) {
    state.online.completedRound = roundKey(state.online.room);
    const player = state.players[0];
    let finalUpdate;
    if (player) {
      finalUpdate = await updateOnlinePlayerProgress(player, {
        lastResult: "finished",
        isFinished: true,
        lastActionAt: Date.now()
      });
    }
    if (state.online !== finishingSession || state.online?.room?.rematchAt !== finishingRound) return;
    if(finalUpdate?.committed===false&&window.NinjaOnline?.enabled){
      const authoritative=await window.NinjaOnline.getRoom(state.online.code).catch(()=>null);
      if(state.online!==finishingSession||state.online?.room?.rematchAt!==finishingRound)return;
      if(authoritative?.status==='running'&&authoritative.seed===state.online.room?.seed&&!authoritative.players?.[state.online.playerId]?.isFinished){
        state.online.room=authoritative;state.online.completedRound=null;state.online.active=true;state.finishing=false;state.roundCompleted=false;
        launchGame(getEnabledOperationKeys(),Number(authoritative.durationSeconds||60));return;
      }
    }
    if (state.online.isHost && window.NinjaOnline?.enabled && state.endCondition === 'time') {
      await window.NinjaOnline.finishRoom(state.online.code).catch(() => {});
    }
    if (window.NinjaOnline?.enabled) {
      await wait(650);
      if (state.online !== finishingSession || state.online?.room?.rematchAt !== finishingRound) return;
      const latestRoom = await window.NinjaOnline.getRoom(state.online.code).catch(() => null);
      if (state.online !== finishingSession || state.online?.room?.rematchAt !== finishingRound) return;
      if (latestRoom && latestRoom.rematchAt !== finishingRound) return;
      if (latestRoom) state.online.room = latestRoom;
    }
    state.online.active = false;
  }
  stopTimer();
  stopEventSystem();
  playGong();

  refs.playersWrap.querySelectorAll("button").forEach((button) => {
    button.disabled = true;
  });

  saveResultsToHall();
  showResults();
  renderHallOfFame();
  state.roundCompleted = true; state.finishing = false;
  syncLearningControls();
}

function showResults() {
  syncLearningControls();
  refs.resultsScores.innerHTML = "";
  refs.resultsScores.classList.remove("teacher-podium-results");
  refs.resultsOverlay.querySelector(".results-card")?.classList.remove("teacher-results-card");
  const rematchBtn = document.getElementById("rematchBtn");
  if (rematchBtn) {
    rematchBtn.textContent = state.mode === "online" && state.online?.code && !state.online?.isHost
      ? "🏠 Salir de la sala"
      : "🔄 Revancha";
  }

  if (state.mode === "online") {
    const onlinePlayers = Object.entries(state.online?.room?.players || {}).map(([id, player]) => ({ id, ...player }));
    const scores = (onlinePlayers.length ? onlinePlayers : state.players)
      .map((player) => ({
        id: player.id,
        name: player.name || "Ninja",
        score: Number(player.score || 0),
        correctCount: Number(player.correctCount || 0),
        wrongCount: Number(player.wrongCount || 0),
        isSelf: String(player.id) === String(state.online?.playerId)
      }))
      .sort(compareMatchPlayers);

    scores.forEach((player, index) => {
      const row = document.createElement("div");
      row.className = `results-score-item ${player.isSelf ? "is-self" : ""}`;
      const medal = index === 0 ? "🏆" : index === 1 ? "🥈" : index === 2 ? "🥉" : "🥷";
      row.textContent = `${medal} ${index + 1}. ${player.isSelf ? "👉 " : ""}${player.name}: ${player.score} puntos · ✅ ${player.correctCount} · ❌ ${player.wrongCount}`;
      refs.resultsScores.appendChild(row);
    });

    refs.resultsTitle.textContent = "🌐 ¡PARTIDA ONLINE TERMINADA!";
    refs.resultsSubtitle.textContent = scores[0]
      ? `Ganador/a: ${scores[0].name}. Ranking completo de la sala.`
      : "Ranking sincronizado con la sala.";
  } else if (state.mode === "duel") {
    const scores = [...state.players].sort((a, b) => b.score - a.score);
    state.players.forEach((player) => {
      const row = document.createElement("div");
      row.className = "results-score-item";
      row.textContent = `${player.name}: ${player.score} puntos`;
      refs.resultsScores.appendChild(row);
    });
    if (scores[0].score === scores[1].score) {
      refs.resultsTitle.textContent = "🤝 ¡EMPATE ÉPICO!";
      refs.resultsSubtitle.textContent = "Duelo igualadísimo hasta el final.";
    } else {
      refs.resultsTitle.textContent = `🏆 ¡${scores[0].name.toUpperCase()} GANA!`;
      refs.resultsSubtitle.textContent = "Golpe final perfecto.";
    }
  } else {
    state.players.forEach((player) => {
      const row = document.createElement("div");
      row.className = "results-score-item";
      row.textContent = `${player.name}: ${player.score} puntos`;
      refs.resultsScores.appendChild(row);
    });
    refs.resultsTitle.textContent = "🎯 ¡COMBATE TERMINADO!";
    refs.resultsSubtitle.textContent = "Tu resultado ya está guardado en el Cuadro de los Grandes Maestros.";
    if(state.reviewPractice?.length){refs.resultsTitle.textContent='🎯 Repaso terminado';refs.resultsSubtitle.textContent='Esta práctica no modifica la clasificación ni guarda marcas.';}
  }

  if(typeof appendTeamResults==="function")appendTeamResults();
  if(state.examActive&&state.mode!=='teacher')refs.resultsSubtitle.textContent=(state.examEndedEarly?'Sin más preguntas distintas. ':'')+state.players.map(p=>p.name+': '+p.correctCount+' de '+p.resolvedCount+' aciertos').join(' · ');
  refs.resultsOverlay.classList.remove("hidden");
}

function saveResultsToHall() {
  if(state.reviewPractice?.length)return;
  const hall = readHall();
  const now = new Date();
  const modeLabel = state.mode === "single" ? "Entrenamiento"
    : state.mode === "online" ? "Batalla online"
    : "Batalla";
  const timeLabel = state.endCondition === 'time' ? formatSeconds(state.gameDuration) : state.endCondition === 'unlimited' ? 'Sin tiempo' : `${state.goalCount} ${state.endCondition === 'correct' ? 'aciertos' : 'preguntas'}`;

  state.players.forEach((player) => {
    hall.push({
      progressiveEnabled: Boolean(state.progressiveEnabled),
      activity: state.activity,
      name: player.name,
      score: player.score,
      mode: modeLabel,
      time: timeLabel,
      date: now.toLocaleDateString("es-ES"),
      timestamp: now.toISOString()
    });
  });

  writeHall(hall.slice(-200));
  const difficultyFilter=document.getElementById("hallProgressFilter");if(difficultyFilter)difficultyFilter.value=state.progressiveEnabled?"progressive":"fixed";
}

function readHall() {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_HALL) || "[]");
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function writeHall(items) {
  localStorage.setItem(STORAGE_HALL, JSON.stringify(items));
}

function applySavedPreferences() {
  const prefs = readPreferences();
  if (!prefs) return;
  if(globalThis.NinjaDynamics)Object.assign(state,globalThis.NinjaDynamics.options(prefs));
  state.endCondition = ['unlimited', 'questions', 'correct'].includes(prefs.endCondition) ? prefs.endCondition : 'time';
  state.goalCount = clamp(Math.trunc(Number(prefs.goalCount)) || 10, 1, 1000);
  state.activity = prefs.activity === "problemas" ? "problemas" : "calculo";
  state.problemMix = ["combinados", "mixto"].includes(prefs.problemMix) ? prefs.problemMix : "individuales";
  state.problemFont = prefs.problemFont === "ligada" ? "ligada" : "imprenta";
  if (prefs.problemSettings && window.NinjaProblems) state.problemSettings = window.NinjaProblems.normalize(prefs.problemSettings);

  if (["single", "duel", "online", "teacher"].includes(prefs.mode)) state.mode = prefs.mode;
  if (prefs.orientation === "vertical" || prefs.orientation === "face") state.orientation = prefs.orientation;
  if (typeof prefs.muted === "boolean") state.muted = prefs.muted;
  if (typeof prefs.streaksEnabled === "boolean") state.streaksEnabled = prefs.streaksEnabled;
  state.training=['exam','smart'].includes(prefs.training)?prefs.training:'normal';
  if (typeof prefs.decimalsEnabled === "boolean") state.decimalsEnabled = prefs.decimalsEnabled;
  if (typeof prefs.allowNegative === "boolean") state.allowNegative = prefs.allowNegative;
  if (typeof prefs.penalizeWrong === "boolean") state.penalizeWrong = prefs.penalizeWrong;
  if (["horizontal", "vertical", "mixed"].includes(prefs.displayMode)) state.displayMode = prefs.displayMode;
  if(globalThis.NinjaNotation)Object.assign(state,NinjaNotation.options(prefs));

  const parsedDecimalPlaces = Number(prefs.decimalPlaces);
  if (Number.isFinite(parsedDecimalPlaces)) {
    state.decimalPlaces = clamp(parsedDecimalPlaces, 1, 3);
  }

  const opSettings = prefs.operationSettings;
  if (opSettings && typeof opSettings === "object") {
    Object.keys(state.operationSettings).forEach((opKey) => {
      const saved = opSettings[opKey];
      if (!saved || typeof saved !== "object") return;

      Object.keys(state.operationSettings[opKey]).forEach((settingKey) => {
        const current = state.operationSettings[opKey][settingKey];
        if (typeof current === "boolean") {
          state.operationSettings[opKey][settingKey] = saved[settingKey] === true;
          return;
        }
        const next = Number(saved[settingKey]);
        if (!Number.isFinite(next)) return;
        state.operationSettings[opKey][settingKey] = sanitizeOpSettingValue(settingKey, next);
      });
    });
  }

  if (typeof prefs.player1Name === "string") refs.player1Input.value = truncateGraphemes(prefs.player1Name, 16);
  if (typeof prefs.player2Name === "string") refs.player2Input.value = truncateGraphemes(prefs.player2Name, 16);

  const timePreset = String(prefs.timePreset || "");
  if (["60", "120", "180", "custom"].includes(timePreset)) refs.timePresetSelect.value = timePreset;

  const customMinutes = Number(prefs.customMinutes);
  if (Number.isFinite(customMinutes)) refs.customMinInput.value = String(clamp(customMinutes, 0, 30));
  const customSeconds = Number(prefs.customSeconds);
  if (Number.isFinite(customSeconds)) refs.customSecInput.value = String(clamp(customSeconds, 0, 59));
}

function readPreferences() {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_PREFS) || "null");
    return data && typeof data === "object" ? data : null;
  } catch {
    return null;
  }
}

function savePreferences() {
  const prefs = {
    training:state.training,
    progressiveEnabled: state.progressiveEnabled, teamsEnabled: state.teamsEnabled, teamCount: state.teamCount, teamNames: state.teamNames,
    endCondition: state.endCondition, goalCount: state.goalCount,
    problemMix: state.problemMix,
    problemFont: state.problemFont,
    activity: state.activity,
    problemSettings: state.problemSettings,
    mode: state.mode,
    orientation: state.orientation,
    muted: state.muted,
    streaksEnabled: state.streaksEnabled,
    decimalsEnabled: state.decimalsEnabled,
    decimalPlaces: state.decimalPlaces,
    allowNegative: state.allowNegative,
    penalizeWrong: state.penalizeWrong,
    displayMode: state.displayMode,
    multiplicationSymbol: state.multiplicationSymbol, divisionSymbol: state.divisionSymbol,
    operationSettings: state.operationSettings,
    player1Name: refs.player1Input.value || "",
    player2Name: refs.player2Input.value || "",
    timePreset: refs.timePresetSelect.value,
    customMinutes: clamp(Number(refs.customMinInput.value), 0, 30),
    customSeconds: clamp(Number(refs.customSecInput.value), 0, 59)
  };

  localStorage.setItem(STORAGE_PREFS, JSON.stringify(prefs));
}

function sanitizeOpSettingValue(settingKey, value) {
  if(settingKey==='tablesMask')return NinjaPractice.mask(value);
  if(settingKey==='tableMode')return value===1?1:0;
  if(settingKey==='signedValues')return clamp(Math.trunc(value),0,1);
  if(settingKey==='divisibilityRule')return clamp(Math.trunc(value),0,9);
  if(settingKey==='scientificRange')return clamp(Math.trunc(value),1,9);
  if(settingKey==='negativeExponents')return clamp(Math.trunc(value),0,1);
  if (settingKey === 'spaceUnit') return clamp(Math.trunc(value), 0, 2);
  if (settingKey === 'challengeVariant') return clamp(Math.trunc(value), 0, 6);
  if (settingKey === 'angleType') return clamp(Math.trunc(value), 0, 4);
  if (settingKey === 'scalePower' || settingKey === 'inputPlaces') return clamp(Math.trunc(value), 0, 3);
  if (settingKey === 'orderCount') return clamp(Math.trunc(value), 3, 5);
  if (settingKey === 'orderDirection') return clamp(Math.trunc(value), 0, 1);
  if (settingKey === 'place') return clamp(Math.trunc(value), -3, 6);
  if (settingKey === 'operator') return clamp(Math.trunc(value), 0, 4);
  if (settingKey === 'variant') return clamp(Math.trunc(value), 0, 2);
  if (settingKey === 'exponentMax') return clamp(Math.trunc(value), 1, 6);
  if (settingKey === 'exponentDigits') return clamp(Math.trunc(value), 1, 3);
  if (settingKey === 'from' || settingKey === 'to') return clamp(value, 0, 7);
  if (settingKey === "maxDecimals") return clamp(value, 1, 3);
  return clamp(value, 1, 9);
}

function renderHallOfFame() {
  let hall = readHall();
  const progressive=document.getElementById("hallProgressFilter")?.value||"fixed";
  hall=hall.filter(r=>Boolean(r.progressiveEnabled)===(progressive==="progressive"));

  const modeFilter = refs.hallModeFilter.value;
  const timeFilter = refs.hallTimeFilter.value;
  const sortFilter = refs.hallSortFilter.value;

  if (modeFilter !== "all") {
    hall = hall.filter((r) => r.mode === modeFilter);
  }

  if (timeFilter !== "all") {
    const days = Number(timeFilter);
    const limit = Date.now() - (days * 24 * 60 * 60 * 1000);
    hall = hall.filter((r) => new Date(r.timestamp || r.date).getTime() >= limit);
  }

  if (sortFilter === "score_desc") {
    hall.sort((a, b) => b.score - a.score || new Date(b.timestamp || 0) - new Date(a.timestamp || 0));
  } else {
    hall.sort((a, b) => new Date(b.timestamp || 0) - new Date(a.timestamp || 0));
  }

  refs.hallBody.innerHTML = "";
  if (hall.length === 0) {
    refs.hallBody.innerHTML = "<tr><td colspan='6'>No hay registros para esos filtros.</td></tr>";
    return;
  }

  hall.slice(0, 20).forEach((row, index) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `<td>${index + 1}</td><td>${escapeHtml(row.name)}</td><td>${row.score}</td><td>${escapeHtml(row.mode)}${row.activity === "problemas" ? " · Problemas" : ""}</td><td>${escapeHtml(row.time)}</td><td>${escapeHtml(row.date)}</td>`;
    refs.hallBody.appendChild(tr);
  });
}

function clearHallOfFame() {
  const ok = confirm("¿Quieres borrar el Cuadro de los Grandes Maestros completo?");
  if (!ok) return;
  writeHall([]);
  renderHallOfFame();
}

function goHome() {
  if(state.reviewReturnSettings){Object.assign(state,state.reviewReturnSettings);state.reviewReturnSettings=null;state.reviewPractice=null;state.reviewPracticeIndex=0;}
  ["roundPauseDialog","teamsDialog","classroomDialog"].forEach(id=>document.getElementById(id)?.close());
  captureLearningRound();
  if (state.online?.isHost && state.online.room?.status === 'running' && window.NinjaOnline?.enabled) {
    const closing = state.online;
    window.NinjaOnline.finishRoom(closing.code).then(() => wait(250)).then(() => window.NinjaOnline.getRoom(closing.code)).then(room => { if (room) NinjaLearning.capture(closing.code, room, closing.config || {}); }).catch(() => {});
  }
  stopTimer();
  stopEventSystem();
  detachOnlineSession();
  state.isRunning = false;
  refs.body.classList.remove("game-running");
  refs.resultsOverlay.classList.add("hidden");
  refs.arenaScreen.classList.add("hidden");
  refs.arenaScreen.classList.remove("teacher-mode");
  updateFloatingRoomCode(null);
  refs.teacherDashboard.classList.add("hidden");
  updateTeacherCreatePanel(false);
  refs.playersWrap.classList.remove("hidden");
  refs.dojoScreen.classList.remove("hidden");
  hideOnlineHostLobby();
  syncLearningControls();
}

function updateTimerStyles() {
  updatePanelTimersDisplay();
}

function isRoundPaused(){return Boolean(state.online?.room?.status==="running"&&Number(state.online.room.pausedAt)>0);}
function stopTimer() {
  if (state.timerId) {
    clearInterval(state.timerId);
    state.timerId = null;
  }
}

function getCorrectPoints(operation) {
  const base = getBasePoints(operation);
  if (state.activeEvent === "double_points") return base * 2;
  if (state.activeEvent === "mega_bonus") return base + 20;
  return base;
}

function getWrongPenalty() {
  if (!state.penalizeWrong) return 0;
  if (state.activeEvent === "no_penalty") return 0;
  if (state.activeEvent === "double_penalty") return 10;
  return 5;
}

function getBasePoints(operation) {
  const base=['combinedAdv','fractionCombined','signedCombinedAdv','signedPowersCombined','powerCombinedAdv','quadraticEquation'].includes(operation?.kind)?20:10;
  return base*(1+Math.max(0,Math.min(2,(operation?.progressTier||1)-1))/2);
}

function applyWrongOutcome(player) {
  if (state.penalizeWrong && state.activeEvent === "fail_reset") {
    player.score = 0;
    return;
  }
  player.score = Math.max(0, player.score - getWrongPenalty());
}

function scheduleNextEvent() {
  if (!state.isRunning || !state.streaksEnabled || state.progressiveEnabled) return;
  const delay = randomInt(7000, 15000);
  state.eventStartTimeoutId = setTimeout(() => {
    triggerRandomEvent();
  }, delay);
}

function triggerRandomEvent() {
  if (!state.isRunning || !state.streaksEnabled || state.activeEvent || state.eventRolling) {
    scheduleNextEvent();
    return;
  }

  const eventType = randomFrom(state.endCondition === 'time' ? EVENT_POOL : EVENT_POOL.filter(k => k !== 'plus_time'));
  spinRouletteAndApply(eventType);
}

function spinRouletteAndApply(eventType) {
  if (reducedMotionRequested()) {
    refs.eventRoulette.classList.add("hidden");
    state.eventRolling = false;
    playRouletteStop();
    applyEventByType(eventType);
    return;
  }
  state.eventRolling = true;
  placeRouletteForMode();
  refs.eventRoulette.classList.remove("fade-out");
  refs.eventRoulette.classList.remove("hidden");
  refs.rouletteLabel.textContent = "Sorteando...";
  refs.wheelCenter.textContent = "🎰";
  refs.rouletteWheel.style.transition = "none";
  refs.rouletteWheel.style.transform = "rotate(0deg)";
  refs.rouletteWheel.offsetHeight;
  refs.rouletteWheel.style.transition = "transform 1.55s cubic-bezier(0.11, 0.76, 0.12, 1)";

  const eventIndex = EVENT_POOL.indexOf(eventType);
  const slice = 360 / EVENT_POOL.length;
  const target = (360 * 6) + (360 - (eventIndex * slice + (slice / 2)));
  refs.rouletteWheel.style.transform = `rotate(${target}deg)`;
  startRouletteTickSound();

  let idx = 0;
  const previewId = setInterval(() => {
    const currentType = EVENT_POOL[idx % EVENT_POOL.length];
    refs.wheelCenter.textContent = eventIcon(currentType);
    refs.rouletteLabel.textContent = eventShortLabel(currentType);
    idx += 1;
  }, 90);

  setTimeout(() => {
    clearInterval(previewId);
    stopRouletteTickSound();
    playRouletteStop();
    applyEventByType(eventType);
    state.eventRolling = false;
    setTimeout(() => refs.eventRoulette.classList.add("fade-out"), 850);
    setTimeout(() => refs.eventRoulette.classList.add("hidden"), 1250);
  }, 1300);
}

function applyEventByType(eventType) {
  refs.wheelCenter.textContent = eventIcon(eventType);
  refs.rouletteLabel.textContent = eventShortLabel(eventType);

  if (eventType === "plus_time") {
    state.timeLeft += 10;
    updateTimerStyles();
    showEventBanner("⏱️ ¡Evento! +10 segundos de tiempo");
    state.eventEndTimeoutId = setTimeout(() => {
      clearInlineEvents();
      scheduleNextEvent();
    }, 2200);
    return;
  }

  state.activeEvent = eventType;

  if (eventType === "double_points") {
    showEventBanner("🎉 ¡Evento! x2 puntos por acierto (8s)");
  } else if (eventType === "no_penalty") {
    showEventBanner("🛡️ ¡Evento! Fallos sin penalización (8s)");
  } else if (eventType === "mega_bonus") {
    showEventBanner("💥 ¡Evento! Mega golpe: +30 por acierto (8s)");
  } else if (eventType === "vertical_only") {
    showEventBanner("🧮 ¡Evento! Operaciones en vertical (8s)");
    refreshOperationDisplays();
  } else if (eventType === "double_penalty") {
    showEventBanner("😵 ¡Evento trampa! Fallo = -10 puntos (8s)");
  } else if (eventType === "fail_reset") {
    showEventBanner("☠️ ¡Evento trampa! Si fallas, puntos a 0 (8s)");
  }

  state.eventEndTimeoutId = setTimeout(() => {
    const ended = state.activeEvent;
    state.activeEvent = null;
    clearInlineEvents();
    if (ended === "vertical_only") refreshOperationDisplays();
    scheduleNextEvent();
  }, 8000);
}

function eventIcon(type) {
  if (type === "double_points") return "🎉";
  if (type === "no_penalty") return "🛡️";
  if (type === "plus_time") return "⏱️";
  if (type === "mega_bonus") return "💥";
  if (type === "vertical_only") return "🧮";
  if (type === "double_penalty") return "😵";
  return "☠️";
}

function eventShortLabel(type) {
  if (type === "double_points") return "x2 puntos";
  if (type === "no_penalty") return "Sin penalización";
  if (type === "plus_time") return "+10s";
  if (type === "mega_bonus") return "+30";
  if (type === "vertical_only") return "Solo vertical";
  if (type === "double_penalty") return "Fallo -10";
  return "Fallo = 0";
}

function stopEventSystem() {
  if (state.eventStartTimeoutId) {
    clearTimeout(state.eventStartTimeoutId);
    state.eventStartTimeoutId = null;
  }
  if (state.eventEndTimeoutId) {
    clearTimeout(state.eventEndTimeoutId);
    state.eventEndTimeoutId = null;
  }
  stopRouletteTickSound();
  state.eventRolling = false;
  state.activeEvent = null;
  clearInlineEvents();
  refs.eventRoulette.classList.remove("fade-out");
  refs.eventRoulette.classList.add("hidden");
  refs.rouletteWheel.style.transition = "none";
  refs.rouletteWheel.style.transform = "rotate(0deg)";
  refs.wheelCenter.textContent = "🎰";
  refs.rouletteLabel.textContent = "Evento";
}

function showEventBanner(text) {
  showInlineEvents(text);
}

function startRouletteTickSound() {
  if (state.muted) return;
  stopRouletteTickSound();
  state.eventRouletteTickId = setInterval(() => {
    tone(940, 0.05, "triangle", 0.018, 0);
  }, 95);
}

function stopRouletteTickSound() {
  if (state.eventRouletteTickId) {
    clearInterval(state.eventRouletteTickId);
    state.eventRouletteTickId = null;
  }
}

function getEffectiveDisplayMode() {
  if (state.activeEvent === "vertical_only") return "vertical";
  return state.displayMode;
}

function refreshOperationDisplays() {
  state.operationsByPlayer.forEach((op, playerId) => {
    const base = {
      kind: op.kind,
      a: op.a,
      b: op.b,
      answer: op.answer,
      expression: op.expression,
      htmlExpression: op.htmlExpression,
      signature: op.signature,
      answerFraction: op.answerFraction,
      answerDisplay: op.answerDisplay,
      conversion: op.conversion,
      unsimplifiedAnswer: op.unsimplifiedAnswer,
      primeFactors: op.primeFactors,
      solutionRevealed: op.solutionRevealed,
      problem: op.problem,
      answerExact: op.answerExact,
      comparison: op.comparison,
      answerSymbol: op.answerSymbol,
      explanation: op.explanation,
      challenge: op.challenge, challengeHint: op.challengeHint, diagram: op.diagram, signedInput: op.signedInput,
      choices: op.choices, answerLabel: op.answerLabel,
      progressTier: op.progressTier,
      inputHint: op.inputHint, answerFormat: op.answerFormat, requiresFractionInput: op.requiresFractionInput, data: op.data,
      followUp: op.followUp,
      hintStage: op.hintStage,
      missed:op.missed,
      skillKind: op.skillKind,
      parentOperationIndex: op.parentOperationIndex
    };
    const decorated = decorateOperation(base);
    state.operationsByPlayer.set(playerId, decorated);
  });
  repaintPlayers();
}

function safeName(value, fallback) {
  const text = String(value || "").trim();
  return truncateGraphemes(text || fallback, 24);
}

function truncateGraphemes(value, maxLength) {
  return Array.from(String(value || "")).slice(0, maxLength).join("");
}

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function formatSeconds(total) {
  const min = Math.floor(total / 60);
  const sec = total % 60;
  return `${min}:${String(sec).padStart(2, "0")}`;
}

function toPercent(value, min, max) {
  const clamped = clamp(value, min, max);
  return ((clamped - min) / (max - min)) * 100;
}

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomFrom(list) {
  return list[Math.floor(Math.random() * list.length)];
}

function clamp(value, min, max) {
  if (!Number.isFinite(value)) return min;
  return Math.max(min, Math.min(max, value));
}

function parsePlayerInput(text) {
  if (typeof text !== "string") return NaN;
  if (!/^-?\d+(?:[,.]\d+|\/\d+)?$/.test(text)) return NaN;
  if (text.includes("/")) {
    const [n, d] = text.split("/").map(Number);
    return d !== 0 ? n / d : NaN;
  }
  const normalized = text.replace(",", ".");
  return Number(normalized);
}

function isCorrectOperationAnswer(text, operation) {
  if (operation.exactValue) operation = {...operation,answerFraction:operation.exactValue};
  if(operation.answerFormat==='roots')return NinjaSecondary.correctRoots(text,operation);
  if(operation.answerFormat==='power'&&String(text).includes('^')){const match=String(text).match(/^(\d+)\^(-?\d+)$/);return Boolean(match&&BigInt(match[1])===BigInt(operation.data.base)&&BigInt(match[2])===BigInt(operation.data.e));}
  if(operation.answerFormat==='power'&&!operation.answerFraction)return false;
  if(operation.answerFormat==='remainder'){
    const match=String(text).trim().match(/^(\d+)\s*(?:\/|[rR])\s*(\d+)$/);if(!match)return false;
    const q=BigInt(match[1]),r=BigInt(match[2]),d=BigInt(operation.data.d);
    return r<d && q*d+r===BigInt(operation.data.n);
  }
  if (operation.answerFormat === 'fraction' && !/^\d+\/\d+$/.test(text)) return false;
  if (operation.answerFormat === 'decimal' && text.includes('/')) return false;
  if (operation.comparison) return text === operation.answerSymbol;
  if (operation.answerExact && !operation.answerFraction) return /^\d+$/.test(text) && BigInt(text) === BigInt(operation.answerExact);
  if (operation.primeFactors) return isCorrectPrimeFactorization(text, operation.answer);
  if (!operation.answerFraction) return isCorrectAnswer(parsePlayerInput(text), operation.answer);
  if (!/^-?\d+(?:[,.]\d+|\/\d+)?$/.test(text)) return false;
  let numerator, denominator;
  if (text.includes("/")) [numerator, denominator] = text.split("/");
  else {
    const parts = text.replace(",", ".").split(".");
    numerator = parts.join("");
    denominator = "1" + "0".repeat(parts[1]?.length || 0);
  }
  if (BigInt(denominator) === 0n) return false;
  return BigInt(numerator) * BigInt(operation.answerFraction.denominator)
    === BigInt(operation.answerFraction.numerator) * BigInt(denominator);
}

function isCorrectAnswer(input, answer) {
  return input === answer;
}

function roundTo(value, places) {
  const factor = 10 ** places;
  return Math.round(value * factor) / factor;
}

function numericSignature(value) {
  return Number.isInteger(value) ? String(value) : roundTo(value, 3).toFixed(3);
}

function formatNumberForDisplay(value) {
  if (Number.isInteger(value)) return String(value);
  const places = state.decimalsEnabled ? state.decimalPlaces : 2;
  const text = state.decimalsEnabled
    ? roundTo(value, places).toFixed(places)
    : roundTo(value, places).toFixed(places).replace(/0+$/, "").replace(/\.$/, "");
  return text.replace(".", DECIMAL_SEPARATOR);
}

function setActiveByData(selector, key, value) {
  document.querySelectorAll(selector).forEach((button) => {
    button.classList.toggle("active", button.dataset[key] === value);
  });
}

function escapeHtml(text) {
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function initAudio() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  if (audioCtx.state === "suspended") audioCtx.resume();
}

function playGong() {
  if (state.muted) return;
  tone(220, 0.4, "sine", 0.1, 0);
  tone(120, 0.6, "sine", 0.12, 0.06);
}

function playSwoosh() {
  if (state.muted) return;
  toneSweep(900, 180, 0.08, "triangle", 0.03);
}

function playTick() {
  if (state.muted) return;
  tone(760, 0.05, "triangle", 0.03, 0);
}

function playStartCountdownTick(value) {
  if (state.muted) return;
  const urgency = value <= 2;
  const base = urgency ? 980 : 740;
  tone(base, 0.07, "triangle", urgency ? 0.06 : 0.045, 0);
  tone(base + 180, 0.05, "sine", urgency ? 0.05 : 0.035, 0.03);
}

function playStartCountdownFinal() {
  if (state.muted) return;
  tone(190, 0.2, "sawtooth", 0.08, 0);
  tone(120, 0.28, "sine", 0.1, 0.04);
  tone(720, 0.08, "triangle", 0.05, 0.09);
}

function pulseCountdownNumber() {
  refs.countdownNumber.classList.remove("vibe");
  refs.countdownNumber.offsetHeight;
  refs.countdownNumber.classList.add("vibe");
}

function reducedMotionRequested() {
  return document.body?.dataset?.reducedMotion === "true" ||
    (typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches);
}

function vibrateDevice(pattern) {
  if (reducedMotionRequested()) return;
  if (!("vibrate" in navigator)) return;
  navigator.vibrate(pattern);
}

function playFinalCountdownTick(secondsLeft) {
  if (state.muted) return;
  const urgent = secondsLeft <= 3;
  tone(urgent ? 1220 : 980, 0.08, "square", urgent ? 0.06 : 0.045, 0);
  tone(urgent ? 840 : 700, 0.07, "triangle", urgent ? 0.05 : 0.03, 0.04);
}

function playSuccess() {
  if (state.muted) return;
  tone(860, 0.09, "sine", 0.06, 0);
  tone(1120, 0.11, "sine", 0.06, 0.07);
}

function playFail() {
  if (state.muted) return;
  tone(180, 0.15, "square", 0.05, 0);
  tone(140, 0.2, "square", 0.06, 0.1);
}

function playSkip() {
  if (state.muted) return;
  tone(420, 0.07, "triangle", 0.035, 0);
  tone(300, 0.08, "triangle", 0.03, 0.05);
}

function playRouletteStop() {
  if (state.muted) return;
  tone(520, 0.06, "sine", 0.04, 0);
  tone(760, 0.08, "sine", 0.05, 0.05);
}

function tone(freq, duration, type, gain, delay) {
  if (!audioCtx) return;
  const now = audioCtx.currentTime + delay;
  const osc = audioCtx.createOscillator();
  const amp = audioCtx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  amp.gain.setValueAtTime(0, now);
  amp.gain.linearRampToValueAtTime(gain, now + 0.01);
  amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(amp);
  amp.connect(audioCtx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

function toneSweep(startFreq, endFreq, duration, type, gain) {
  if (!audioCtx) return;
  const now = audioCtx.currentTime;
  const osc = audioCtx.createOscillator();
  const amp = audioCtx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(startFreq, now);
  osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
  amp.gain.setValueAtTime(gain, now);
  amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(amp);
  amp.connect(audioCtx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}
