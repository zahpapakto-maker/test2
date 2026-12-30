import { getResidentsByShelterRoom, renderPortraitSVG } from "./residents.js";

const SAVE_KEY = "ful_shelter_save_v2";
const BASE_STAFF = 235;
const BASE_CIVILIANS = 85;

const ROOM_TO_MAP = {
  reactor: { floorId: "L4", roomId: "reactor_core" },
  water: { floorId: "L5", roomId: "deep_well" },
  hydro: { floorId: "L3", roomId: "hydroponics" },
  workshop: { floorId: "L4", roomId: "robot_bay" },
  medbay: { floorId: "L2", roomId: "medbay" },
  security: { floorId: "L0", roomId: "airlock_main" }
};

const DIFFICULTIES = {
  calm: { id: "calm", label: "СПОКОЙНЫЙ", drainMult: 0.65, incMult: 1.45, riskMod: -8 },
  normal: { id: "normal", label: "ОБЫЧНЫЙ", drainMult: 1.0, incMult: 1.0, riskMod: 0 },
  hardcore: { id: "hardcore", label: "ХАРДКОР", drainMult: 1.45, incMult: 0.68, riskMod: 12 }
};

const SEASONS = [
  { id: "normal", label: "ШТАТНЫЙ РЕЖИМ", powerDrain: 1.0, waterDrain: 1.0, foodDrain: 1.0 },
  { id: "dust", label: "ПЫЛЕВАЯ БУРЯ", powerDrain: 1.25, waterDrain: 1.2, foodDrain: 1.0 },
  { id: "frost", label: "МОРОЗ НА ПОВЕРХНОСТИ", powerDrain: 1.35, waterDrain: 1.0, foodDrain: 1.15 },
  { id: "influx", label: "ПРИТОК БЕЖЕНЦЕВ", powerDrain: 1.05, waterDrain: 1.25, foodDrain: 1.3 }
];

const ROOM_DEFS = [
  {
    id: "reactor",
    code: "4A",
    name: "Энергоузел",
    floor: "Ярус -4",
    resource: "power",
    resLabel: "Энергия",
    baseCap: 45,
    baseOutput: 18,
    cycleSec: 9,
    initStaff: 35,
    desc: "Питает все шесть ярусов ГРК-01."
  },
  {
    id: "water",
    code: "5A",
    name: "Скважина и фильтры",
    floor: "Ярус -5",
    resource: "water",
    resLabel: "Вода",
    baseCap: 40,
    baseOutput: 16,
    cycleSec: 10,
    initStaff: 30,
    desc: "Артезианский контур и очистка воздуха."
  },
  {
    id: "hydro",
    code: "3D",
    name: "Гидропоника и столовая",
    floor: "Ярус -3",
    resource: "food",
    resLabel: "Пайки",
    baseCap: 45,
    baseOutput: 16,
    cycleSec: 10,
    initStaff: 35,
    desc: "Свежая зелень и выдача рационов."
  },
  {
    id: "workshop",
    code: "4C",
    name: "Ремонтные цеха",
    floor: "Ярус -4",
    resource: "parts",
    resLabel: "Детали+",
    baseCap: 45,
    baseOutput: 14,
    cycleSec: 12,
    initStaff: 40,
    desc: "Переработка лома для улучшений и стройки."
  },
  {
    id: "medbay",
    code: "2C",
    name: "Медицинский блок",
    floor: "Ярус -2",
    resource: "meds",
    resLabel: "Препараты",
    baseCap: 35,
    baseOutput: 4,
    cycleSec: 13,
    initStaff: 20,
    desc: "Стимуляторы, Антирадин и поддержка морали."
  },
  {
    id: "security",
    code: "0A",
    name: "Шлюз-01 и Караул",
    floor: "Ярус 0",
    resource: "defense",
    resLabel: "Защита",
    baseCap: 65,
    baseOutput: 1,
    cycleSec: 15,
    initStaff: 50,
    desc: "Охрана периметра, снижение ЧП и вылазки."
  }
];

const BUILD_BLUEPRINTS = [
  { id: "aux_gen", name: "Резервный генератор", cost: 35, effect: "+12% к выработке Энергии и -10% к её расходу" },
  { id: "depot5", name: "Склад № 5", cost: 30, effect: "+25% к добыче Деталей+ в цехах и вылазках" },
  { id: "biolab", name: "Биолаборатория", cost: 40, effect: "+20% к выработке Воды и Пайков" },
  { id: "quarters", name: "Жилой отсек", cost: 35, effect: "+25 к резерву смен и пассивный рост Морали" }
];

