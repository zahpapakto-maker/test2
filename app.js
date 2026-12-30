import {
  STATE_LORE,
  BUNKER_FLOORS,
  CHARTER_CHAPTERS,
  DISPATCH_METRICS,
  DISPATCH_CASES,
  NOTEBOOK_ENTRIES,
  RADIO_SIGNALS,
  POPULATION_DATA,
  BUNKER_SYSTEMS,
  MINISTRIES,
  FACTIONS,
  CLASSIFIED_FILES,
  HACK_WORD_POOL,
  SECRET_RADIO_SIGNAL,
  VALENTINE_NOTE,
  OVERLOAD_EFFECTS,
  SURFACE_DOSSIER,
  OVERLOAD_ENDINGS,
  DISPATCH_CRISIS_ENDINGS,
  DISPATCH_COMPROMISES
} from "./data.js";
import { CrtShaderOverlay } from "./shaders.js";
import { DeskScene3D, BunkerMap3D } from "./scene3d.js";
import { ShelterSimulator } from "./shelter.js";
import { ReactorConsole, REALISTIC_SCENARIOS } from "./reactor.js";
import { ResidentRoster, getResidentsByMapRoom, renderPortraitSVG } from "./residents.js";

const ALL_RADIO_SIGNALS = [...RADIO_SIGNALS, SECRET_RADIO_SIGNAL];
const HAZARD_CLASSES = Object.values(OVERLOAD_EFFECTS).map((e) => e.fxClass);

const BASE_THEMES = [
  { id: "green", label: "ЛЮМИНОФОР: ЗЕЛЁНЫЙ" },
  { id: "amber", label: "ЛЮМИНОФОР: ЯНТАРЬ" },
  { id: "white", label: "ЛЮМИНОФОР: АРХИВ" }
];
const VALENTINE_THEME = { id: "valentine", label: "ЛЮМИНОФОР: D4C" };

const state = {
  agentName: "",
  userRole: sessionStorage.getItem("ful_user_role") || "observer",
  isValentine: false,
  activeView: null,
  activeTab: "lore",
  activeFaction: 0,
  activeFloorFilter: "ALL",
  activeRoomId: (BUNKER_FLOORS[1] || BUNKER_FLOORS[0]).rooms[0].id,
  activeCharterIndex: 0,
  activeNoteId: NOTEBOOK_ENTRIES[0].id,
  themeIndex: 0,
  soundEnabled: true,
  ambientEnabled: true,
  musicEnabled: false,
  lampOn: true,
  isStamped: false,
  bootedOnce: false,
  exploded: false,
  classifiedUnlocked: sessionStorage.getItem("ful_classified_ok") === "1",
  foundSignals: new Set(JSON.parse(sessionStorage.getItem("ful_signals") || "[]")),
  radioFreq: 95.0,
  radioMod: 50,
  radioAnimId: null,
  radioPhase: 0,
  activeHazardIds: [],
  expeditionActive: false,
  dispatchIdx: 0,
  dispatchMetrics: {},
  dispatchLastDelta: null,
  dispatchDecided: null,
  dispatchHistory: [],
  hack: {
    rows: [],
    words: [],
    target: "",
    attempts: 4,
    locked: false,
    usedWords: new Set(),
    usedBrackets: new Set(),
    logs: []
  }
};

const $ = (id) => document.getElementById(id);

function isValentineName(name) {
  return /андрей\s+валентайн|andrey\s+valentine/i.test(name.trim());
}

function getAvailableThemes() {
  return state.isValentine ? [...BASE_THEMES, VALENTINE_THEME] : BASE_THEMES;
}

function getCurrentTheme() {
  const list = getAvailableThemes();
  return list[state.themeIndex % list.length];
}

function resetDispatchState() {
  state.dispatchIdx = 0;
  state.dispatchMetrics = {};
  DISPATCH_METRICS.forEach((m) => { state.dispatchMetrics[m.id] = m.initial; });
  state.dispatchLastDelta = null;
  state.dispatchDecided = null;
  state.dispatchHistory = [];
}

resetDispatchState();

class BunkerAudio {
  constructor() {
    this.ctx = null;
    this.noiseBuffer = null;
    this.ambientNodes = null;
    this.musicNodes = null;
    this.musicTimer = null;
    this.musicStep = 0;
    this.radioStatic = null;
    this.radioMusicTimer = null;
    this.radioMusicStep = 0;
    this.radioActiveSigId = null;
    this.radioStrength = 0;
  }

  ensure() {
    if (!this.ctx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) this.ctx = new Ctx();
    }
    if (this.ctx && this.ctx.state === "suspended") this.ctx.resume();
    if (this.ctx && !this.noiseBuffer) {
      const len = this.ctx.sampleRate * 2;
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      this.noiseBuffer = buf;
    }
    return this.ctx;
  }

  startAmbient() {
    if (!state.soundEnabled || !state.ambientEnabled || this.ambientNodes) return;
    const ctx = this.ensure();
    if (!ctx) return;

    const humOsc = ctx.createOscillator();
    humOsc.type = "sine";
    humOsc.frequency.value = 52;
    const humGain = ctx.createGain();
    humGain.gain.value = 0.02;

    const ventSrc = ctx.createBufferSource();
    ventSrc.buffer = this.noiseBuffer;
    ventSrc.loop = true;

    const ventFilter = ctx.createBiquadFilter();
    ventFilter.type = "lowpass";
    ventFilter.frequency.value = 185;

    const ventGain = ctx.createGain();
    ventGain.gain.value = 0.024;

    humOsc.connect(humGain).connect(ctx.destination);
    ventSrc.connect(ventFilter).connect(ventGain).connect(ctx.destination);
    humOsc.start();
    ventSrc.start();
    this.ambientNodes = { humOsc, ventSrc };
  }

  stopAmbient() {
    if (!this.ambientNodes) return;
    try {
      this.ambientNodes.humOsc.stop();
      this.ambientNodes.ventSrc.stop();
    } catch (_) {}
    this.ambientNodes = null;
  }

  startMusic() {
    if (!state.soundEnabled || !state.musicEnabled || this.musicTimer) return;
    const ctx = this.ensure();
    if (!ctx) return;

    const droneA = ctx.createOscillator();
    const droneB = ctx.createOscillator();
    droneA.type = "sine";
    droneB.type = "triangle";
    droneA.frequency.value = 55;
    droneB.frequency.value = 55.4;

    const droneFilter = ctx.createBiquadFilter();
    droneFilter.type = "lowpass";
    droneFilter.frequency.value = 135;

    const droneGain = ctx.createGain();
    droneGain.gain.value = 0.026;

    droneA.connect(droneFilter);
    droneB.connect(droneFilter);
    droneFilter.connect(droneGain).connect(ctx.destination);
    droneA.start();
    droneB.start();
    this.musicNodes = { droneA, droneB };

    const progressions = [
      [110.0, 164.81, 220.0, 261.63],
      [98.0, 146.83, 196.0, 233.08],
      [87.31, 130.81, 174.61, 220.0],
      [82.41, 123.47, 164.81, 196.0]
    ];

    const triggerPad = () => {
      if (!state.soundEnabled || !state.musicEnabled) return;
      const c = this.ensure();
      if (!c) return;
      const now = c.currentTime;
      const chord = progressions[this.musicStep % progressions.length];
      this.musicStep += 1;

      const filter = c.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(190, now);
      filter.frequency.linearRampToValueAtTime(460, now + 2.2);
      filter.frequency.exponentialRampToValueAtTime(170, now + 5.2);
      filter.connect(c.destination);

      chord.forEach((freq, idx) => {
        const osc = c.createOscillator();
        const gain = c.createGain();
        osc.type = idx === 0 ? "triangle" : "sine";
        osc.frequency.value = freq;
        osc.detune.value = (idx % 2 ? 1 : -1) * 4;
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(idx === 0 ? 0.026 : 0.013, now + 1.6);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 5.3);
        osc.connect(gain).connect(filter);
        osc.start(now);
        osc.stop(now + 5.4);
      });

      if (this.musicStep % 2 === 0) {
        const ping = c.createOscillator();
        const pGain = c.createGain();
        const pFilt = c.createBiquadFilter();
        pFilt.type = "bandpass";
        pFilt.frequency.value = 640;
        pFilt.Q.value = 4;
        ping.type = "sine";
        ping.frequency.value = chord[chord.length - 1] * 2;
        pGain.gain.setValueAtTime(0.0001, now + 1.8);
        pGain.gain.linearRampToValueAtTime(0.012, now + 1.9);
        pGain.gain.exponentialRampToValueAtTime(0.0001, now + 3.7);
        ping.connect(pFilt).connect(pGain).connect(c.destination);
        ping.start(now + 1.8);
        ping.stop(now + 3.8);
      }
    };

    triggerPad();
    this.musicTimer = setInterval(triggerPad, 4400);
  }

  stopMusic() {
    if (this.musicNodes) {
      try {
        this.musicNodes.droneA.stop();
        this.musicNodes.droneB.stop();
      } catch (_) {}
      this.musicNodes = null;
    }
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  startRadioNoise() {
    if (!state.soundEnabled || this.radioStatic) return;
    const ctx = this.ensure();
    if (!ctx) return;

    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 1150;
    filter.Q.value = 0.85;

    const noiseGain = ctx.createGain();
    noiseGain.gain.value = 0.038;

    const musicBus = ctx.createGain();
    musicBus.gain.value = 0.0;
    const musicFilter = ctx.createBiquadFilter();
    musicFilter.type = "bandpass";
    musicFilter.frequency.value = 950;
    musicFilter.Q.value = 0.7;

    src.connect(filter).connect(noiseGain).connect(ctx.destination);
    musicBus.connect(musicFilter).connect(ctx.destination);
    src.start();

    this.radioStatic = { src, noiseGain, musicBus };
    this._startRadioStationLoop();
  }

  _startRadioStationLoop() {
    if (this.radioMusicTimer) clearInterval(this.radioMusicTimer);
    const stationScales = {
      sig1: { wave: "triangle", notes: [110, 110, 130.81, 98, 110, 146.83], tempo: 0.34, bass: 55 },
      sig2: { wave: "sine", notes: [261.63, 329.63, 392.0, 440.0, 392.0, 329.63], tempo: 0.28, bass: 130.81 },
      sig3: { wave: "triangle", notes: [146.83, 174.61, 220.0, 174.61, 164.81, 146.83], tempo: 0.42, bass: 73.42 },
      sig4: { wave: "sine", notes: [196.0, 233.08, 293.66, 349.23, 293.66, 220.0], tempo: 0.48, bass: 98.0 },
      sig5: { wave: "sine", notes: [293.66, 369.99, 440.0, 493.88, 440.0, 329.63], tempo: 0.32, bass: 146.83 }
    };

    this.radioMusicTimer = setInterval(() => {
      if (!this.radioStatic || !state.soundEnabled || this.radioStrength < 22) return;
      const ctx = this.ensure();
      if (!ctx) return;
      const pat = stationScales[this.radioActiveSigId] || stationScales.sig1;
      const now = ctx.currentTime;
      const note = pat.notes[this.radioMusicStep % pat.notes.length];
      this.radioMusicStep += 1;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = pat.wave;
      osc.frequency.value = note;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.055, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + pat.tempo);
      osc.connect(gain).connect(this.radioStatic.musicBus);
      osc.start(now);
      osc.stop(now + pat.tempo + 0.03);

      if (this.radioMusicStep % 2 === 1) {
        const sub = ctx.createOscillator();
        const sGain = ctx.createGain();
        sub.type = "sine";
        sub.frequency.value = pat.bass;
        sGain.gain.setValueAtTime(0.0001, now);
        sGain.gain.linearRampToValueAtTime(0.045, now + 0.05);
        sGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.46);
        sub.connect(sGain).connect(this.radioStatic.musicBus);
        sub.start(now);
        sub.stop(now + 0.48);
      }
    }, 360);
  }

  updateRadioClarity(strengthPct, signalId) {
    this.radioStrength = strengthPct;
    this.radioActiveSigId = signalId || null;
    if (!this.radioStatic || !this.ctx) return;
    const c = strengthPct / 100;
    const now = this.ctx.currentTime;
    this.radioStatic.noiseGain.gain.setTargetAtTime(0.044 * (1 - c * 0.85), now, 0.07);
    this.radioStatic.musicBus.gain.setTargetAtTime(c > 0.22 ? (c - 0.18) * 0.9 : 0, now, 0.08);
  }

  stopRadioNoise() {
    if (this.radioMusicTimer) {
      clearInterval(this.radioMusicTimer);
      this.radioMusicTimer = null;
    }
    if (!this.radioStatic) return;
    try {
      this.radioStatic.src.stop();
    } catch (_) {}
    this.radioStatic = null;
  }

  playRelay(pitch = 1750, vol = 0.09) {
    if (!state.soundEnabled) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;

    const click = ctx.createBufferSource();
    click.buffer = this.noiseBuffer;
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = pitch;
    bp.Q.value = 2.6;
    const cGain = ctx.createGain();
    cGain.gain.setValueAtTime(vol, now);
    cGain.gain.exponentialRampToValueAtTime(0.001, now + 0.014);
    click.connect(bp).connect(cGain).connect(ctx.destination);
    click.start(now, Math.random() * 1.4, 0.018);

    const thud = ctx.createOscillator();
    const tGain = ctx.createGain();
    thud.type = "sine";
    thud.frequency.setValueAtTime(145, now);
    thud.frequency.exponentialRampToValueAtTime(70, now + 0.02);
    tGain.gain.setValueAtTime(vol * 0.45, now);
    tGain.gain.exponentialRampToValueAtTime(0.001, now + 0.022);
    thud.connect(tGain).connect(ctx.destination);
    thud.start(now);
    thud.stop(now + 0.024);
  }

  playSwitch() {
    this.playRelay(1500, 0.11);
    setTimeout(() => this.playRelay(2100, 0.07), 18);
  }

  playConfirm() {
    if (!state.soundEnabled) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    [440, 587.33].forEach((f, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.value = f;
      g.gain.setValueAtTime(0.0001, now + i * 0.06);
      g.gain.linearRampToValueAtTime(0.045, now + i * 0.06 + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.06 + 0.18);
      osc.connect(g).connect(ctx.destination);
      osc.start(now + i * 0.06);
      osc.stop(now + i * 0.06 + 0.2);
    });
  }

  playError() {
    if (!state.soundEnabled) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(165, now);
    osc.frequency.exponentialRampToValueAtTime(92, now + 0.14);
    g.gain.setValueAtTime(0.08, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(g).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.17);
  }

  playAlarm() {
    if (!state.soundEnabled) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    [308, 315].forEach((freq) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.048, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.36);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.38);
    });
  }

  playSip() {
    if (!state.soundEnabled) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    const clink = ctx.createOscillator();
    const g = ctx.createGain();
    clink.type = "sine";
    clink.frequency.setValueAtTime(980, now + 0.22);
    clink.frequency.exponentialRampToValueAtTime(760, now + 0.29);
    g.gain.setValueAtTime(0.0001, now + 0.22);
    g.gain.linearRampToValueAtTime(0.04, now + 0.23);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.31);
    clink.connect(g).connect(ctx.destination);
    clink.start(now + 0.22);
    clink.stop(now + 0.33);
  }

  playClack() {
    this.playRelay(2200, 0.09);
  }

  playExplosion() {
    if (!state.soundEnabled) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;

    const sub = ctx.createOscillator();
    const subGain = ctx.createGain();
    sub.type = "triangle";
    sub.frequency.setValueAtTime(110, now);
    sub.frequency.exponentialRampToValueAtTime(20, now + 1.45);
    subGain.gain.setValueAtTime(0.55, now);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + 1.5);
    sub.connect(subGain).connect(ctx.destination);
    sub.start(now);
    sub.stop(now + 1.55);

    const noise = ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(820, now);
    lp.frequency.exponentialRampToValueAtTime(130, now + 1.45);
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.52, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 1.55);
    noise.connect(lp).connect(nGain).connect(ctx.destination);
    noise.start(now, 0, 1.6);

    for (let k = 0; k < 12; k++) {
      const t = now + 0.45 + Math.random() * 1.35;
      const gSrc = ctx.createBufferSource();
      gSrc.buffer = this.noiseBuffer;
      const gBp = ctx.createBiquadFilter();
      gBp.type = "bandpass";
      gBp.frequency.value = 2600 + Math.random() * 900;
      gBp.Q.value = 5;
      const gGain = ctx.createGain();
      gGain.gain.setValueAtTime(0.055, t);
      gGain.gain.exponentialRampToValueAtTime(0.001, t + 0.01);
      gSrc.connect(gBp).connect(gGain).connect(ctx.destination);
      gSrc.start(t, Math.random(), 0.014);
    }
  }

  playStamp() {
    if (!state.soundEnabled) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(125, now);
    osc.frequency.exponentialRampToValueAtTime(34, now + 0.11);
    gain.gain.setValueAtTime(0.42, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.14);

    const noise = ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 480;
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.28, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
    noise.connect(filter).connect(nGain).connect(ctx.destination);
    noise.start(now, Math.random(), 0.07);
  }

  playPaper() {
    if (!state.soundEnabled) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 1450;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
    src.connect(filter).connect(gain).connect(ctx.destination);
    src.start(now, Math.random(), 0.07);
  }
}

const audio = new BunkerAudio();

const gateScreen = $("gate-screen");
const deskScreen = $("desk-screen");
const desk3dMount = $("desk-3d-mount");
const paperSheet = $("paper-sheet");
const nameInput = $("agent-name");
const liveSignature = $("live-signature");
const stampDropzone = $("stamp-dropzone");
const stampImprint = $("stamp-imprint");
const draggableStamp = $("draggable-stamp");
const stampDock = $("stamp-dock");
const gateStatus = $("gate-status");
const bootOverlay = $("boot-overlay");
const bootLog = $("boot-log");
const valentineToast = $("valentine-toast");

const deskUserChip = $("desk-user-chip");
const deskClock = $("desk-clock");
const deskMusicBtn = $("desk-music-btn");
const deskLampBtn = $("desk-lamp-btn");
const deskAmbientBtn = $("desk-ambient-btn");
const deskSoundBtn = $("desk-sound-btn");
const deskExitBtn = $("desk-exit-btn");
const deskHoverPrompt = $("desk-hover-prompt");
const deskOmegaStatus = $("desk-omega-status");
const deskSignalsStatus = $("desk-signals-status");
const deskReactorStatus = $("desk-reactor-status");
const deskDispatchStatus = $("desk-dispatch-status");
const deskShelterStatus = $("desk-shelter-status");

const terminalView = $("terminal-view");
const shelterView = $("shelter-view");
const reactorView = $("reactor-view");
const dispatchesView = $("dispatches-view");
const charterView = $("charter-view");
const notebookView = $("notebook-view");
const radioView = $("radio-view");
const ALL_VIEWS = [terminalView, shelterView, reactorView, dispatchesView, charterView, notebookView, radioView];

const userBadge = $("user-badge");
const termClock = $("term-clock");
const themeToggle = $("theme-toggle");
const soundToggle = $("sound-toggle");
const factionNav = $("faction-nav");
const dossierContent = $("dossier-content");

const mapFloorBtns = $("map-floor-btns");
const mapInspectBtn = $("map-inspect-btn");
const mapLabelsBtn = $("map-labels-btn");
const mapAutoRotateBtn = $("map-autorotate-btn");
const mapResetCamBtn = $("map-resetcam-btn");
const bunker3dMount = $("bunker-3d-mount");
const mapRoomPills = $("map-room-pills");
const mapRoomDossier = $("map-room-dossier");

const freqSlider = $("freq-slider");
const modSlider = $("mod-slider");
const radioLockBtn = $("radio-lock-btn");
const radioCanvas = $("radio-canvas");
const radioFreqReadout = $("radio-freq-readout");
const radioModReadout = $("radio-mod-readout");
const radioStrengthReadout = $("radio-strength-readout");
const radioHint = $("radio-hint");
const radioFoundNum = $("radio-found-num");
const radioLogList = $("radio-log-list");
const nbUserNote = $("nb-user-note");
const nbSaveHint = $("nb-save-hint");

const explosionOverlay = $("explosion-overlay");
const explosionFlash = $("explosion-flash");
const explosionCard = $("explosion-card");
const explosionReason = $("explosion-reason");

const crtShader = new CrtShaderOverlay($("crt-glsl-canvas"));
let deskScene = null;
let bunkerMap3D = null;
let shelterSim = null;
let reactorConsole = null;
let residentRoster = null;
let shelterSlotsCache = [];
let shelterSeasonCache = "normal";
let deskToastTimer = null;

function showDeskToast(text) {
  let el = $("desk-toast");
  if (!el) {
    el = document.createElement("div");
    el.id = "desk-toast";
    el.className = "desk-toast";
    document.body.appendChild(el);
  }
  el.textContent = text;
  el.classList.remove("hidden");
  if (deskToastTimer) clearTimeout(deskToastTimer);
  deskToastTimer = setTimeout(() => el.classList.add("hidden"), 3200);
}

function setupRolePicker() {
  if ($("role-picker") || !stampDropzone || !stampDropzone.parentElement) return;
  const picker = document.createElement("div");
  picker.id = "role-picker";
  picker.className = "role-picker";
  picker.innerHTML = `
    <button type="button" class="role-opt ${state.userRole === "observer" ? "is-selected" : ""}" data-role="observer">
      <strong>РЕЖИМ НАБЛЮДАТЕЛЯ</strong>
      <span>Свободный просмотр 3D-бункера, жителей, архивов, реактора и стройки без давления смены.</span>
    </button>
    <button type="button" class="role-opt ${state.userRole === "worker" ? "is-selected" : ""}" data-role="worker">
      <strong>РАБОТНИК РЕАКТОРА</strong>
      <span>Сюжетная рабочая смена: холодный пуск, пылевая буря, расширение ГРК-01 и ликвидация ЧП.</span>
    </button>`;
  stampDropzone.parentElement.insertBefore(picker, stampDropzone);

  picker.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-role]");
    if (!btn || state.isStamped) return;
    state.userRole = btn.dataset.role;
    sessionStorage.setItem("ful_user_role", state.userRole);
    audio.playSwitch();
    picker.querySelectorAll(".role-opt").forEach((b) =>
      b.classList.toggle("is-selected", b.dataset.role === state.userRole)
    );
  });
}