const INCIDENT_POOL = [
  {
    roomId: "reactor",
    title: "Сбой клапана теплообменника",
    text: "На ярусе -4 падает давление. Нужен срочный ремонт магистрали.",
    drain: { power: 2.3 },
    fixCostParts: 6,
    fixCostMeds: 0,
    rewardText: "Клапан затянут, подача энергии выровнена."
  },
  {
    roomId: "water",
    title: "Засор угольной кассеты",
    text: "В контур пошла пыль с верхнего забора. Давление воды проседает.",
    drain: { water: 2.1, morale: 0.8 },
    fixCostParts: 5,
    fixCostMeds: 0,
    rewardText: "Кассета заменена, фильтрация в норме."
  },
  {
    roomId: "hydro",
    title: "Перебой фитоламп",
    text: "На ярусе -3 выбило блок питания оранжереи. Часть урожая под угрозой.",
    drain: { food: 1.9, morale: 1.1 },
    fixCostParts: 5,
    fixCostMeds: 0,
    rewardText: "Лампы переподключены на резервную линию."
  },
  {
    roomId: "workshop",
    title: "Утечка смазки и искрение",
    text: "В ремонтном цехе заклинил пресс, сработали датчики задымления.",
    drain: { power: 1.4, morale: 1.2 },
    fixCostParts: 4,
    fixCostMeds: 1,
    rewardText: "Станок обесточен и очищен, смена вернулась к работе."
  },
  {
    roomId: "medbay",
    title: "Сезонная вспышка простуды",
    text: "Из-за перепада влажности в вентиляции в медблок поступила группа техников.",
    drain: { morale: 1.6 },
    fixCostParts: 0,
    fixCostMeds: 2,
    rewardText: "Сотрудники пролечены, карантин снят."
  },
  {
    roomId: "security",
    title: "Сбой гидравлики Шлюза-01",
    text: "Внешний привод замка не доходит до фиксатора, автоматика подняла тревогу.",
    drain: { power: 1.5, morale: 1.3 },
    fixCostParts: 7,
    fixCostMeds: 0,
    rewardText: "Привод смазан и откалиброван, периметр герметичен."
  }
];

const EXPEDITION_LOGS = [
  {
    place: "Окрестности посольства в Сциуле",
    parts: [16, 26],
    meds: [2, 5],
    note: "Отряд вынес ящик довоенных реле и пару нетронутых Стимуляторов."
  },
  {
    place: "Руины автостроительного завода",
    parts: [20, 32],
    meds: [1, 3],
    note: "Сняли исправные подшипники и сервоприводы с разбитого Протектрона."
  },
  {
    place: "Заброшенный логистический хаб",
    parts: [14, 22],
    meds: [3, 6],
    note: "В уцелевшем медконтейнере нашлись Антирадин и консервы."
  },
  {
    place: "Старая телебашня и пригород",
    parts: [18, 28],
    meds: [2, 4],
    note: "Нашли катушки связи, кабели и запасные лампы для терминалов."
  }
];

function randInt(min, max) {
  return min + Math.floor(Math.random() * (max - min + 1));
}

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

export class ShelterSimulator {
  constructor(mount, options = {}) {
    this.mount = mount;
    this.onSound = options.onSound || (() => {});
    this.onUpdateProgress = options.onUpdateProgress || (() => {});
    this.onExpeditionChange = options.onExpeditionChange || (() => {});
    this.onSlotsChange = options.onSlotsChange || (() => {});
    this.onOpenResident = options.onOpenResident || (() => {});
    this.onOpenMapRoom = options.onOpenMapRoom || (() => {});
    this.isValentineMode = Boolean(options.isValentineMode);
    this.timerId = null;
    this.speed = 1;
    this.state = this._loadState();

    this._handleClick = this._handleClick.bind(this);
    this.mount.addEventListener("click", this._handleClick);
  }

  _defaultState(prestige = 0) {
    const rooms = {};
    ROOM_DEFS.forEach((def) => {
      rooms[def.id] = {
        level: 1,
        staff: def.initStaff,
        progress: 25,
        ready: false,
        incident: null,
        rushHeat: 0
      };
    });

    return {
      difficulty: "normal",
      prestige,
      seasonIdx: 0,
      cycle: 1,
      cycleClock: 0,
      power: 80,
      water: 78,
      food: 76,
      morale: 76,
      parts: 45 + prestige * 20,
      meds: 8 + prestige * 2,
      expedition: null,
      d4cCooldown: 0,
      incidentTimer: 26,
      slots: [
        { id: "slot1", code: "3E", state: "rubble", building: null, clearCost: 22 },
        { id: "slot2", code: "4E", state: "rubble", building: null, clearCost: 28 },
        { id: "slot3", code: "5E", state: "rubble", building: null, clearCost: 34 },
        { id: "slot4", code: "2E", state: "rubble", building: null, clearCost: 40 }
      ],
      logs: [
        `СИСТЕМА УПРАВЛЕНИЯ ГРК-01 ЗАПУЩЕНА${prestige > 0 ? ` (РАСШИРЕНИЕ ×${prestige + 1})` : ""}.`,
        "Назначайте смены, расчищайте завалы для новых отсеков (они появятся на 3D-карте) и следите за ЧП."
      ],
      rooms
    };
  }