function getWorkerShiftObjective() {
  const doneReactor = new Set(JSON.parse(sessionStorage.getItem("ful_reactor_done_v2") || "[]"));
  const builtCount = shelterSlotsCache.filter((s) => s.state === "built").length;

  if (!doneReactor.has("cold_start")) {
    return {
      step: "1/4",
      text: "СМЕНА РАБОТНИКА: откройте Щит реактора и выполните «1. Холодный пуск» (синхронизация 50 Гц).",
      action: "reactor",
      btn: "К РЕАКТОРУ"
    };
  }
  if (!doneReactor.has("dust_storm")) {
    return {
      step: "2/4",
      text: "СМЕНА РАБОТНИКА: стабилизируйте энергоузел в режиме «3. Пылевая буря».",
      action: "reactor",
      btn: "К РЕАКТОРУ"
    };
  }
  if (builtCount < 1) {
    return {
      step: "3/4",
      text: "СМЕНА РАБОТНИКА: в пульте ГРК-01 расчистите завал и постройте 1 модуль (он появится на 3D-карте).",
      action: "shelter",
      btn: "В ПУЛЬТ ГРК-01"
    };
  }
  if (!doneReactor.has("well_surge") && !doneReactor.has("rad_leak")) {
    return {
      step: "4/4",
      text: "СМЕНА РАБОТНИКА: ликвидируйте аварию «5. Гидроудар -5» или «7. Течь 1-го контура».",
      action: "reactor",
      btn: "К АВАРИИ"
    };
  }
  return {
    step: "ГОТОВО",
    text: "СМЕНА РАБОТНИКА РЕАКТОРА ВЫПОЛНЕНА! Все системы ГРК-01 работают в штатном режиме.",
    done: true
  };
}

function renderWorkerShiftBar() {
  let bar = $("worker-shift-bar");
  if (state.userRole !== "worker" || deskScreen.classList.contains("hidden")) {
    if (bar) bar.classList.add("hidden");
    return;
  }
  if (!bar) {
    bar = document.createElement("div");
    bar.id = "worker-shift-bar";
    bar.className = "worker-shift-bar";
    document.body.appendChild(bar);
  }
  const obj = getWorkerShiftObjective();
  bar.classList.remove("hidden");
  bar.classList.toggle("is-done", Boolean(obj.done));
  bar.innerHTML = `
    <strong>[${obj.step}]</strong>
    <span>${obj.text}</span>
    ${obj.action ? `<button type="button" data-shift-go="${obj.action}">${obj.btn}</button>` : ""}`;
  bar.querySelector("[data-shift-go]")?.addEventListener("click", () => {
    audio.playSwitch();
    openView(obj.action);
  });
}

function openResidentDossier(npcId, shelterFilter = "ALL") {
  state.activeTab = "population";
  openView("terminal");
  if (residentRoster) residentRoster.focusResident(npcId, shelterFilter);
}

function openMapRoomFromShelter(roomId, floorId) {
  state.activeFloorFilter = floorId || "ALL";
  state.activeRoomId = roomId;
  state.activeTab = "map";
  openView("terminal");
}

function ensureCompromiseButton() {
  const row = document.querySelector(".stamp-action-row");
  if (!row) return null;
  row.classList.add("has-three");
  let btn = $("dispatch-compromise-btn");
  if (!btn) {
    btn = document.createElement("button");
    btn.id = "dispatch-compromise-btn";
    btn.type = "button";
    btn.className = "decision-stamp stamp-compromise";
    btn.textContent = "КОМПРОМИСС";
    const rejectBtn = $("dispatch-reject-btn");
    row.insertBefore(btn, rejectBtn);
    btn.addEventListener("click", () => decideDispatch("compromise"));
  }
  return btn;
}

function applyCurrentTheme() {
  const cur = getCurrentTheme();
  if (cur.id === "green") document.documentElement.removeAttribute("data-theme");
  else document.documentElement.setAttribute("data-theme", cur.id);
  themeToggle.textContent = cur.label;
  crtShader.setTheme(cur.id);
  if (deskScene) deskScene.setPhosphorTheme(cur.id);
  if (bunkerMap3D) bunkerMap3D.setTheme(cur.id);
}

function updateStampVisualForName(rawName) {
  const isVal = isValentineName(rawName);
  stampImprint.classList.toggle("is-valentine", isVal);
  $("gate-clearance-label").textContent = isVal
    ? "ПРОТОКОЛ: ПРЕДСЕДАТЕЛЬ // D4C"
    : "ДОПУСК «А» / ПРЕЕМСТВЕННОСТЬ";
  $("stamp-svg-top").textContent = isVal ? "ПРОТОКОЛ ПЕРВОЙ САЛФЕТКИ" : "ФЕДЕРАЛЬНОЕ УПРАВЛЕНИЕ";
  $("stamp-svg-bot").textContent = isVal ? "★ ПРЕДСЕДАТЕЛЬ ★" : "★ ЛАРВИНИЯ ★";
  $("stamp-svg-mid1").textContent = isVal ? "D4C" : "ДОПУСК";
  $("stamp-svg-mid2").textContent = isVal ? "ПОЛНОМОЧИЯ" : "ГРК-01";
}

function syncHudButtons() {
  deskMusicBtn.textContent = state.musicEnabled ? "МУЗЫКА: ВКЛ" : "МУЗЫКА: ВЫКЛ";
  deskLampBtn.textContent = state.lampOn ? "ЛАМПА: ВКЛ" : "ЛАМПА: ВЫКЛ";
  deskAmbientBtn.textContent = state.ambientEnabled ? "ГУЛ: ВКЛ" : "ГУЛ: ВЫКЛ";
  deskSoundBtn.textContent = state.soundEnabled ? "ЗВУК: ВКЛ" : "ЗВУК: ВЫКЛ";
  soundToggle.textContent = state.soundEnabled ? "ДИНАМИК: ВКЛ" : "ДИНАМИК: ВЫКЛ";
}

function updateDeskProgress() {
  const roleTag = state.userRole === "worker" ? "РАБОТНИК" : "НАБЛЮДАТЕЛЬ";
  deskUserChip.textContent = state.isValentine
    ? `ПРЕДСЕДАТЕЛЬ: ${state.agentName.toUpperCase()} [D4C]`
    : `${roleTag}: ${state.agentName.toUpperCase()}`;
  deskOmegaStatus.textContent = state.classifiedUnlocked ? "ОТКРЫТ" : "ЗАКРЫТ";
  deskSignalsStatus.textContent = `${state.foundSignals.size}/${ALL_RADIO_SIGNALS.length}`;
  const doneReactor = JSON.parse(sessionStorage.getItem("ful_reactor_done_v2") || "[]");
  deskReactorStatus.textContent = `${doneReactor.length}/${REALISTIC_SCENARIOS.length}`;
  deskDispatchStatus.textContent = `${state.dispatchHistory.length}/${DISPATCH_CASES.length}`;
  if (shelterSim) {
    const sum = shelterSim.getSummary();
    deskShelterStatus.textContent = `Ц.${sum.cycle} (${sum.avg}%)`;
  }
}

function returnStampToDock() {
  draggableStamp.classList.remove("is-dragging", "is-slamming");
  draggableStamp.style.position = "";
  draggableStamp.style.left = "";
  draggableStamp.style.top = "";
  stampDock.prepend(draggableStamp);
}

function isOverDropzone(x, y) {
  const rect = stampDropzone.getBoundingClientRect();
  return x >= rect.left - 22 && x <= rect.right + 22 && y >= rect.top - 22 && y <= rect.bottom + 22;
}

function executeStampSequence(agentName) {
  if (state.isStamped) return;
  state.isStamped = true;
  nameInput.disabled = true;
  updateStampVisualForName(agentName);

  const rect = stampDropzone.getBoundingClientRect();
  if (draggableStamp.parentElement !== document.body) {
    document.body.appendChild(draggableStamp);
    draggableStamp.style.position = "fixed";
  }
  draggableStamp.classList.remove("is-dragging");
  draggableStamp.classList.add("is-slamming");
  draggableStamp.style.left = `${rect.left + rect.width / 2 - draggableStamp.offsetWidth / 2}px`;
  draggableStamp.style.top = `${rect.top + rect.height / 2 - draggableStamp.offsetHeight / 2 - 10}px`;

  setTimeout(() => {
    audio.playStamp();
    stampDropzone.classList.remove("is-over");
    stampDropzone.classList.add("is-stamped");
    paperSheet.classList.remove("sheet-shake");
    void paperSheet.offsetWidth;
    paperSheet.classList.add("sheet-shake");
    gateStatus.textContent = isValentineName(agentName)
      ? "ОСОБАЯ ПЕЧАТЬ ПРИНЯТА. ОТКРЫТ ДОСТУП ПРЕДСЕДАТЕЛЯ..."
      : state.userRole === "worker"
        ? "СМЕНА РАБОТНИКА РЕАКТОРА ПОДТВЕРЖДЕНА. ВХОД В ГРК-01..."
        : "ПЕЧАТЬ ПРИНЯТА. ВХОД В КАБИНЕТ УЧЁТА ГРК-01...";
    gateStatus.className = "gate-status is-ok";
    sessionStorage.setItem("ful_agent_name", agentName);
  }, 85);

  setTimeout(returnStampToDock, 440);
  setTimeout(() => enterDesk(agentName), 860);
}

function validateAndStamp() {
  const cleanName = nameInput.value.trim();
  if (!cleanName) {
    audio.playError();
    returnStampToDock();
    nameInput.classList.remove("input-error");
    void nameInput.offsetWidth;
    nameInput.classList.add("input-error");
    gateStatus.textContent = "ОТКАЗ: сначала впишите ФИО в бланк, затем ставьте печать.";
    gateStatus.className = "gate-status is-error";
    nameInput.focus();
    return;
  }
  executeStampSequence(cleanName);
}

let dragState = null;

draggableStamp.addEventListener("pointerdown", (event) => {
  if (state.isStamped) return;
  event.preventDefault();
  audio.ensure();
  const rect = draggableStamp.getBoundingClientRect();
  dragState = { pointerId: event.pointerId, offsetX: event.clientX - rect.left, offsetY: event.clientY - rect.top };
  document.body.appendChild(draggableStamp);
  draggableStamp.style.position = "fixed";
  draggableStamp.style.left = `${rect.left}px`;
  draggableStamp.style.top = `${rect.top}px`;
  draggableStamp.classList.add("is-dragging");
  draggableStamp.setPointerCapture(event.pointerId);
});

draggableStamp.addEventListener("pointermove", (event) => {
  if (!dragState || event.pointerId !== dragState.pointerId) return;
  const x = event.clientX - dragState.offsetX;
  const y = event.clientY - dragState.offsetY;
  draggableStamp.style.left = `${x}px`;
  draggableStamp.style.top = `${y}px`;
  stampDropzone.classList.toggle("is-over", isOverDropzone(x + draggableStamp.offsetWidth / 2, y + draggableStamp.offsetHeight * 0.72));
});

function finishDrag(event) {
  if (!dragState || event.pointerId !== dragState.pointerId) return;
  const rect = draggableStamp.getBoundingClientRect();
  const dropped = isOverDropzone(rect.left + rect.width / 2, rect.top + rect.height * 0.72);
  stampDropzone.classList.remove("is-over");
  dragState = null;
  if (!dropped) {
    audio.playError();
    returnStampToDock();
    return;
  }
  validateAndStamp();
}

draggableStamp.addEventListener("pointerup", finishDrag);
draggableStamp.addEventListener("pointercancel", finishDrag);
stampDropzone.addEventListener("click", () => { if (!state.isStamped) validateAndStamp(); });
draggableStamp.addEventListener("keydown", (e) => {
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    validateAndStamp();
  }
});

nameInput.addEventListener("input", () => {
  const val = nameInput.value.trim();
  liveSignature.textContent = val || "\u00A0";
  updateStampVisualForName(val);
  if (val) {
    nameInput.classList.remove("input-error");
    gateStatus.textContent = isValentineName(val)
      ? "Обнаружен Председатель Госсовета. Ставьте печать для активации D4C."
      : "Бланк заполнен. Выберите режим и перетащите печать на «М. П.».";
    gateStatus.className = "gate-status";
  }
});

function toggleLamp() {
  state.lampOn = !state.lampOn;
  audio.playSwitch();
  if (deskScene) deskScene.setLamp(state.lampOn);
  syncHudButtons();
}

function showValentineBanner() {
  valentineToast.classList.remove("hidden");
  setTimeout(() => valentineToast.classList.add("hidden"), 5200);
}

function clearOverloadBodyFx() {
  document.body.classList.remove(...HAZARD_CLASSES);
  state.activeHazardIds = [];
  if (deskScene) deskScene.setEmergencyMode(false);
  if (bunkerMap3D) {
    bunkerMap3D.setOverloadAlert(false);
    bunkerMap3D.setOverloadHazards([]);
  }
}

function applyHazardBodyFx(ids) {
  document.body.classList.remove(...HAZARD_CLASSES);
  ids.forEach((id) => {
    const ov = OVERLOAD_EFFECTS[id];
    if (ov && ov.fxClass) document.body.classList.add(ov.fxClass);
  });
}

function triggerReactorEnding(endingKey, customReason = null) {
  if (state.exploded) return;
  state.exploded = true;
  audio.stopMusic();
  audio.playExplosion();

  const end = OVERLOAD_ENDINGS[endingKey] || OVERLOAD_ENDINGS.core;
  const tagEl = explosionCard.querySelector(".exp-tag");
  const titleEl = explosionCard.querySelector("h2");
  const stats = explosionCard.querySelectorAll(".exp-stats span");
  if (tagEl) tagEl.textContent = end.tag;
  if (titleEl) titleEl.textContent = end.title;
  explosionReason.textContent = customReason || end.reason;
  if (stats[0]) stats[0].textContent = end.stat1;
  if (stats[1]) stats[1].textContent = end.stat2;

  explosionCard.classList.add("hidden");
  explosionFlash.classList.remove("boom");
  explosionOverlay.classList.remove("hidden", "is-shaking");
  void explosionOverlay.offsetWidth;
  explosionOverlay.classList.add("is-shaking");
  explosionFlash.classList.add("boom");

  setTimeout(() => {
    explosionCard.classList.remove("hidden");
  }, 1150);
}

$("explosion-reboot-btn").addEventListener("click", () => {
  state.exploded = false;
  audio.playConfirm();
  clearOverloadBodyFx();
  explosionOverlay.classList.add("hidden");
  explosionOverlay.classList.remove("is-shaking");
  explosionFlash.classList.remove("boom");
  if (state.musicEnabled && state.soundEnabled) audio.startMusic();
  if (reactorConsole) {
    reactorConsole._loadScenario(reactorConsole.scenarioIdx);
    if (state.activeView === "reactor") reactorConsole.start();
  }
});

function enterDesk(agentName) {
  state.agentName = agentName;
  state.isValentine = isValentineName(agentName);

  if (state.isValentine) {
    state.classifiedUnlocked = true;
    sessionStorage.setItem("ful_classified_ok", "1");
    state.themeIndex = 3;
    showValentineBanner();
  } else if (state.themeIndex >= BASE_THEMES.length) {
    state.themeIndex = 0;
  }

  userBadge.textContent = state.isValentine
    ? `ПРЕДСЕДАТЕЛЬ: ${agentName.toUpperCase()} [D4C]`
    : `СЕССИЯ: ${agentName.toUpperCase()}`;

  gateScreen.classList.add("hidden");
  deskScreen.classList.remove("hidden");

  if (!shelterSim) {
    shelterSim = new ShelterSimulator($("shelter-mount"), {
      isValentineMode: state.isValentine,
      onSound(kind) {
        if (kind === "collect" || kind === "upgrade") audio.playConfirm();
        else if (kind === "alarm") audio.playAlarm();
        else if (kind === "error") audio.playError();
        else audio.playSwitch();
      },
      onExpeditionChange(active) {
        state.expeditionActive = active;
        if (bunkerMap3D) bunkerMap3D.setExpeditionActive(active);
      },
      onSlotsChange(slots) {
        shelterSlotsCache = slots;
        if (bunkerMap3D) bunkerMap3D.setShelterSlots(slots);
        renderWorkerShiftBar();
      },
      onOpenResident(npcId, roomId) {
        openResidentDossier(npcId, roomId || "ALL");
      },
      onOpenMapRoom(roomId, floorId) {
        openMapRoomFromShelter(roomId, floorId);
      },
      onUpdateProgress(sum) {
        state.expeditionActive = sum.hasExpedition;
        shelterSeasonCache = sum.seasonId || "normal";
        if (bunkerMap3D) bunkerMap3D.setSurfaceSeason(shelterSeasonCache);
        deskShelterStatus.textContent = `Ц.${sum.cycle} (${sum.avg}%)`;
      }
    });
    const sum = shelterSim.getSummary();
    state.expeditionActive = sum.hasExpedition;
    shelterSeasonCache = sum.seasonId || "normal";
    shelterSlotsCache = shelterSim.getSlots();
  } else {
    shelterSim.setValentineMode(state.isValentine);
    shelterSlotsCache = shelterSim.getSlots();
  }

  if (!deskScene) {
    deskScene = new DeskScene3D(desk3dMount, {
      onHover(text, isTarget) {
        deskHoverPrompt.textContent = text;
        deskHoverPrompt.classList.toggle("is-target", isTarget);
      },
      onToggleLamp: toggleLamp,
      onDeskProp(prop) {
        if (prop === "mug") {
          audio.playSip();
          showDeskToast("КОФЕЙНЫЙ ПЕРЕРЫВ // КОНЦЕНТРАЦИЯ НА СМЕНЕ ВОССТАНОВЛЕНА");
        } else if (prop === "plate") {
          audio.playClack();
          const hazards = state.activeHazardIds.length;
          const sum = shelterSim ? shelterSim.getSummary() : { cycle: 1, avg: 78 };
          showDeskToast(
            hazards > 0
              ? `СВОДКА ГРК-01: АКТИВНЫХ АВАРИЙ РЕАКТОРА — ${hazards} // ЦИКЛ ${sum.cycle}`
              : `СВОДКА ГРК-01: ШЛЮЗ ГЕРМЕТИЧЕН // СТАБИЛЬНОСТЬ ${sum.avg}% // ЦИКЛ ${sum.cycle}`
          );
        }
      },
      onSelect(action) {
        if (action === "terminal") openTerminalWithBoot();
        else openView(action);
      }
    });
  }

  deskScene.setValentineMode(state.isValentine);
  deskScene.setLamp(state.lampOn);
  applyCurrentTheme();
  updateDeskProgress();
  renderWorkerShiftBar();
  syncHudButtons();
  deskScene.resetCamera();
  deskScene.start();
  audio.startAmbient();
}

function stopViewBackgroundTasks() {
  if (state.radioAnimId) {
    cancelAnimationFrame(state.radioAnimId);
    state.radioAnimId = null;
  }
  audio.stopRadioNoise();
  crtShader.stop();
  if (bunkerMap3D) bunkerMap3D.stop();
  if (shelterSim) shelterSim.stop();
  if (reactorConsole) reactorConsole.stop();
}

function closeAllViews() {
  stopViewBackgroundTasks();
  ALL_VIEWS.forEach((v) => v.classList.add("hidden"));
  state.activeView = null;
  updateDeskProgress();
  renderWorkerShiftBar();
  if (deskScene) {
    deskScene.resetCamera();
    deskScene.start();
  }
}

function openTerminalWithBoot() {
  if (state.bootedOnce) {
    openView("terminal");
    return;
  }
  state.bootedOnce = true;
  bootOverlay.classList.remove("hidden");
  bootLog.textContent = "";

  const lines = [
    "LARVINIA-OS v4.6 // ЗАПУСК ТЕРМИНАЛА ЛРВ-57",
    "ИНИЦИАЛИЗАЦИЯ GLSL КИНЕСКОПА .................. [OK]",
    state.isValentine
      ? `ОСОБЫЙ ДОПУСК: ${state.agentName.toUpperCase()} // ПРОТОКОЛ D4C`
      : `ПОЛЬЗОВАТЕЛЬ: ${state.agentName.toUpperCase()}`,
    "ЗАГРУЗКА 3D-БУНКЕРА И КАРТОТЕКИ ЖИТЕЛЕЙ ....... [OK]",
    "ПЕРЕХОД В РАБОЧИЙ РЕЖИМ..."
  ];

  let idx = 0;
  const timer = setInterval(() => {
    bootLog.textContent += (idx > 0 ? "\n" : "") + lines[idx];
    audio.playRelay(1400 + idx * 140, 0.07);
    idx += 1;
    if (idx >= lines.length) {
      clearInterval(timer);
      setTimeout(() => {
        bootOverlay.classList.add("hidden");
        openView("terminal");
      }, 260);
    }
  }, 145);
}

function syncActiveTabUI(tabId) {
  document.querySelectorAll(".tab-btn").forEach((btn) => btn.classList.toggle("active", btn.dataset.tab === tabId));
  document.querySelectorAll(".tab-panel").forEach((panel) => panel.classList.toggle("active", panel.id === `tab-${tabId}`));
}

function openView(name) {
  stopViewBackgroundTasks();
  if (deskScene) deskScene.stop();
  ALL_VIEWS.forEach((v) => v.classList.add("hidden"));
  state.activeView = name;

  if (name === "terminal") {
    audio.playSwitch();
    renderLoreTab();
    renderFactionNav();
    renderFactionDossier(state.activeFaction);
    renderPopulationTab();
    renderMinistriesTab();
    renderClassifiedTab();
    syncActiveTabUI(state.activeTab);
    terminalView.classList.remove("hidden");
    crtShader.setTheme(getCurrentTheme().id);
    crtShader.start();
    if (state.activeTab === "map") activateBunkerMap3D();
  } else if (name === "shelter") {
    audio.playSwitch();
    shelterView.classList.remove("hidden");
    if (shelterSim) {
      shelterSim.setValentineMode(state.isValentine);
      shelterSim.start();
    }
  } else if (name === "reactor") {
    audio.playSwitch();
    reactorView.classList.remove("hidden");
    const hw = reactorView.querySelector(".reactor-hardware");
    if (!reactorConsole && hw) {
      hw.innerHTML = `
        <div class="radio-top-strip">
          <span>ЩИТ ЭНЕРГОУЗЛА ГРК-01 // 42 ОРГАНА УПРАВЛЕНИЯ И КАРТА ПОВРЕЖДЕНИЙ</span>
          <button type="button" class="hw-btn hw-btn-back" data-close-view>НАЗАД НА СТОЛ</button>
        </div>
        <div id="rc-mount"></div>`;
      hw.querySelector("[data-close-view]")?.addEventListener("click", () => {
        audio.playRelay(1300, 0.08);
        closeAllViews();
      });
      reactorConsole = new ReactorConsole(hw.querySelector("#rc-mount"), {
        onSound(kind) {
          if (kind === "confirm") audio.playConfirm();
          else if (kind === "alarm") audio.playAlarm();
          else if (kind === "error") audio.playError();
          else audio.playSwitch();
        },
        onHazardsChange(ids, alertOn) {
          state.activeHazardIds = ids;
          applyHazardBodyFx(ids);
          if (deskScene) deskScene.setEmergencyMode(alertOn);
          if (bunkerMap3D) {
            bunkerMap3D.setOverloadAlert(alertOn);
            bunkerMap3D.setOverloadHazards(ids);
          }
        },
        onEnding(endingKey, reason) {
          triggerReactorEnding(endingKey, reason);
        },
        onCommit(doneCount, totalCount) {
          deskReactorStatus.textContent = `${doneCount}/${totalCount}`;
          renderWorkerShiftBar();
        }
      });
    }
    reactorConsole?.start();
  } else if (name === "dispatches") {
    audio.playPaper();
    ensureCompromiseButton();
    renderDispatchesView();
    dispatchesView.classList.remove("hidden");
  } else if (name === "charter") {
    audio.playPaper();
    renderCharter();
    charterView.classList.remove("hidden");
  } else if (name === "notebook") {
    audio.playPaper();
    renderNotebook();
    notebookView.classList.remove("hidden");
  } else if (name === "radio") {
    audio.playSwitch();
    renderRadioLog();
    const closest = getClosestSignal(state.radioFreq, state.radioMod);
    radioView.classList.remove("hidden");
    audio.startRadioNoise();
    audio.updateRadioClarity(closest.strength, closest.signal?.id);
    updateRadioReadout();
    startRadioScope();
  }
}