  _loadState() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return this._defaultState();
      const parsed = JSON.parse(raw);
      const base = this._defaultState(parsed.prestige || 0);
      return {
        ...base,
        ...parsed,
        rooms: { ...base.rooms, ...(parsed.rooms || {}) },
        slots: Array.isArray(parsed.slots) && parsed.slots.length === 4 ? parsed.slots : base.slots
      };
    } catch (_) {
      return this._defaultState();
    }
  }

  _saveState() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(this.state));
    } catch (_) {}
  }

  setValentineMode(flag) {
    this.isValentineMode = Boolean(flag);
    if (this.timerId) this.render();
  }

  getSummary() {
    const avg = Math.round(
      (this.state.power + this.state.water + this.state.food + this.state.morale) / 4
    );
    return {
      cycle: this.state.cycle,
      avg,
      hasExpedition: Boolean(this.state.expedition),
      seasonId: SEASONS[this.state.seasonIdx]?.id || "normal"
    };
  }

  getSlots() {
    return this.state.slots;
  }

  _countBuilding(id) {
    return this.state.slots.filter((s) => s.state === "built" && s.building === id).length;
  }

  _totalStaffPool() {
    return BASE_STAFF + this._countBuilding("quarters") * 25 + this.state.prestige * 15;
  }

  _assignedStaffTotal() {
    const inRooms = Object.values(this.state.rooms).reduce((s, r) => s + r.staff, 0);
    const onRaid = this.state.expedition ? this.state.expedition.squad : 0;
    return inRooms + onRaid;
  }

  _freeStaff() {
    return Math.max(0, this._totalStaffPool() - this._assignedStaffTotal());
  }

  _roomCapacity(def, room) {
    return def.baseCap + (room.level - 1) * 12;
  }

  _upgradeCost(room) {
    return Math.round(28 * Math.pow(1.42, room.level - 1));
  }

  _rushRisk(room) {
    const diff = DIFFICULTIES[this.state.difficulty] || DIFFICULTIES.normal;
    const secStaff = this.state.rooms.security.staff;
    const secBonus = Math.floor(secStaff / 10) * 2;
    return clamp(18 + room.rushHeat * 14 - secBonus + diff.riskMod, 8, 82);
  }

  _canExpand() {
    return Object.values(this.state.rooms).every((r) => r.level >= 3);
  }

  _pushLog(text) {
    this.state.logs.unshift(`[ЦИКЛ ${this.state.cycle}] ${text}`);
    if (this.state.logs.length > 18) this.state.logs.length = 18;
  }

  _collectRoom(roomId, silent = false) {
    const def = ROOM_DEFS.find((d) => d.id === roomId);
    const room = this.state.rooms[roomId];
    if (!def || !room || !room.ready) return false;

    const eff = 0.65 + (room.staff / this._roomCapacity(def, room)) * 0.75;
    const lvlMult = 1 + (room.level - 1) * 0.36;
    const prestigeMult = 1 + this.state.prestige * 0.25;
    let bMult = 1;
    if (def.resource === "power") bMult += this._countBuilding("aux_gen") * 0.12;
    if (def.resource === "parts") bMult += this._countBuilding("depot5") * 0.25;
    if (def.resource === "water" || def.resource === "food") bMult += this._countBuilding("biolab") * 0.2;

    const amount = Math.max(1, Math.round(def.baseOutput * eff * lvlMult * prestigeMult * bMult));

    if (def.resource === "power") this.state.power = clamp(this.state.power + amount, 0, 100);
    else if (def.resource === "water") this.state.water = clamp(this.state.water + amount, 0, 100);
    else if (def.resource === "food") this.state.food = clamp(this.state.food + amount, 0, 100);
    else if (def.resource === "parts") this.state.parts += amount;
    else if (def.resource === "meds") {
      this.state.meds += amount;
      this.state.morale = clamp(this.state.morale + 5, 0, 100);
    } else if (def.resource === "defense") {
      this.state.morale = clamp(this.state.morale + 4, 0, 100);
      this.state.parts += 4 + room.level;
    }

    room.ready = false;
    room.progress = 0;
    room.rushHeat = Math.max(0, room.rushHeat - 1);

    if (!silent) {
      this.onSound("collect");
      this._pushLog(`${def.name} (МК-${room.level}): получено +${amount} (${def.resLabel}).`);
      this._saveState();
      this.render();
    }
    return true;
  }

  _collectAll() {
    let count = 0;
    ROOM_DEFS.forEach((def) => {
      if (this._collectRoom(def.id, true)) count += 1;
    });
    if (count > 0) {
      this.onSound("collect");
      this._pushLog(`Собрана выработка с отсеков: ${count}.`);
      this._saveState();
      this.render();
    }
  }

  _adjustStaff(roomId, delta) {
    const def = ROOM_DEFS.find((d) => d.id === roomId);
    const room = this.state.rooms[roomId];
    if (!def || !room) return;
    const cap = this._roomCapacity(def, room);
    if (delta > 0) {
      const add = Math.min(delta, this._freeStaff(), cap - room.staff);
      if (add <= 0) return;
      room.staff += add;
    } else {
      const sub = Math.min(-delta, room.staff);
      if (sub <= 0) return;
      room.staff -= sub;
    }
    this.onSound("click");
    this._saveState();
    this.render();
  }

  _upgradeRoom(roomId) {
    const def = ROOM_DEFS.find((d) => d.id === roomId);
    const room = this.state.rooms[roomId];
    if (!def || !room) return;
    const cost = this._upgradeCost(room);
    if (this.state.parts < cost) {
      this.onSound("error");
      return;
    }
    this.state.parts -= cost;
    room.level += 1;
    this.onSound("upgrade");
    this._pushLog(`${def.name} модернизирован до МК-${room.level} (−${cost} дет.).`);
    this._saveState();
    this.render();
  }

  _clearSlot(slotId) {
    const slot = this.state.slots.find((s) => s.id === slotId);
    if (!slot || slot.state !== "rubble") return;
    if (this.state.parts < slot.clearCost) {
      this.onSound("error");
      return;
    }
    this.state.parts -= slot.clearCost;
    slot.state = "empty";
    this.onSound("upgrade");
    this._pushLog(`Сектор ${slot.code} расчищен от завалов (−${slot.clearCost} дет.). Готов к застройке.`);
    this._saveState();
    this.onSlotsChange(this.state.slots);
    this.render();
  }

  _buildInSlot(slotId, bpId) {
    const slot = this.state.slots.find((s) => s.id === slotId);
    const bp = BUILD_BLUEPRINTS.find((b) => b.id === bpId);
    if (!slot || slot.state !== "empty" || !bp) return;
    if (this.state.parts < bp.cost) {
      this.onSound("error");
      return;
    }
    this.state.parts -= bp.cost;
    slot.state = "built";
    slot.building = bp.id;
    this.onSound("upgrade");
    this._pushLog(`В секторе ${slot.code} построен модуль «${bp.name}» (−${bp.cost} дет.). Отображён на 3D-карте.`);
    this._saveState();
    this.onSlotsChange(this.state.slots);
    this.render();
  }

  _rushRoom(roomId) {
    const def = ROOM_DEFS.find((d) => d.id === roomId);
    const room = this.state.rooms[roomId];
    if (!def || !room || room.incident || room.staff <= 0) return;

    const risk = this._rushRisk(room);
    room.rushHeat += 1;

    if (Math.random() * 100 < risk) {
      this._triggerIncident(roomId);
      this.onSound("alarm");
    } else {
      room.progress = 100;
      room.ready = true;
      this._collectRoom(roomId, true);
      this.state.parts += 3 + this.state.prestige;
      this.onSound("collect");
      this._pushLog(`УСКОРЕНИЕ УДАЧНО (${def.name}): мгновенный выпуск и бонус Деталей+.`);
    }
    this._saveState();
    this.render();
  }

  _triggerIncident(forcedRoomId = null) {
    const candidates = INCIDENT_POOL.filter((inc) => {
      const r = this.state.rooms[inc.roomId];
      if (!r || r.incident) return false;
      return forcedRoomId ? inc.roomId === forcedRoomId : true;
    });
    if (!candidates.length) return;
    const chosen = candidates[Math.floor(Math.random() * candidates.length)];
    this.state.rooms[chosen.roomId].incident = { ...chosen };
    this._pushLog(`ТРЕВОГА [${chosen.title.toUpperCase()}]: ${chosen.text}`);
  }

  _resolveIncident(roomId) {
    const room = this.state.rooms[roomId];
    if (!room || !room.incident) return;
    const inc = room.incident;
    if (this.state.parts < inc.fixCostParts || this.state.meds < inc.fixCostMeds) {
      this.onSound("error");
      this._pushLog(`Не хватает ресурсов для устранения ЧП (${inc.fixCostParts} дет., ${inc.fixCostMeds} преп.).`);
      this.render();
      return;
    }
    this.state.parts -= inc.fixCostParts;
    this.state.meds -= inc.fixCostMeds;
    this.state.morale = clamp(this.state.morale + 4, 0, 100);
    this._pushLog(`УСТРАНЕНО: ${inc.rewardText}`);
    room.incident = null;
    this.onSound("collect");
    this._saveState();
    this.render();
  }

  _startExpedition() {
    if (this.state.expedition) return;
    const secRoom = this.state.rooms.security;
    const squad = 10;
    if (secRoom.staff < squad + 10) {
      this.onSound("error");
      this._pushLog("Для вылазки нужно минимум 20 бойцов в Шлюзе-01.");
      this.render();
      return;
    }
    secRoom.staff -= squad;
    const route = EXPEDITION_LOGS[Math.floor(Math.random() * EXPEDITION_LOGS.length)];
    this.state.expedition = {
      squad,
      place: route.place,
      partsRange: route.parts,
      medsRange: route.meds,
      note: route.note,
      remaining: 22,
      total: 22
    };
    this.onSound("switch");
    this.onExpeditionChange(true);
    this._pushLog(`ШЛЮЗ-01 ОТКРЫТ: отряд (${squad} чел.) ушёл в сектор «${route.place}».`);
    this._saveState();
    this.render();
  }

  _triggerExpansion() {
    if (!this._canExpand()) return;
    const nextPrestige = this.state.prestige + 1;
    const keepDiff = this.state.difficulty;
    this.state = this._defaultState(nextPrestige);
    this.state.difficulty = keepDiff;
    this.onSound("upgrade");
    this._saveState();
    this.onSlotsChange(this.state.slots);
    this.render();
  }

  _triggerValentineProtocol() {
    if (!this.isValentineMode || this.state.d4cCooldown > 0) return;
    this.state.power = clamp(this.state.power + 18, 0, 100);
    this.state.water = clamp(this.state.water + 18, 0, 100);
    this.state.food = clamp(this.state.food + 18, 0, 100);
    this.state.morale = clamp(this.state.morale + 20, 0, 100);
    this.state.parts += 20;
    this.state.d4cCooldown = 45;
    Object.values(this.state.rooms).forEach((r) => { r.incident = null; });
    this.onSound("upgrade");
    this._pushLog("ПРОТОКОЛ D4C: резервы пополнены (+18% ресурсам, +20 дет., все ЧП сняты).");
    this._saveState();
    this.render();
  }

  _tick(dtSec) {
    if (this.speed === 0) return;
    const step = dtSec * this.speed;
    const diff = DIFFICULTIES[this.state.difficulty] || DIFFICULTIES.normal;
    const season = SEASONS[this.state.seasonIdx] || SEASONS[0];
    let needsFullRender = false;

    this.state.cycleClock += step;
    if (this.state.cycleClock >= 15) {
      this.state.cycleClock -= 15;
      this.state.cycle += 1;
      if (this.state.cycle % 4 === 0) {
        this.state.seasonIdx = (this.state.seasonIdx + 1) % SEASONS.length;
        this._pushLog(`ОБСТАНОВКА НА ПОВЕРХНОСТИ: ${SEASONS[this.state.seasonIdx].label}.`);
      }
      needsFullRender = true;
    }

    if (this.state.d4cCooldown > 0) {
      this.state.d4cCooldown = Math.max(0, this.state.d4cCooldown - step);
    }

    const genBonus = Math.max(0.65, 1 - this._countBuilding("aux_gen") * 0.1);
    const totalLevels = Object.values(this.state.rooms).reduce((s, r) => s + r.level, 0);
    this.state.power = clamp(this.state.power - (0.3 + totalLevels * 0.03) * diff.drainMult * season.powerDrain * genBonus * step, 0, 100);
    this.state.water = clamp(this.state.water - 0.35 * diff.drainMult * season.waterDrain * step, 0, 100);
    this.state.food = clamp(this.state.food - 0.34 * diff.drainMult * season.foodDrain * step, 0, 100);

    const lowCount = [this.state.power, this.state.water, this.state.food].filter((v) => v < 25).length;
    if (lowCount > 0) {
      this.state.morale = clamp(this.state.morale - lowCount * 0.42 * diff.drainMult * step, 0, 100);
    } else if (this.state.power > 65 && this.state.water > 65 && this.state.food > 65) {
      this.state.morale = clamp(this.state.morale + (0.14 + this._countBuilding("quarters") * 0.08) * step, 0, 100);
    }

    ROOM_DEFS.forEach((def) => {
      const room = this.state.rooms[def.id];
      if (room.incident) {
        const d = room.incident.drain;
        if (d.power) this.state.power = clamp(this.state.power - d.power * diff.drainMult * step, 0, 100);
        if (d.water) this.state.water = clamp(this.state.water - d.water * diff.drainMult * step, 0, 100);
        if (d.food) this.state.food = clamp(this.state.food - d.food * diff.drainMult * step, 0, 100);
        if (d.morale) this.state.morale = clamp(this.state.morale - d.morale * diff.drainMult * step, 0, 100);
        return;
      }
      if (room.ready || room.staff <= 0) return;
      const cap = this._roomCapacity(def, room);
      const speedFactor = (0.35 + (room.staff / cap) * 0.95) * (0.7 + (this.state.morale / 100) * 0.45);
      const powerPenalty = def.id !== "reactor" && this.state.power < 15 ? 0.35 : 1;
      room.progress = Math.min(100, room.progress + (100 / def.cycleSec) * speedFactor * powerPenalty * step);
      if (room.progress >= 100) {
        room.ready = true;
        needsFullRender = true;
      }
    });

    if (this.state.expedition) {
      this.state.expedition.remaining -= step;
      if (this.state.expedition.remaining <= 0) {
        const exp = this.state.expedition;
        const depotMult = 1 + this._countBuilding("depot5") * 0.25;
        const foundParts = Math.round(randInt(exp.partsRange[0], exp.partsRange[1]) * depotMult);
        const foundMeds = randInt(exp.medsRange[0], exp.medsRange[1]);
        this.state.parts += foundParts;
        this.state.meds += foundMeds;
        this.state.rooms.security.staff += exp.squad;
        this._pushLog(`ВЫЛАЗКА ЗАВЕРШЕНА (${exp.place}): +${foundParts} дет., +${foundMeds} преп. ${exp.note}`);
        this.state.expedition = null;
        this.onExpeditionChange(false);
        this.onSound("collect");
        needsFullRender = true;
      }
    }

    this.state.incidentTimer -= step;
    if (this.state.incidentTimer <= 0) {
      const secStaff = this.state.rooms.security.staff;
      this.state.incidentTimer = Math.round((randInt(24, 38) + Math.floor(secStaff / 15) * 3) * diff.incMult);
      const activeIncidents = Object.values(this.state.rooms).filter((r) => r.incident).length;
      if (activeIncidents < 2) {
        this._triggerIncident();
        this.onSound("alarm");
        needsFullRender = true;
      }
    }

    this._saveState();
    this.onUpdateProgress(this.getSummary());
    if (needsFullRender) this.render();
    else this._updateLiveBars();
  }

  _updateLiveBars() {
    [
      ["power", this.state.power],
      ["water", this.state.water],
      ["food", this.state.food],
      ["morale", this.state.morale]
    ].forEach(([key, val]) => {
      const rounded = Math.round(val);
      const valEl = this.mount.querySelector(`[data-sh-val="${key}"]`);
      const barEl = this.mount.querySelector(`[data-sh-bar="${key}"]`);
      if (valEl) valEl.textContent = `${rounded}%`;
      if (barEl) {
        barEl.style.width = `${rounded}%`;
        barEl.classList.toggle("is-low", rounded < 30);
      }
    });

    ROOM_DEFS.forEach((def) => {
      const pEl = this.mount.querySelector(`[data-sh-prog="${def.id}"]`);
      if (pEl) pEl.style.width = `${Math.round(this.state.rooms[def.id].progress)}%`;
    });

    const expEl = this.mount.querySelector("[data-sh-exp]");
    if (expEl && this.state.expedition) {
      expEl.textContent = `В ПУТИ: ${Math.ceil(this.state.expedition.remaining)} СЕК.`;
    }
  }

  _handleClick(event) {
    const btn = event.target.closest("[data-sh-act]");
    if (!btn) return;
    const act = btn.dataset.shAct;
    const roomId = btn.dataset.shRoom;

    if (act === "speed") {
      this.speed = Number(btn.dataset.shSpeed);
      this.onSound("switch");
      this.render();
    } else if (act === "diff") {
      this.state.difficulty = btn.dataset.shDiff;
      this.onSound("switch");
      this._pushLog(`СЛОЖНОСТЬ ИЗМЕНЕНА: ${DIFFICULTIES[this.state.difficulty].label}.`);
      this._saveState();
      this.render();
    } else if (act === "collect") {
      this._collectRoom(roomId);
    } else if (act === "collect-all") {
      this._collectAll();
    } else if (act === "staff") {
      this._adjustStaff(roomId, Number(btn.dataset.shDelta));
    } else if (act === "upgrade") {
      this._upgradeRoom(roomId);
    } else if (act === "rush") {
      this._rushRoom(roomId);
    } else if (act === "fix") {
      this._resolveIncident(roomId);
    } else if (act === "clear-slot") {
      this._clearSlot(btn.dataset.shSlot);
    } else if (act === "build-slot") {
      this._buildInSlot(btn.dataset.shSlot, btn.dataset.shBp);
    } else if (act === "expedition") {
      this._startExpedition();
    } else if (act === "expand") {
      this._triggerExpansion();
    } else if (act === "d4c") {
      this._triggerValentineProtocol();
    } else if (act === "open-npc") {
      this.onSound("click");
      this.onOpenResident(btn.dataset.shNpc, roomId);
    } else if (act === "open-map") {
      const target = ROOM_TO_MAP[roomId];
      if (target) {
        this.onSound("switch");
        this.onOpenMapRoom(target.roomId, target.floorId);
      }
    } else if (act === "reset") {
      this.state = this._defaultState(0);
      this._saveState();
      this.onExpeditionChange(false);
      this.onSlotsChange(this.state.slots);
      this.onSound("switch");
      this.render();
    }
  }

  render() {
    const s = this.state;
    const free = this._freeStaff();
    const readyCount = Object.values(s.rooms).filter((r) => r.ready).length;
    const season = SEASONS[s.seasonIdx] || SEASONS[0];

    const topMeters = [
      { id: "power", label: "ЭНЕРГИЯ", val: Math.round(s.power) },
      { id: "water", label: "ВОДА", val: Math.round(s.water) },
      { id: "food", label: "ПАЙКИ", val: Math.round(s.food) },
      { id: "morale", label: "МОРАЛЬ", val: Math.round(s.morale) }
    ];

    const roomsHtml = ROOM_DEFS.map((def) => {
      const r = s.rooms[def.id];
      const cap = this._roomCapacity(def, r);
      const upgCost = this._upgradeCost(r);
      const risk = this._rushRisk(r);
      const crew = getResidentsByShelterRoom(def.id);

      const crewHtml = crew.length
        ? `<div class="mini-crew-strip">${crew
            .map(
              (npc) => `<button type="button" class="mini-crew-chip" data-sh-act="open-npc" data-sh-room="${def.id}" data-sh-npc="${npc.id}" title="${npc.role}">
                ${renderPortraitSVG(npc, 26)}<span>${npc.name.split(" ")[0]}</span>
              </button>`
            )
            .join("")}</div>`
        : "";

      const incidentHtml = r.incident
        ? `
          <div class="sh-incident-box">
            <strong>ЧП: ${r.incident.title}</strong>
            <p>${r.incident.text}</p>
            <button type="button" class="sh-btn sh-btn-danger" data-sh-act="fix" data-sh-room="${def.id}">
              УСТРАНИТЬ (${r.incident.fixCostParts} дет. / ${r.incident.fixCostMeds} преп.)
            </button>
          </div>`
        : "";

      return `
        <article class="sh-room ${r.incident ? "is-alert" : ""} ${r.ready ? "is-ready" : ""}">
          <div class="sh-room-head">
            <div>
              <span class="sh-room-code">[${def.code}] ${def.floor} • МК-${r.level}</span>
              <h3>${def.name}</h3>
            </div>
            <div style="display:flex; gap:5px; align-items:center;">
              <button type="button" class="sh-mini" data-sh-act="open-map" data-sh-room="${def.id}" title="Показать отсек на 3D-карте">3D</button>
              <span class="sh-room-res">${def.resLabel}</span>
            </div>
          </div>
          <div class="sh-room-desc">${def.desc}</div>
          ${crewHtml}
          <div class="sh-staff-row">
            <span>СМЕНА: <strong>${r.staff} / ${cap}</strong></span>
            <div class="sh-staff-btns">
              <button type="button" class="sh-mini" data-sh-act="staff" data-sh-room="${def.id}" data-sh-delta="-5">-5</button>
              <button type="button" class="sh-mini" data-sh-act="staff" data-sh-room="${def.id}" data-sh-delta="5">+5</button>
            </div>
          </div>
          <div class="sh-prog-track"><div class="sh-prog-fill" data-sh-prog="${def.id}" style="width:${Math.round(r.progress)}%"></div></div>
          ${incidentHtml}
          <div class="sh-room-actions">
            ${
              r.ready
                ? `<button type="button" class="sh-btn sh-btn-collect" data-sh-act="collect" data-sh-room="${def.id}">СОБРАТЬ</button>`
                : `<button type="button" class="sh-btn" data-sh-act="rush" data-sh-room="${def.id}" ${r.incident || r.staff === 0 ? "disabled" : ""}>УСКОРИТЬ (${risk}%)</button>`
            }
            <button type="button" class="sh-btn" data-sh-act="upgrade" data-sh-room="${def.id}" ${s.parts < upgCost ? "disabled" : ""}>МК-${r.level + 1} (${upgCost} дет.)</button>
          </div>
        </article>`;
    }).join("");

    const slotsHtml = s.slots.map((slot) => {
      if (slot.state === "rubble") {
        return `
          <div class="sh-slot is-rubble">
            <div class="sh-slot-head"><strong>[${slot.code}] ЗАВАЛЕННЫЙ ОТСЕК</strong><span>ПОРОДА</span></div>
            <p>Расчистите завал, чтобы построить дополнительный модуль бункера на 3D-карте.</p>
            <button type="button" class="sh-btn" data-sh-act="clear-slot" data-sh-slot="${slot.id}" ${s.parts < slot.clearCost ? "disabled" : ""}>РАСЧИСТИТЬ (${slot.clearCost} дет.)</button>
          </div>`;
      }
      if (slot.state === "empty") {
        return `
          <div class="sh-slot is-empty">
            <div class="sh-slot-head"><strong>[${slot.code}] СВОБОДНАЯ ЯЧЕЙКА</strong><span>СТРОЙКА</span></div>
            <div class="sh-bp-grid">
              ${BUILD_BLUEPRINTS.map(
                (bp) => `<button type="button" class="sh-btn" title="${bp.effect}" data-sh-act="build-slot" data-sh-slot="${slot.id}" data-sh-bp="${bp.id}" ${s.parts < bp.cost ? "disabled" : ""}>${bp.name} (${bp.cost})</button>`
              ).join("")}
            </div>
          </div>`;
      }
      const bp = BUILD_BLUEPRINTS.find((b) => b.id === slot.building);
      return `
        <div class="sh-slot is-built">
          <div class="sh-slot-head"><strong>[${slot.code}] ${bp ? bp.name.toUpperCase() : "МОДУЛЬ"}</strong><span>АКТИВЕН</span></div>
          <p>${bp ? bp.effect : ""}</p>
        </div>`;
    }).join("");

    const expHtml = s.expedition
      ? `<span class="sh-exp-status" data-sh-exp>В ПУТИ (${s.expedition.place}): ${Math.ceil(s.expedition.remaining)} СЕК.</span>`
      : `<button type="button" class="sh-btn sh-btn-collect" data-sh-act="expedition">ВЫЛАЗКА (10 БОЙЦОВ)</button>`;

    const expandBtn = this._canExpand()
      ? `<button type="button" class="sh-btn sh-btn-gold" data-sh-act="expand">РАСШИРЕНИЕ ×${s.prestige + 2}</button>`
      : "";

    const d4cBtn = this.isValentineMode
      ? `<button type="button" class="sh-btn sh-btn-gold" data-sh-act="d4c" ${s.d4cCooldown > 0 ? "disabled" : ""}>${
          s.d4cCooldown > 0 ? `D4C (${Math.ceil(s.d4cCooldown)}с)` : "ПРОТОКОЛ D4C"
        }</button>`
      : "";

    this.mount.innerHTML = `
      <div class="sh-top-bar">
        <div class="sh-meters">
          ${topMeters
            .map(
              (m) => `
            <div class="sh-meter">
              <div class="sh-meter-head"><span>${m.label}</span><strong data-sh-val="${m.id}">${m.val}%</strong></div>
              <div class="sh-meter-track"><div class="sh-meter-fill ${m.val < 30 ? "is-low" : ""}" data-sh-bar="${m.id}" style="width:${m.val}%"></div></div>
            </div>`
            )
            .join("")}
        </div>

        <div class="sh-stock-row">
          <span>ЦИКЛ: <strong>${s.cycle}</strong></span>
          <span>ОБСТАНОВКА: <strong>${season.label}</strong></span>
          <span>ДЕТАЛИ+: <strong>${s.parts}</strong></span>
          <span>ПРЕПАРАТЫ: <strong>${s.meds}</strong></span>
          <span>РЕЗЕРВ: <strong>${free}</strong> (ГРАЖД.: ${BASE_CIVILIANS})</span>
          ${s.prestige > 0 ? `<span>БОНУС: <strong>+${s.prestige * 25}%</strong></span>` : ""}
        </div>

        <div class="sh-toolbar">
          <div class="sh-speed-group">
            <button type="button" class="sh-btn ${this.speed === 0 ? "is-active" : ""}" data-sh-act="speed" data-sh-speed="0">ПАУЗА</button>
            <button type="button" class="sh-btn ${this.speed === 1 ? "is-active" : ""}" data-sh-act="speed" data-sh-speed="1">1×</button>
            <button type="button" class="sh-btn ${this.speed === 2 ? "is-active" : ""}" data-sh-act="speed" data-sh-speed="2">2×</button>
            ${Object.values(DIFFICULTIES)
              .map(
                (d) => `<button type="button" class="sh-btn ${s.difficulty === d.id ? "is-active" : ""}" data-sh-act="diff" data-sh-diff="${d.id}">${d.label}</button>`
              )
              .join("")}
          </div>
          <div class="sh-action-group">
            <button type="button" class="sh-btn ${readyCount > 0 ? "sh-btn-collect" : ""}" data-sh-act="collect-all" ${readyCount === 0 ? "disabled" : ""}>СОБРАТЬ ВСЁ (${readyCount})</button>
            ${expHtml}
            ${expandBtn}
            ${d4cBtn}
            <button type="button" class="sh-btn" data-sh-act="reset">СБРОС</button>
          </div>
        </div>
      </div>

      <div class="sh-main-grid">
        <div class="sh-left-col">
          <div class="sh-rooms-grid">${roomsHtml}</div>
          <div class="sh-build-title">СТРОИТЕЛЬСТВО И РАСШИРЕНИЕ ОТСЕКОВ (СИНХРОНИЗИРОВАНО С 3D-КАРТОЙ)</div>
          <div class="sh-slots-grid">${slotsHtml}</div>
        </div>
        <aside class="sh-log-pane">
          <div class="sh-log-title">ЖУРНАЛ ОПЕРАТИВНОЙ СМЕНЫ ГРК-01</div>
          <div class="sh-log-list">${s.logs.map((line) => `<div class="sh-log-item">${line}</div>`).join("")}</div>
        </aside>
      </div>
    `;
  }

  start() {
    this.onSlotsChange(this.state.slots);
    this.render();
    if (this.timerId) return;
    this.timerId = setInterval(() => this._tick(0.25), 250);
  }

  stop() {
    if (this.timerId) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
  }
}