document.querySelectorAll("[data-open]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const target = btn.dataset.open;
    if (deskScene) deskScene.focusAndOpen(target);
    else if (target === "terminal") openTerminalWithBoot();
    else openView(target);
  });
});

document.querySelectorAll("[data-close-view]").forEach((btn) => {
  btn.addEventListener("click", () => {
    audio.playRelay(1300, 0.08);
    closeAllViews();
  });
});

function getCompromiseChoice(item) {
  const delta = {};
  DISPATCH_METRICS.forEach((m) => {
    const a = item.approve.delta[m.id] || 0;
    const r = item.reject.delta[m.id] || 0;
    const val = Math.round((a + r) * 0.45);
    if (val !== 0) delta[m.id] = val;
  });
  if (Object.keys(delta).length === 0) {
    delta.stability = 2;
    delta.resources = -2;
  }
  return {
    delta,
    text: DISPATCH_COMPROMISES[item.code] || "Принято компромиссное распоряжение с ограниченным выделением ресурсов."
  };
}

function renderDispatchesView() {
  const compBtn = ensureCompromiseButton();
  const metricsBar = $("dispatch-metrics-bar");
  const cardArea = $("dispatch-card-area");
  const approveBtn = $("dispatch-approve-btn");
  const rejectBtn = $("dispatch-reject-btn");
  const nextBtn = $("dispatch-next-btn");
  const histEl = $("dispatch-history-list");

  $("dispatch-counter").textContent = `${Math.min(state.dispatchHistory.length, DISPATCH_CASES.length)}/${DISPATCH_CASES.length}`;

  metricsBar.innerHTML = DISPATCH_METRICS.map((m) => {
    const val = state.dispatchMetrics[m.id];
    const delta = state.dispatchLastDelta ? state.dispatchLastDelta[m.id] || 0 : 0;
    const deltaHtml = delta !== 0 ? `<span class="metric-delta ${delta > 0 ? "pos" : "neg"}">${delta > 0 ? "+" : ""}${delta}</span>` : "";
    const fillCls = val <= 25 ? "is-low" : val >= 75 ? "is-high" : "";
    return `
      <div class="metric-pill">
        <div class="metric-pill-head"><span>${m.label}</span><strong>${val}${deltaHtml}</strong></div>
        <div class="metric-bar"><div class="metric-fill ${fillCls}" style="width:${val}%"></div></div>
      </div>`;
  }).join("");

  const collapsed = Object.entries(state.dispatchMetrics).find(([, v]) => v <= 0);
  if (collapsed || state.dispatchIdx >= DISPATCH_CASES.length) {
    approveBtn.disabled = true;
    rejectBtn.disabled = true;
    if (compBtn) compBtn.disabled = true;
    nextBtn.classList.add("hidden");

    const avg = Math.round(Object.values(state.dispatchMetrics).reduce((a, b) => a + b, 0) / DISPATCH_METRICS.length);
    const crisis = collapsed ? DISPATCH_CRISIS_ENDINGS[collapsed[0]] : null;
    const finalTitle = crisis
      ? crisis.title
      : avg >= 68
        ? "Устойчивый курс ГРК-01"
        : avg >= 45
          ? "Напряжённое равновесие ведомств"
          : "Хрупкая стабильность на грани срыва";
    const finalBody = crisis
      ? crisis.body
      : `Все входящие запросы закрыты. Средний индекс устойчивости комплекса: ${avg}/100. Протокол передан Председателю Андрею Валентайну.`;

    cardArea.innerHTML = `
      <div class="dispatch-sheet">
        <div class="dispatch-sheet-meta">
          <span>СВОДКА КАНЦЕЛЯРИИ</span>
          <span class="dispatch-urgency ${collapsed ? "is-urgent" : ""}">${collapsed ? "КРИЗИС" : "СМЕНА ЗАВЕРШЕНА"}</span>
        </div>
        <div class="dispatch-title">${finalTitle}</div>
        <div class="dispatch-body">${finalBody}</div>
        <div class="dispatch-foot"><span>РЕШЕНИЙ: ${state.dispatchHistory.length}</span><span>ГРК-01</span></div>
      </div>`;
  } else {
    const item = DISPATCH_CASES[state.dispatchIdx];
    const stampMap = {
      approve: { cls: "is-approve", label: "ОДОБРЕНО" },
      compromise: { cls: "is-compromise", label: "КОМПРОМИСС" },
      reject: { cls: "is-reject", label: "ОТКЛОНЕНО" }
    };
    const st = state.dispatchDecided ? stampMap[state.dispatchDecided] : null;
    const stampHtml = st ? `<div class="dispatch-stamp-mark ${st.cls}">${st.label}</div>` : "";

    cardArea.innerHTML = `
      <div class="dispatch-sheet">
        <div class="dispatch-sheet-meta">
          <span>${item.code} // № ${state.dispatchIdx + 1} ИЗ ${DISPATCH_CASES.length}</span>
          <span class="dispatch-urgency ${item.urgency === "СРОЧНО" ? "is-urgent" : ""}">${item.urgency}</span>
        </div>
        <div class="dispatch-from">ОТ: ${item.from}</div>
        <div class="dispatch-title">${item.title}</div>
        <div class="dispatch-body">${item.body}</div>
        <div class="dispatch-foot"><span>АДРЕСАТ: ГОССОВЕТ / А. ВАЛЕНТАЙН</span><span>ТРЕБУЕТСЯ ВИЗА</span></div>
        ${stampHtml}
      </div>`;
    approveBtn.disabled = Boolean(state.dispatchDecided);
    rejectBtn.disabled = Boolean(state.dispatchDecided);
    if (compBtn) compBtn.disabled = Boolean(state.dispatchDecided);
    nextBtn.classList.toggle("hidden", !state.dispatchDecided);
  }

  const labelByType = { approve: "ОДОБРЕНО", compromise: "КОМПРОМИСС", reject: "ОТКЛОНЕНО" };
  histEl.innerHTML = state.dispatchHistory.length === 0
    ? `<div style="color:#8f826a;">Пока нет принятых решений.</div>`
    : state.dispatchHistory
        .map((h) => `<div class="dispatch-hist-item is-${h.type}"><strong>${h.code}</strong> — ${labelByType[h.type]}<br>${h.title}</div>`)
        .join("");
}

function decideDispatch(type) {
  if (state.dispatchDecided || state.dispatchIdx >= DISPATCH_CASES.length) return;
  const item = DISPATCH_CASES[state.dispatchIdx];
  const choice =
    type === "approve"
      ? item.approve
      : type === "reject"
        ? item.reject
        : getCompromiseChoice(item);

  audio.playStamp();
  state.dispatchDecided = type;
  state.dispatchLastDelta = choice.delta;
  Object.entries(choice.delta).forEach(([k, d]) => {
    state.dispatchMetrics[k] = Math.max(0, Math.min(100, state.dispatchMetrics[k] + d));
  });
  state.dispatchHistory.unshift({ code: item.code, title: item.title, type });
  $("dispatch-outcome-box").textContent = choice.text;
  updateDeskProgress();
  renderDispatchesView();
}

$("dispatch-approve-btn").addEventListener("click", () => decideDispatch("approve"));
$("dispatch-reject-btn").addEventListener("click", () => decideDispatch("reject"));
$("dispatch-next-btn").addEventListener("click", () => {
  audio.playPaper();
  state.dispatchIdx += 1;
  state.dispatchDecided = null;
  state.dispatchLastDelta = null;
  $("dispatch-outcome-box").textContent = "Изучите запрос ведомства и поставьте визу. Каждое решение меняет баланс комплекса.";
  renderDispatchesView();
});
$("dispatch-reset-btn").addEventListener("click", () => {
  audio.playPaper();
  resetDispatchState();
  $("dispatch-outcome-box").textContent = "Изучите запрос ведомства и поставьте визу. Каждое решение меняет баланс комплекса.";
  updateDeskProgress();
  renderDispatchesView();
});

function findRoomById(roomId) {
  for (const floor of BUNKER_FLOORS) {
    const room = floor.rooms.find((r) => r.id === roomId);
    if (room) return { floor, room };
  }
  return { floor: BUNKER_FLOORS[0], room: BUNKER_FLOORS[0].rooms[0] };
}

function syncInspectButton() {
  const on = Boolean(bunkerMap3D && bunkerMap3D.inspectMode);
  mapInspectBtn.classList.toggle("active", on);
  mapInspectBtn.textContent = on ? "ОСМОТР ВНУТРИ: ВКЛ" : "ОСМОТР ВНУТРИ: ВЫКЛ";
}

function renderMapControls() {
  mapFloorBtns.innerHTML = [
    `<button type="button" class="floor-btn ${state.activeFloorFilter === "SURFACE" ? "active" : ""}" data-fl="SURFACE">ПОВЕРХНОСТЬ</button>`,
    `<button type="button" class="floor-btn ${state.activeFloorFilter === "ALL" ? "active" : ""}" data-fl="ALL">ВСЕ ЯРУСЫ</button>`,
    ...BUNKER_FLOORS.map((fl) => `<button type="button" class="floor-btn ${state.activeFloorFilter === fl.id ? "active" : ""}" data-fl="${fl.id}">${fl.shortLabel}</button>`)
  ].join("");

  mapFloorBtns.querySelectorAll("[data-fl]").forEach((btn) => {
    btn.addEventListener("click", () => {
      audio.playRelay(1600, 0.07);
      state.activeFloorFilter = btn.dataset.fl;
      if (state.activeFloorFilter !== "ALL" && state.activeFloorFilter !== "SURFACE") {
        const fl = BUNKER_FLOORS.find((f) => f.id === state.activeFloorFilter);
        if (fl) state.activeRoomId = fl.rooms[0].id;
      }
      if (bunkerMap3D) {
        bunkerMap3D.setFloorFilter(state.activeFloorFilter);
        if (state.activeFloorFilter !== "SURFACE") {
          const found = findRoomById(state.activeRoomId);
          bunkerMap3D.selectRoom(found.room.id, found.floor.id);
        }
      }
      syncInspectButton();
      renderMapControls();
      renderMapDossier();
    });
  });

  if (state.activeFloorFilter === "SURFACE") {
    mapRoomPills.innerHTML = `<span class="sec-code">НАРУЖНЫЙ ОБЗОР: ХВОЙНЫЙ МАССИВ, ПОРТАЛ ШЛЮЗА-01 И ВЫШКА «ВОЛНА-7»</span>`;
    return;
  }

  const visibleFloors = state.activeFloorFilter === "ALL" ? BUNKER_FLOORS : BUNKER_FLOORS.filter((f) => f.id === state.activeFloorFilter);
  mapRoomPills.innerHTML = visibleFloors
    .flatMap((fl) => fl.rooms.map((r) => `<button type="button" class="room-pill ${r.id === state.activeRoomId ? "active" : ""}" data-rm="${r.id}" data-rfl="${fl.id}">[${r.code}] ${r.short}</button>`))
    .join("");

  mapRoomPills.querySelectorAll("[data-rm]").forEach((btn) => {
    btn.addEventListener("click", () => {
      audio.playRelay(1850, 0.07);
      state.activeRoomId = btn.dataset.rm;
      if (bunkerMap3D) bunkerMap3D.selectRoom(btn.dataset.rm, btn.dataset.rfl);
      renderMapControls();
      renderMapDossier();
    });
  });
}

function renderMapDossier() {
  if (state.activeFloorFilter === "SURFACE") {
    const s = SURFACE_DOSSIER;
    mapRoomDossier.innerHTML = `
      <div>
        <div class="sec-code" style="margin-bottom:4px;">${s.code} // ВНЕШНИЙ ПЕРИМЕТР</div>
        <h3 style="font-size:18px;">${s.name}</h3>
      </div>
      <table class="room-specs">
        <tbody>
          <tr><td>ОТМЕТКА</td><td>${s.depth}</td></tr>
          <tr><td>СТАТУС</td><td>${state.expeditionActive ? "ВЫЛАЗКА НА МАРШРУТЕ" : s.status}</td></tr>
          <tr><td>ВЕДОМСТВО</td><td>${s.owner}</td></tr>
          <tr><td>ДОПУСК</td><td>${s.clearance}</td></tr>
          <tr><td>КОНТРОЛЬ</td><td>${s.staff}</td></tr>
          <tr><td>РАДИАЦИЯ</td><td>${s.rad}</td></tr>
        </tbody>
      </table>
      <div><div class="term-block-title">ОПИСАНИЕ УЧАСТКА</div><p class="room-note">${s.desc}</p></div>
      <div><div class="term-block-title">СВОДКА НАБЛЮДЕНИЯ</div><div class="room-log">${s.log}</div></div>`;
    return;
  }

  const { floor, room } = findRoomById(state.activeRoomId);
  mapRoomDossier.innerHTML = `
    <div>
      <div class="sec-code" style="margin-bottom:4px;">СЕКТОР ${room.code} // ${floor.label}</div>
      <h3 style="font-size:18px;">${room.name}</h3>
    </div>
    <table class="room-specs">
      <tbody>
        <tr><td>ГЛУБИНА</td><td>${floor.depth.split(" • ")[0]}</td></tr>
        <tr><td>СТАТУС</td><td>${room.status}</td></tr>
        <tr><td>ВЕДОМСТВО</td><td>${room.owner}</td></tr>
        <tr><td>ДОПУСК</td><td>${room.clearance}</td></tr>
        <tr><td>ПЕРСОНАЛ</td><td>${room.staff}</td></tr>
        <tr><td>РАДИАЦИЯ</td><td>${room.rad}</td></tr>
      </tbody>
    </table>
    <div><div class="term-block-title">НАЗНАЧЕНИЕ СЕКТОРА</div><p class="room-note">${room.desc}</p></div>
    <div><div class="term-block-title">СВОДКА ДЕЖУРНОГО</div><div class="room-log">${room.log}</div></div>`;

  const roomCrew = getResidentsByMapRoom(room.id);
  if (roomCrew.length > 0) {
    const block = document.createElement("div");
    block.innerHTML = `
      <div class="term-block-title">ПЕРСОНАЛ СЕКТОРА (КЛИК — ЛИЧНОЕ ДЕЛО)</div>
      <div class="mini-crew-strip">
        ${roomCrew
          .map(
            (npc) => `<button type="button" class="mini-crew-chip" data-map-npc="${npc.id}">
              ${renderPortraitSVG(npc, 32)}<span>${npc.name}</span>
            </button>`
          )
          .join("")}
      </div>`;
    block.querySelectorAll("[data-map-npc]").forEach((btn) => {
      btn.addEventListener("click", () => {
        audio.playSwitch();
        openResidentDossier(btn.dataset.mapNpc, "ALL");
      });
    });
    mapRoomDossier.appendChild(block);
  }
}

function activateBunkerMap3D() {
  if (!bunkerMap3D) {
    bunkerMap3D = new BunkerMap3D(bunker3dMount, BUNKER_FLOORS, (roomId) => {
      audio.playRelay(1900, 0.07);
      state.activeRoomId = roomId;
      syncInspectButton();
      renderMapControls();
      renderMapDossier();
    });
  }
  bunkerMap3D.setTheme(getCurrentTheme().id);
  bunkerMap3D.setOverloadHazards(state.activeHazardIds);
  bunkerMap3D.setOverloadAlert(state.activeHazardIds.length > 0);
  bunkerMap3D.setExpeditionActive(state.expeditionActive);
  bunkerMap3D.setShelterSlots(shelterSlotsCache);
  bunkerMap3D.setSurfaceSeason(shelterSeasonCache);
  bunkerMap3D.setFloorFilter(state.activeFloorFilter);
  if (state.activeFloorFilter !== "SURFACE") {
    const { floor, room } = findRoomById(state.activeRoomId);
    bunkerMap3D.selectRoom(room.id, floor.id);
  }
  syncInspectButton();
  renderMapControls();
  renderMapDossier();
  bunkerMap3D.start();
}

mapInspectBtn.addEventListener("click", () => {
  if (!bunkerMap3D) return;
  audio.playSwitch();
  bunkerMap3D.setInspectMode(!bunkerMap3D.inspectMode);
  if (bunkerMap3D.inspectMode && state.activeFloorFilter === "SURFACE") {
    state.activeFloorFilter = "ALL";
    renderMapControls();
    renderMapDossier();
  }
  syncInspectButton();
});

mapLabelsBtn.addEventListener("click", () => {
  if (!bunkerMap3D) return;
  audio.playRelay(1500, 0.07);
  const next = !bunkerMap3D.labelsVisible;
  bunkerMap3D.setLabelsVisible(next);
  mapLabelsBtn.classList.toggle("active", next);
  mapLabelsBtn.textContent = next ? "ПОДПИСИ: ВКЛ" : "ПОДПИСИ: ВЫКЛ";
});

mapAutoRotateBtn.addEventListener("click", () => {
  if (!bunkerMap3D) return;
  audio.playRelay(1500, 0.07);
  const next = !bunkerMap3D.autoRotate;
  bunkerMap3D.setAutoRotate(next);
  mapAutoRotateBtn.classList.toggle("active", next);
  mapAutoRotateBtn.textContent = next ? "ВРАЩЕНИЕ: ВКЛ" : "ВРАЩЕНИЕ: ВЫКЛ";
});

mapResetCamBtn.addEventListener("click", () => {
  if (!bunkerMap3D) return;
  audio.playRelay(1500, 0.07);
  bunkerMap3D.resetCamera();
});

function renderCharter() {
  const nav = $("charter-nav");
  const page = $("charter-page");
  nav.innerHTML = CHARTER_CHAPTERS
    .map((ch, idx) => `<button type="button" class="charter-chap-btn ${idx === state.activeCharterIndex ? "active" : ""}" data-chap="${idx}">${ch.num}. ${ch.title}</button>`)
    .join("");
  nav.querySelectorAll("[data-chap]").forEach((btn) => {
    btn.addEventListener("click", () => {
      audio.playPaper();
      state.activeCharterIndex = Number(btn.dataset.chap);
      renderCharter();
    });
  });
  const cur = CHARTER_CHAPTERS[state.activeCharterIndex];
  page.innerHTML = `
    <div class="charter-page-head">
      <div class="charter-page-num">${cur.num} ИЗ IX // ВРЕМЕННЫЙ УСТАВ ФУЛ</div>
      <h2>${cur.title}</h2>
    </div>
    ${cur.articles.map((a) => `<section class="charter-article"><h3>${a.head}</h3><p>${a.text}</p></section>`).join("")}
    <div class="charter-seal-foot">
      <span>УТВЕРЖДЕНО ГОСУДАРСТВЕННЫМ СОВЕТОМ ГРК-01</span>
      <span>СТР. ${state.activeCharterIndex + 1} / ${CHARTER_CHAPTERS.length}</span>
    </div>`;
}

function renderNotebook() {
  const listEl = $("nb-entries-list");
  const rightEl = $("nb-page-right");
  const entries = state.isValentine ? [VALENTINE_NOTE, ...NOTEBOOK_ENTRIES] : NOTEBOOK_ENTRIES;
  if (!entries.some((e) => e.id === state.activeNoteId)) state.activeNoteId = entries[0].id;

  listEl.innerHTML = entries
    .map((e) => `<button type="button" class="nb-entry-btn ${e.id === state.activeNoteId ? "active" : ""}" data-note="${e.id}"><small>${e.date}</small><strong>${e.title}</strong></button>`)
    .join("");
  listEl.querySelectorAll("[data-note]").forEach((btn) => {
    btn.addEventListener("click", () => {
      audio.playPaper();
      state.activeNoteId = btn.dataset.note;
      renderNotebook();
    });
  });
  const active = entries.find((n) => n.id === state.activeNoteId) || entries[0];
  rightEl.innerHTML = `
    <div class="nb-note-date">${active.date}</div>
    <h3 class="nb-note-title">${active.title}</h3>
    <div class="nb-handwriting">${active.paragraphs.map((p) => `<p>${p}</p>`).join("")}</div>
    <div class="nb-margin-stamp">${active.stamp}</div>`;
  nbUserNote.value = localStorage.getItem("ful_user_note") || "";
}

nbUserNote.addEventListener("input", () => {
  localStorage.setItem("ful_user_note", nbUserNote.value);
  nbSaveHint.textContent = "Заметка сохранена.";
});

function getClosestSignal(freq, mod) {
  let bestSignal = null;
  let bestStrength = 0;
  ALL_RADIO_SIGNALS.forEach((sig) => {
    const cf = Math.max(0, 1 - Math.abs(freq - sig.freq) / 1.7);
    const cm = Math.max(0, 1 - Math.abs(mod - sig.mod) / 28);
    const strength = Math.round(cf * (0.34 + 0.66 * cm) * 100);
    if (strength > bestStrength) {
      bestStrength = strength;
      bestSignal = sig;
    }
  });
  return { signal: bestSignal, strength: bestStrength };
}

function updateRadioReadout() {
  const { signal, strength } = getClosestSignal(state.radioFreq, state.radioMod);
  radioFreqReadout.textContent = `${state.radioFreq.toFixed(1)} МГц`;
  radioModReadout.textContent = `ФИЛЬТР: ${state.radioMod}`;
  radioStrengthReadout.textContent = `СИГНАЛ: ${strength}%`;
  audio.updateRadioClarity(strength, signal?.id);
  if (deskScene) deskScene.setRadioDial(state.radioFreq);

  const canLock = Boolean(signal && strength >= 85);
  radioLockBtn.disabled = !canLock;
  if (canLock) {
    radioHint.textContent = state.foundSignals.has(signal.id)
      ? `Несущая ${signal.freq.toFixed(1)} МГц уже записана в журнал.`
      : "Чёткий приём! Нажмите «ЗАФИКСИРОВАТЬ СИГНАЛ» для расшифровки.";
  } else if (strength >= 28) {
    radioHint.textContent = "Слышна музыка несущей. Подведите частоту и фильтр модуляции.";
  } else {
    radioHint.textContent = "В эфире шум. Ищите несущую в диапазоне 88.0 — 108.0 МГц.";
  }
}

function renderRadioLog() {
  radioFoundNum.textContent = String(state.foundSignals.size);
  radioLogList.innerHTML = ALL_RADIO_SIGNALS.map((sig, idx) => {
    if (!state.foundSignals.has(sig.id)) {
      return `<div class="radio-card is-locked"><div class="radio-card-head">КАНАЛ #0${idx + 1} // НЕ ПЕРЕХВАЧЕН</div><div>Частота не определена. Ищите несущую в диапазоне 88.0–108.0 МГц.</div></div>`;
    }
    return `<div class="radio-card"><div class="radio-card-head">${sig.title}</div><div style="font-size:10.5px; opacity:0.78; margin-bottom:5px;">${sig.meta}</div><div>${sig.text}</div></div>`;
  }).join("");
}

function startRadioScope() {
  if (state.radioAnimId) cancelAnimationFrame(state.radioAnimId);
  const ctx = radioCanvas.getContext("2d");
  const draw = () => {
    const w = radioCanvas.width;
    const h = radioCanvas.height;
    const clarity = getClosestSignal(state.radioFreq, state.radioMod).strength / 100;
    ctx.fillStyle = "#060e07";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "rgba(61, 255, 114, 0.14)";
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 40) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
    for (let y = 0; y < h; y += 35) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
    ctx.strokeStyle = "#3dff72";
    ctx.lineWidth = 2;
    ctx.beginPath();
    const mid = h / 2;
    const noiseAmp = (1 - clarity) * 44 + 3;
    const waveAmp = 10 + clarity * 46;
    for (let x = 0; x <= w; x += 4) {
      const wave = Math.sin(x * 0.045 + state.radioPhase) * waveAmp + Math.sin(x * 0.11 - state.radioPhase * 1.4) * (waveAmp * 0.25);
      const y = mid + wave + (Math.random() * 2 - 1) * noiseAmp;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    state.radioPhase += 0.12 + clarity * 0.08;
    state.radioAnimId = requestAnimationFrame(draw);
  };
  draw();
}

freqSlider.addEventListener("input", () => { state.radioFreq = Number(freqSlider.value); updateRadioReadout(); });
modSlider.addEventListener("input", () => { state.radioMod = Number(modSlider.value); updateRadioReadout(); });
document.querySelectorAll("[data-step-freq]").forEach((btn) => {
  btn.addEventListener("click", () => {
    audio.playRelay(1550, 0.05);
    state.radioFreq = Math.min(108, Math.max(88, Number((state.radioFreq + Number(btn.dataset.stepFreq)).toFixed(1))));
    freqSlider.value = String(state.radioFreq);
    updateRadioReadout();
  });
});
document.querySelectorAll("[data-step-mod]").forEach((btn) => {
  btn.addEventListener("click", () => {
    audio.playRelay(1550, 0.05);
    state.radioMod = Math.min(100, Math.max(0, state.radioMod + Number(btn.dataset.stepMod)));
    modSlider.value = String(state.radioMod);
    updateRadioReadout();
  });
});
radioLockBtn.addEventListener("click", () => {
  const { signal, strength } = getClosestSignal(state.radioFreq, state.radioMod);
  if (!signal || strength < 85) return;
  audio.playConfirm();
  state.foundSignals.add(signal.id);
  sessionStorage.setItem("ful_signals", JSON.stringify(Array.from(state.foundSignals)));
  renderRadioLog();
  updateRadioReadout();
  updateDeskProgress();
});

function renderLoreTab() {
  $("tab-lore").innerHTML = `
    <div class="sec-bar">
      <h2>${STATE_LORE.title}</h2>
      <span class="sec-code">ОБЪЕКТ: ГРК-01 // ГОСУДАРСТВЕННЫЙ РЕЕСТР</span>
    </div>
    <div class="lore-columns">
      <div>
        <div class="term-block-title">ПОЛИТИЧЕСКИЙ КУРС</div>
        <div class="prose-col" style="margin-bottom:18px;"><p>${STATE_LORE.policy}</p></div>
        <div class="term-block-title">ПРЕДЫСТОРИЯ КОМПЛЕКСА</div>
        <div class="prose-col">${STATE_LORE.history.map((p) => `<p>${p}</p>`).join("")}</div>
      </div>
      <aside class="leader-dossier">
        <div class="term-block-title">ГЛАВА ГОСАППАРАТА</div>
        <div class="leader-head">
          <img src="assets/emblem.png" alt="Герб ФУЛ" onerror="this.style.display='none'">
          <div>
            <div class="leader-name">${STATE_LORE.leader.name}</div>
            <div class="leader-sub">${STATE_LORE.leader.rank}</div>
          </div>
        </div>
        <p>${STATE_LORE.leader.note}</p>
      </aside>
    </div>
    <div class="term-block-title">ЧЕТЫРЕ НАПРАВЛЕНИЯ В КУЛУАРАХ ВЕДОМСТВ</div>
    <table class="vectors-table">
      <tbody>${STATE_LORE.vectors.map((v) => `<tr><td>&gt; ${v.title}</td><td>${v.desc}</td></tr>`).join("")}</tbody>
    </table>`;
}

function renderFactionNav() {
  factionNav.innerHTML = "";
  FACTIONS.forEach((faction, index) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "nav-item" + (index === state.activeFaction ? " active" : "");
    btn.innerHTML = `<span class="nav-item-top"><span>${faction.numeral}.</span><span>${faction.name}</span></span><span class="nav-item-sub">${faction.subtitle}</span>`;
    btn.addEventListener("click", () => selectFaction(index));
    factionNav.appendChild(btn);
  });
}

function renderFactionDossier(index) {
  const f = FACTIONS[index];
  dossierContent.innerHTML = `
    <div class="sec-bar">
      <h2>${f.numeral}. ${f.name}</h2>
      <span class="sec-code">${f.code} // ${f.subtitle.toUpperCase()}</span>
    </div>
    <table class="meta-table">
      <tbody>
        <tr><th>ИДЕОЛОГИЯ</th><td>${f.ideology}</td></tr>
        <tr><th>СТОРОННИКИ</th><td>${f.supporters}</td></tr>
      </tbody>
    </table>
    <div class="term-block-title">ИСТОРИЯ ОБЪЕДИНЕНИЯ</div>
    <div class="prose-col" style="margin-bottom:20px;">${f.history.map((p) => `<p>${p}</p>`).join("")}</div>
    <div class="term-block-title">ПРОГРАММНЫЕ ЦЕЛИ</div>
    <ul class="goals-list">${f.goals.map((g) => `<li>${g}</li>`).join("")}</ul>
    <div class="slogan-strip"><span>ОФИЦИАЛЬНЫЙ ЛОЗУНГ</span><strong>${f.slogan}</strong></div>`;
}

function selectFaction(index) {
  state.activeFaction = index;
  audio.playRelay(1650, 0.06);
  renderFactionNav();
  renderFactionDossier(index);
}

function renderPopulationTab() {
  const total = POPULATION_DATA.reduce((s, i) => s + i.count, 0);
  const tab = $("tab-population");
  tab.innerHTML = `
    <div class="sec-bar">
      <h2>Численность комплекса: ${total} человек</h2>
      <span class="sec-code">УЧЁТ МВД И МИНЭКОНОМИКИ</span>
    </div>
    <div class="pop-split">
      <div>
        <div class="term-block-title">РАСПРЕДЕЛЕНИЕ ПО КАТЕГОРИЯМ</div>
        ${POPULATION_DATA.map((item) => {
          const pct = Math.round((item.count / total) * 100);
          return `<div class="pop-row"><div class="pop-row-head"><span>${item.label}</span><strong>${item.count} чел. (${pct}%)</strong></div><div class="pop-bar"><div class="pop-bar-fill" style="width:${Math.max(pct * 3.1, 8)}%"></div></div></div>`;
        }).join("")}
      </div>
      <div>
        <div class="term-block-title">ПОДСИСТЕМЫ ГРК-01</div>
        <table class="sys-table"><tbody>
          ${BUNKER_SYSTEMS.map((s) => `<tr><td><strong>${s.name}</strong><span class="sys-note">${s.note}</span></td><td class="sys-state">[${s.state}]</td></tr>`).join("")}
        </tbody></table>
      </div>
    </div>`;

  const wrap = document.createElement("div");
  wrap.style.marginTop = "22px";
  wrap.innerHTML = `
    <div class="term-block-title">ЛИЧНЫЕ ДЕЛА И ПОРТРЕТЫ ЖИТЕЛЕЙ ГРК-01 (18 ПРОФИЛЕЙ)</div>
    <div id="residents-roster-mount"></div>`;
  tab.appendChild(wrap);

  residentRoster = new ResidentRoster($("residents-roster-mount"), {
    onSound(kind) {
      if (kind === "switch") audio.playSwitch();
      else audio.playRelay(1750, 0.06);
    }
  });
  residentRoster.render();
}

function renderMinistriesTab() {
  $("tab-ministries").innerHTML = `
    <div class="sec-bar">
      <h2>Сохранившиеся ведомства Ларвинии</h2>
      <span class="sec-code">СТРУКТУРА ГОСУДАРСТВЕННОГО АППАРАТА</span>
    </div>
    <table class="ministries-table">
      <thead><tr><th>№</th><th>ВЕДОМСТВО</th><th>ЗОНА ОТВЕТСТВЕННОСТИ</th><th>СОСТАВ / БАЗА</th></tr></thead>
      <tbody>${MINISTRIES.map((m) => `<tr><td><strong>${m.code}</strong></td><td><strong>${m.name}</strong></td><td>${m.role}</td><td>${m.staff}</td></tr>`).join("")}</tbody>
    </table>`;
}

function escapeHtml(str) {
  return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function randomNoise(len) {
  const chars = "!@#$%^&*_+-=;:'\",./?|\\";
  let out = "";
  for (let i = 0; i < len; i++) out += chars[Math.floor(Math.random() * chars.length)];
  return out;
}

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function initRobcoHack() {
  const chosenWords = shuffle(HACK_WORD_POOL).slice(0, 10);
  const target = chosenWords[Math.floor(Math.random() * chosenWords.length)];
  const totalLines = 28;
  const lineWidth = 12;
  const idxPool = shuffle(Array.from({ length: totalLines }, (_, i) => i));
  const wordLines = new Map();
  chosenWords.forEach((w, i) => wordLines.set(idxPool[i], w));

  const pairs = [["(", ")"], ["[", "]"], ["{", "}"], ["<", ">"]];
  const bracketLines = new Map();
  for (let i = 10; i < 16; i++) {
    const pair = pairs[i % pairs.length];
    bracketLines.set(idxPool[i], { id: `br-${i}`, text: pair[0] + randomNoise(1 + Math.floor(Math.random() * 3)) + pair[1] });
  }

  const rows = [];
  for (let i = 0; i < totalLines; i++) {
    const addr = "0x" + (0xf840 + i * 12).toString(16).toUpperCase();
    const tokens = [];
    if (wordLines.has(i)) {
      const w = wordLines.get(i);
      const off = Math.floor(Math.random() * (lineWidth - w.length + 1));
      if (off > 0) tokens.push({ type: "noise", text: randomNoise(off) });
      tokens.push({ type: "word", text: w, id: w });
      if (lineWidth - off - w.length > 0) tokens.push({ type: "noise", text: randomNoise(lineWidth - off - w.length) });
    } else if (bracketLines.has(i)) {
      const br = bracketLines.get(i);
      const off = Math.floor(Math.random() * (lineWidth - br.text.length + 1));
      if (off > 0) tokens.push({ type: "noise", text: randomNoise(off) });
      tokens.push({ type: "bracket", text: br.text, id: br.id });
      if (lineWidth - off - br.text.length > 0) tokens.push({ type: "noise", text: randomNoise(lineWidth - off - br.text.length) });
    } else {
      tokens.push({ type: "noise", text: randomNoise(lineWidth) });
    }
    rows.push({ addr, tokens });
  }

  state.hack = {
    rows,
    words: chosenWords,
    target,
    attempts: 4,
    locked: false,
    usedWords: new Set(),
    usedBrackets: new Set(),
    logs: ["> ТРЕБУЕТСЯ ПАРОЛЬ СЕКТОРА ОМЕГА.", "> ДЛИНА КЛЮЧА: 7 СИМВОЛОВ.", "> ИЩИТЕ ПАРНЫЕ СКОБКИ В ДАМПЕ."]
  };
}

function countLikeness(a, b) {
  let n = 0;
  for (let i = 0; i < Math.min(a.length, b.length); i++) if (a[i] === b[i]) n += 1;
  return n;
}

function renderClassifiedTab() {
  const el = $("tab-classified");

  if (state.classifiedUnlocked) {
    el.innerHTML = `
      <div class="sec-bar">
        <h2>Сектор «Омега» — доступ открыт</h2>
        <span class="sec-code">${state.isValentine ? "ДОПУСК ПРЕДСЕДАТЕЛЯ // D4C" : "ГРИФ: ОСОБОЙ ВАЖНОСТИ"}</span>
      </div>
      <div class="secret-list">
        ${CLASSIFIED_FILES.map((f) => `<article class="secret-entry"><div class="secret-meta">${f.tag}</div><h4>${f.title}</h4>${f.paragraphs.map((p) => `<p>${p}</p>`).join("")}</article>`).join("")}
      </div>`;
    return;
  }

  if (!state.hack.rows.length) initRobcoHack();

  const renderCol = (slice) =>
    slice.map((row) => {
      const inner = row.tokens.map((tok) => {
        if (tok.type === "noise") return `<span>${escapeHtml(tok.text)}</span>`;
        if (tok.type === "word") {
          const used = state.hack.usedWords.has(tok.id);
          return `<span class="${used ? "mem-tok is-used" : "mem-tok"}" data-word="${tok.id}">${escapeHtml(used ? "......." : tok.text)}</span>`;
        }
        const used = state.hack.usedBrackets.has(tok.id);
        return `<span class="${used ? "mem-tok is-used" : "mem-tok"}" data-bracket="${tok.id}" data-btext="${escapeHtml(tok.text)}">${escapeHtml(tok.text)}</span>`;
      }).join("");
      return `<div class="mem-line"><span class="mem-addr">${row.addr}</span>${inner}</div>`;
    }).join("");

  const blocks = "■ ".repeat(state.hack.attempts).trim() || "ЗАБЛОКИРОВАНО";
  el.innerHTML = `
    <div class="sec-bar">
      <h2>Терминал спецдоступа «Омега»</h2>
      <span class="sec-code">ПРОТОКОЛ ЗАЩИТЫ LARVINIA-OS</span>
    </div>
    <div class="robco-header">
      <span>ВВЕДИТЕ ПАРОЛЬ:</span>
      <strong>ПОПЫТОК ОСТАЛОСЬ (${state.hack.attempts}): ${blocks}</strong>
    </div>
    <div class="robco-layout">
      <div class="mem-dump-wrap">
        <div>${renderCol(state.hack.rows.slice(0, 14))}</div>
        <div>${renderCol(state.hack.rows.slice(14, 28))}</div>
      </div>
      <div class="robco-side">
        <div class="robco-log">${state.hack.logs.map((l) => `<div>${escapeHtml(l)}</div>`).join("")}</div>
        ${state.hack.locked ? `<button id="hack-reset-btn" type="button" class="floor-btn">[ПЕРЕЗАГРУЗИТЬ ЗАЩИТУ]</button>` : ""}
        <div id="robco-prompt" class="robco-prompt">&gt; _</div>
      </div>
    </div>`;

  const promptEl = $("robco-prompt");

  el.querySelectorAll("[data-word]").forEach((node) => {
    const word = node.dataset.word;
    if (state.hack.usedWords.has(word) || state.hack.locked) return;
    node.addEventListener("mouseenter", () => { audio.playRelay(2100, 0.03); promptEl.textContent = `> ${word}`; });
    node.addEventListener("mouseleave", () => { promptEl.textContent = "> _"; });
    node.addEventListener("click", () => handleWordAttempt(word));
  });

  el.querySelectorAll("[data-bracket]").forEach((node) => {
    const { bracket, btext } = node.dataset;
    if (state.hack.usedBrackets.has(bracket) || state.hack.locked) return;
    node.addEventListener("mouseenter", () => { audio.playRelay(2300, 0.03); promptEl.textContent = `> ${btext}`; });
    node.addEventListener("mouseleave", () => { promptEl.textContent = "> _"; });
    node.addEventListener("click", () => handleBracketBonus(bracket, btext));
  });

  const resetBtn = $("hack-reset-btn");
  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      audio.playSwitch();
      initRobcoHack();
      renderClassifiedTab();
    });
  }
}

function handleWordAttempt(word) {
  if (state.hack.locked || state.hack.usedWords.has(word)) return;
  state.hack.usedWords.add(word);
  if (word === state.hack.target) {
    audio.playConfirm();
    state.classifiedUnlocked = true;
    sessionStorage.setItem("ful_classified_ok", "1");
    updateDeskProgress();
    renderClassifiedTab();
    return;
  }
  audio.playError();
  state.hack.attempts -= 1;
  state.hack.logs.unshift(`> СОВПАДЕНИЙ: ${countLikeness(word, state.hack.target)}/7`);
  state.hack.logs.unshift(`> ${word} — ОТКАЗ.`);
  if (state.hack.attempts <= 0) {
    state.hack.locked = true;
    state.hack.logs.unshift("> ДОСТУП ЗАБЛОКИРОВАН.");
  }
  renderClassifiedTab();
}

function handleBracketBonus(id, label) {
  if (state.hack.locked || state.hack.usedBrackets.has(id)) return;
  state.hack.usedBrackets.add(id);
  audio.playConfirm();
  if (state.hack.attempts < 4 && Math.random() < 0.35) {
    state.hack.attempts = 4;
    state.hack.logs.unshift(`> ${label} ПОПЫТКИ ВОССТАНОВЛЕНЫ.`);
  } else {
    const duds = state.hack.words.filter((w) => w !== state.hack.target && !state.hack.usedWords.has(w));
    if (duds.length > 0) {
      state.hack.usedWords.add(duds[Math.floor(Math.random() * duds.length)]);
      state.hack.logs.unshift(`> ${label} ЛОЖНЫЙ ПАРОЛЬ УДАЛЁН.`);
    } else {
      state.hack.logs.unshift(`> ${label} БЕЗ ЭФФЕКТА.`);
    }
  }
  renderClassifiedTab();
}

function switchTab(tabId) {
  state.activeTab = tabId;
  audio.playRelay(1700, 0.06);
  syncActiveTabUI(tabId);
  if (tabId === "map") activateBunkerMap3D();
  else if (bunkerMap3D) bunkerMap3D.stop();
}

document.querySelectorAll(".tab-btn").forEach((btn) => {
  btn.addEventListener("click", () => switchTab(btn.dataset.tab));
});

themeToggle.addEventListener("click", () => {
  audio.playSwitch();
  const list = getAvailableThemes();
  state.themeIndex = (state.themeIndex + 1) % list.length;
  applyCurrentTheme();
});

deskMusicBtn.addEventListener("click", () => {
  state.musicEnabled = !state.musicEnabled;
  audio.playSwitch();
  if (state.musicEnabled && state.soundEnabled) audio.startMusic();
  else audio.stopMusic();
  syncHudButtons();
});

function toggleSound() {
  state.soundEnabled = !state.soundEnabled;
  if (!state.soundEnabled) {
    audio.stopAmbient();
    audio.stopRadioNoise();
    audio.stopMusic();
  } else {
    audio.playSwitch();
    if (!deskScreen.classList.contains("hidden")) audio.startAmbient();
    if (state.musicEnabled) audio.startMusic();
    if (state.activeView === "radio") {
      audio.startRadioNoise();
      const closest = getClosestSignal(state.radioFreq, state.radioMod);
      audio.updateRadioClarity(closest.strength, closest.signal?.id);
    }
  }
  syncHudButtons();
}

soundToggle.addEventListener("click", toggleSound);
deskSoundBtn.addEventListener("click", toggleSound);
deskLampBtn.addEventListener("click", toggleLamp);

deskAmbientBtn.addEventListener("click", () => {
  state.ambientEnabled = !state.ambientEnabled;
  audio.playSwitch();
  if (state.ambientEnabled && state.soundEnabled) audio.startAmbient();
  else audio.stopAmbient();
  syncHudButtons();
});

deskExitBtn.addEventListener("click", () => {
  audio.playSwitch();
  closeAllViews();
  clearOverloadBodyFx();
  audio.stopAmbient();
  audio.stopMusic();
  if (deskScene) deskScene.stop();
  $("worker-shift-bar")?.classList.add("hidden");
  sessionStorage.removeItem("ful_agent_name");
  state.isStamped = false;
  state.isValentine = false;
  state.musicEnabled = false;
  deskScreen.classList.add("hidden");
  gateScreen.classList.remove("hidden");
  nameInput.disabled = false;
  nameInput.value = "";
  liveSignature.textContent = "\u00A0";
  updateStampVisualForName("");
  stampDropzone.classList.remove("is-stamped", "is-over");
  returnStampToDock();
  gateStatus.textContent = "Выберите режим, впишите имя и перетащите печать на поле «М. П.».";
  gateStatus.className = "gate-status";
  syncHudButtons();
  nameInput.focus();
});

const SHORTCUTS = {
  "1": "terminal",
  "2": "shelter",
  "3": "reactor",
  "4": "dispatches",
  "5": "charter",
  "6": "notebook",
  "7": "radio"
};

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && state.activeView && !state.exploded) {
    audio.playRelay(1300, 0.07);
    closeAllViews();
    return;
  }
  if (!state.activeView && !deskScreen.classList.contains("hidden") && SHORTCUTS[event.key]) {
    deskScene?.focusAndOpen(SHORTCUTS[event.key]);
    return;
  }
  if (state.activeView === "terminal" && state.activeTab === "factions") {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      selectFaction((state.activeFaction + 1) % FACTIONS.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      selectFaction((state.activeFaction - 1 + FACTIONS.length) % FACTIONS.length);
    }
  }
});

function updateClocks() {
  const s = new Date().toTimeString().slice(0, 8);
  deskClock.textContent = s;
  termClock.textContent = s;
}
updateClocks();
setInterval(updateClocks, 1000);
syncHudButtons();
setupRolePicker();

const savedName = sessionStorage.getItem("ful_agent_name");
if (savedName) enterDesk(savedName);