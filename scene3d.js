import * as THREE from "three";

const THEME_HEX = {
  green: 0x3dff72,
  amber: 0xffb62e,
  white: 0xd8ebff,
  valentine: 0xffc86b
};

function makeWoodTexture() {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#3a2617";
  ctx.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 2) {
    const shade = 44 + Math.sin(y * 0.08) * 9 + (Math.random() * 12 - 6);
    ctx.fillStyle = `rgb(${shade + 18}, ${shade}, ${shade - 16})`;
    ctx.fillRect(0, y, 512, 2);
  }
  ctx.strokeStyle = "rgba(18, 9, 4, 0.28)";
  for (let i = 0; i < 56; i++) {
    ctx.beginPath();
    ctx.moveTo(0, Math.random() * 512);
    ctx.bezierCurveTo(170, Math.random() * 512, 340, Math.random() * 512, 512, Math.random() * 512);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

function makeMetalBumpTexture() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#808080";
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 900; i++) {
    const v = 110 + Math.floor(Math.random() * 36);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(Math.random() * 256, Math.random() * 256, 6 + Math.random() * 18, 1);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function makeTerminalScreenTexture() {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 384;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#041106";
  ctx.fillRect(0, 0, 512, 384);
  ctx.strokeStyle = "rgba(61, 255, 114, 0.38)";
  ctx.lineWidth = 4;
  ctx.strokeRect(14, 14, 484, 356);
  ctx.fillStyle = "#3dff72";
  ctx.font = "bold 21px monospace";
  ctx.fillText("LARVINIA-OS v4.6 // ГРК-01", 30, 58);
  ctx.fillRect(30, 72, 452, 2);
  ctx.font = "17px monospace";
  const lines = [
    "> [01] ГОСУДАРСТВО И ЛОР",
    "> [02] ВНУТРЕННИЕ ФРАКЦИИ (6)",
    "> [03] 3D-БУНКЕР + ПОВЕРХНОСТЬ",
    "> [04] ЛИЧНЫЙ СОСТАВ: 320 / ДОСЬЕ",
    "> [05] ВЕДОМСТВА АППАРАТА",
    "> [06] СЕКТОР ОМЕГА [ДОСТУП]",
    "",
    "НАЖМИТЕ ДЛЯ ВХОДА В ТЕРМИНАЛ_"
  ];
  lines.forEach((line, i) => ctx.fillText(line, 32, 110 + i * 30));
  ctx.fillStyle = "rgba(0, 0, 0, 0.24)";
  for (let y = 0; y < 384; y += 4) ctx.fillRect(0, y, 512, 2);
  return new THREE.CanvasTexture(c);
}

function makeReactorFaceTexture() {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#09120a";
  ctx.fillRect(0, 0, 512, 256);
  ctx.strokeStyle = "#3dff72";
  ctx.lineWidth = 3;
  ctx.strokeRect(12, 12, 488, 232);
  ctx.fillStyle = "#3dff72";
  ctx.font = "bold 20px monospace";
  ctx.fillText("ЩИТ ЭНЕРГОУЗЛА // ЯРУС -4", 26, 48);
  const labels = ["СУЗ", "1К", "СКВ", "ТГ-1", "ТГ-2", "АЗ-5"];
  const heights = [108, 92, 86, 98, 76, 62];
  labels.forEach((lbl, i) => {
    const x = 36 + i * 76;
    ctx.strokeStyle = "rgba(61,255,114,0.4)";
    ctx.lineWidth = 2;
    ctx.strokeRect(x, 70, 44, 124);
    ctx.fillStyle = i === 5 ? "#ff4c3b" : i === 0 ? "#ffb62e" : "#3dff72";
    ctx.fillRect(x + 6, 190 - heights[i], 32, heights[i]);
    ctx.fillStyle = "#b8f7c7";
    ctx.font = "bold 14px monospace";
    ctx.fillText(lbl, x + 4, 218);
  });
  return new THREE.CanvasTexture(c);
}

function makeShelterPadTexture() {
  const c = document.createElement("canvas");
  c.width = 384;
  c.height = 288;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#071409";
  ctx.fillRect(0, 0, 384, 288);
  ctx.strokeStyle = "#3dff72";
  ctx.lineWidth = 4;
  ctx.strokeRect(10, 10, 364, 268);
  ctx.fillStyle = "#3dff72";
  ctx.font = "bold 19px monospace";
  ctx.fillText("УПРАВЛЕНИЕ ГРК-01", 24, 44);
  ctx.font = "14px monospace";
  ctx.fillText("ШТАТ: 235 + 85 ГРАЖД.", 24, 70);
  const bars = [
    ["ЭНЕРГ.", 0.78, "#3dff72"],
    ["ВОДА", 0.74, "#4ce3ff"],
    ["ПАЙКИ", 0.72, "#ffb62e"],
    ["МОРАЛЬ", 0.8, "#7aff9a"]
  ];
  bars.forEach(([lbl, pct, col], i) => {
    const y = 104 + i * 38;
    ctx.fillStyle = "#b8f7c7";
    ctx.fillText(lbl, 24, y + 14);
    ctx.strokeStyle = "rgba(61,255,114,0.45)";
    ctx.strokeRect(108, y, 242, 18);
    ctx.fillStyle = col;
    ctx.fillRect(111, y + 3, 236 * pct, 12);
  });
  return new THREE.CanvasTexture(c);
}

function makeRadioDialTexture(freq = 95.0) {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 160;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#0a170b";
  ctx.fillRect(0, 0, 512, 160);
  ctx.strokeStyle = "#48f278";
  ctx.lineWidth = 2;
  ctx.strokeRect(10, 10, 492, 140);
  ctx.fillStyle = "#91ffad";
  ctx.font = "bold 22px monospace";
  const marks = ["88", "92", "96", "100", "104", "108"];
  marks.forEach((m, i) => {
    const x = 34 + i * 86;
    ctx.fillText(m, x, 54);
    ctx.fillRect(x + 12, 66, 2, 34);
    if (i < marks.length - 1) ctx.fillRect(x + 55, 76, 2, 20);
  });
  const ratio = Math.min(1, Math.max(0, (freq - 88) / 20));
  ctx.fillStyle = "#e84838";
  ctx.fillRect(46 + ratio * 430 - 2, 20, 4, 118);
  ctx.fillStyle = "#62e685";
  ctx.font = "17px monospace";
  ctx.fillText(`ВОЛНА-7 // ${freq.toFixed(1)} МГц`, 146, 134);
  return new THREE.CanvasTexture(c);
}

function makeFolderTexture() {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 640;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#c4a774";
  ctx.fillRect(0, 0, 512, 640);
  ctx.strokeStyle = "#6c5633";
  ctx.lineWidth = 8;
  ctx.strokeRect(20, 20, 472, 600);
  ctx.fillStyle = "#1f1911";
  ctx.textAlign = "center";
  ctx.font = "bold 24px monospace";
  ctx.fillText("ДЕЛО № 00-У // 9 ГЛАВ", 256, 94);
  ctx.font = "bold 40px Georgia, serif";
  ctx.fillText("ВРЕМЕННЫЙ", 256, 230);
  ctx.fillText("УСТАВ ФУЛ", 256, 282);
  ctx.font = "22px Georgia, serif";
  ctx.fillText("Федеральное Управление", 256, 355);
  ctx.fillText("Ларвинии • ГРК-01", 256, 390);
  ctx.save();
  ctx.translate(256, 510);
  ctx.rotate(-0.08);
  ctx.strokeStyle = "#8a1b1b";
  ctx.fillStyle = "#8a1b1b";
  ctx.lineWidth = 5;
  ctx.strokeRect(-145, -34, 290, 68);
  ctx.font = "bold 22px monospace";
  ctx.fillText("ДЕЙСТВУЮЩАЯ РЕДАКЦИЯ", 0, 8);
  ctx.restore();
  return new THREE.CanvasTexture(c);
}

function makeDispatchPaperTexture() {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 384;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#e6dbc0";
  ctx.fillRect(0, 0, 512, 384);
  ctx.strokeStyle = "#2b241c";
  ctx.lineWidth = 4;
  ctx.strokeRect(18, 18, 476, 348);
  ctx.fillStyle = "#1c1813";
  ctx.font = "bold 20px monospace";
  ctx.fillText("ВХОДЯЩИЕ ДОНЕСЕНИЯ // ГРК-01", 36, 62);
  ctx.fillRect(36, 76, 440, 2);
  ctx.fillStyle = "#4d4436";
  ctx.font = "16px monospace";
  ctx.fillText("НА РАССМОТРЕНИЕ ГОССОВЕТА", 36, 114);
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = "rgba(35, 30, 22, 0.45)";
    ctx.fillRect(36, 142 + i * 24, 340 + ((i * 37) % 85), 6);
  }
  ctx.save();
  ctx.translate(360, 298);
  ctx.rotate(-0.14);
  ctx.strokeStyle = "#8e1c1c";
  ctx.fillStyle = "#8e1c1c";
  ctx.lineWidth = 4;
  ctx.strokeRect(-92, -24, 184, 48);
  ctx.font = "bold 20px monospace";
  ctx.fillText("СРОЧНО • ВИЗА", -76, 7);
  ctx.restore();
  return new THREE.CanvasTexture(c);
}

function makeNotebookTexture() {
  const c = document.createElement("canvas");
  c.width = 384;
  c.height = 512;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#2f2923";
  ctx.fillRect(0, 0, 384, 512);
  ctx.fillStyle = "#1b1713";
  ctx.fillRect(0, 0, 34, 512);
  ctx.fillStyle = "#e4d8bb";
  ctx.fillRect(68, 120, 260, 148);
  ctx.strokeStyle = "#7e6e50";
  ctx.lineWidth = 4;
  ctx.strokeRect(68, 120, 260, 148);
  ctx.fillStyle = "#1e1913";
  ctx.textAlign = "center";
  ctx.font = "bold 22px monospace";
  ctx.fillText("СЛУЖЕБНЫЙ", 198, 174);
  ctx.fillText("БЛОКНОТ", 198, 206);
  ctx.font = "17px monospace";
  ctx.fillText("Архив ГРК-01", 198, 244);
  return new THREE.CanvasTexture(c);
}

function makeNameplateTexture(isValentine = false, altText = false) {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext("2d");
  ctx.fillStyle = isValentine ? "#4a2434" : "#221810";
  ctx.fillRect(0, 0, 512, 128);
  ctx.strokeStyle = isValentine ? "#ffd166" : "#b8964c";
  ctx.lineWidth = 8;
  ctx.strokeRect(8, 8, 496, 112);
  ctx.fillStyle = isValentine ? "#ffe196" : "#dec17c";
  ctx.textAlign = "center";
  ctx.font = "bold 29px Georgia, serif";
  if (isValentine) {
    ctx.fillText(altText ? "РЕЖИМ ПРЕДСЕДАТЕЛЯ" : "А. ВАЛЕНТАЙН // D4C", 256, 62);
    ctx.font = "bold 16px monospace";
    ctx.fillText(altText ? "ДОСТУП КО ВСЕМ ЯРУСАМ" : "ПРОТОКОЛ ПЕРВОЙ САЛФЕТКИ", 256, 98);
  } else {
    ctx.fillText(altText ? "УРОВЕНЬ -2 • ШТАТ 320" : "ГРК-01 • КАБИНЕТ УЧЁТА", 256, 62);
    ctx.font = "bold 16px monospace";
    ctx.fillText(altText ? "ШЛЮЗ-01 ГЕРМЕТИЧЕН" : "ФЕДЕРАЛЬНОЕ УПРАВЛЕНИЕ ЛАРВИНИИ", 256, 98);
  }
  return new THREE.CanvasTexture(c);
}

function makeRoomLabelSprite(code, shortName, colorHex = 0x3dff72) {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 64;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "rgba(3, 10, 5, 0.86)";
  ctx.fillRect(6, 10, 244, 44);
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 2;
  ctx.strokeRect(6, 10, 244, 44);
  ctx.fillStyle = "#ffffff";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "bold 21px monospace";
  ctx.fillText(`[${code}] ${shortName}`, 128, 33);

  const tex = new THREE.CanvasTexture(c);
  tex.minFilter = THREE.LinearFilter;
  const mat = new THREE.SpriteMaterial({
    map: tex,
    color: colorHex,
    transparent: true,
    opacity: 0.9,
    depthTest: false
  });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(2.3, 0.56, 1);
  return { sprite, mat };
}

export class DeskScene3D {
  constructor(mount, callbacks) {
    this.mount = mount;
    this.callbacks = callbacks;
    this.running = false;
    this.lampOn = true;
    this.emergencyMode = false;
    this.valentineMode = false;
    this.plateAlt = false;
    this.hoveredAction = null;
    this.mouseNdc = new THREE.Vector2(0, 0);
    this.raycaster = new THREE.Raycaster();
    this.interactables = [];
    this.interactiveGroups = new Map();
    this.steamParticles = [];
    this.isTouchDevice = window.matchMedia("(pointer: coarse)").matches;

    this.animState = { mugSip: 0, plateHop: 0, lampPull: 0 };

    this.baseCamPos = new THREE.Vector3(0, 4.2, 6.25);
    this.baseLookAt = new THREE.Vector3(0, 0.62, -0.05);
    this.targetCamPos = this.baseCamPos.clone();
    this.targetLookAt = this.baseLookAt.clone();
    this.currentLookAt = this.baseLookAt.clone();
    this.transitionTimer = null;
    this.pointerDownPos = null;

    this._initScene();
    this._buildCabinet();
    this._applyResponsiveCamera();
    this._bindEvents();
  }

  _initScene() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x090806);
    this.scene.fog = new THREE.FogExp2(0x090806, 0.052);

    const w = this.mount.clientWidth || window.innerWidth;
    const h = this.mount.clientHeight || window.innerHeight;
    this.camera = new THREE.PerspectiveCamera(45, w / h, 0.1, 50);
    this.camera.position.copy(this.baseCamPos);
    this.camera.lookAt(this.baseLookAt);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(w, h);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.18;
    this.mount.innerHTML = "";
    this.mount.appendChild(this.renderer.domElement);
  }

  _applyResponsiveCamera() {
    const w = this.mount.clientWidth || window.innerWidth;
    const h = this.mount.clientHeight || window.innerHeight;
    const aspect = w / Math.max(h, 1);

    if (aspect < 0.72) {
      this.camera.fov = 56;
      this.baseCamPos.set(0, 6.5, 9.2);
      this.baseLookAt.set(0, 0.42, 0.1);
    } else if (aspect < 1.15) {
      this.camera.fov = 50;
      this.baseCamPos.set(0, 5.2, 7.6);
      this.baseLookAt.set(0, 0.55, 0.05);
    } else {
      this.camera.fov = 44;
      this.baseCamPos.set(0, 4.2, 6.2);
      this.baseLookAt.set(0, 0.62, -0.05);
    }
    this.camera.aspect = aspect;
    this.camera.updateProjectionMatrix();

    if (!this.transitionTimer) {
      this.targetCamPos.copy(this.baseCamPos);
      this.targetLookAt.copy(this.baseLookAt);
    }
  }

  _registerInteractive(group, action, label, camPos, lookAt, hoverLift = 0.05) {
    group.userData = {
      action,
      label,
      camPos,
      lookAt,
      baseY: group.position.y,
      baseRotZ: group.rotation.z,
      hoverLift
    };
    this.interactiveGroups.set(action, group);
    group.traverse((child) => {
      if (child.isMesh) {
        child.userData.action = action;
        child.userData.label = label;
        child.userData.rootGroup = group;
        this.interactables.push(child);
      }
    });
  }

  _buildMug() {
    const mugGroup = new THREE.Group();
    mugGroup.position.set(1.52, 0, 0.84);
    mugGroup.rotation.y = -0.58;

    const points = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.2, 0.0),
      new THREE.Vector2(0.22, 0.04),
      new THREE.Vector2(0.23, 0.37),
      new THREE.Vector2(0.21, 0.39),
      new THREE.Vector2(0.185, 0.37),
      new THREE.Vector2(0.175, 0.05),
      new THREE.Vector2(0.0, 0.05)
    ];

    const ceramicMat = new THREE.MeshStandardMaterial({ color: 0xd9d0be, roughness: 0.34, metalness: 0.08 });
    const body = new THREE.Mesh(new THREE.LatheGeometry(points, 28), ceramicMat);
    body.castShadow = true;
    body.receiveShadow = true;
    mugGroup.add(body);

    const stripe = new THREE.Mesh(
      new THREE.CylinderGeometry(0.232, 0.231, 0.045, 28, 1, true),
      new THREE.MeshStandardMaterial({ color: 0x264830, roughness: 0.45 })
    );
    stripe.position.y = 0.27;
    mugGroup.add(stripe);

    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.025, 12, 22, Math.PI * 1.15), ceramicMat);
    handle.position.set(0.21, 0.21, 0);
    handle.rotation.z = -Math.PI / 2 - 0.12;
    handle.castShadow = true;
    mugGroup.add(handle);

    const coffee = new THREE.Mesh(
      new THREE.CircleGeometry(0.18, 22),
      new THREE.MeshStandardMaterial({ color: 0x241309, roughness: 0.18, metalness: 0.15 })
    );
    coffee.rotation.x = -Math.PI / 2;
    coffee.position.y = 0.32;
    mugGroup.add(coffee);

    const saucer = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.25, 0.026, 26),
      new THREE.MeshStandardMaterial({ color: 0xbfb5a1, roughness: 0.45 })
    );
    saucer.position.y = 0.013;
    saucer.receiveShadow = true;
    mugGroup.add(saucer);

    const steamMat = new THREE.MeshBasicMaterial({ color: 0xeae2d2, transparent: true, opacity: 0.16, depthWrite: false });
    for (let i = 0; i < 6; i++) {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(0.055 + i * 0.008, 8, 8), steamMat.clone());
      puff.position.set((Math.random() - 0.5) * 0.08, 0.38 + i * 0.12, (Math.random() - 0.5) * 0.08);
      puff.userData.phase = i * 1.1;
      mugGroup.add(puff);
      this.steamParticles.push(puff);
    }

    this.mugGroup = mugGroup;
    this.scene.add(mugGroup);
    this._registerInteractive(
      mugGroup,
      "mug",
      "[ЛКМ] КРУЖКА С КОФЕ — СДЕЛАТЬ ГЛОТОК НА СМЕНЕ",
      this.baseCamPos,
      this.baseLookAt,
      0.04
    );
  }

  _buildCabinet() {
    this.ambientLight = new THREE.AmbientLight(0xdcc9a8, 0.46);
    this.scene.add(this.ambientLight);

    this.fillLight = new THREE.DirectionalLight(0x9cb4c9, 0.44);
    this.fillLight.position.set(3.5, 5.2, 4.0);
    this.scene.add(this.fillLight);

    this.lampSpot = new THREE.SpotLight(0xffcf88, 46, 21, Math.PI / 2.6, 0.55, 1.25);
    this.lampSpot.position.set(-3.15, 3.2, -0.55);
    this.lampSpot.target.position.set(0.15, 0, 0.45);
    this.lampSpot.castShadow = true;
    this.lampSpot.shadow.mapSize.set(1024, 1024);
    this.lampSpot.shadow.bias = -0.0007;
    this.scene.add(this.lampSpot);
    this.scene.add(this.lampSpot.target);

    this.screenGlow = new THREE.PointLight(0x3dff72, 3.2, 5.4, 1.7);
    this.screenGlow.position.set(-1.35, 1.35, -0.05);
    this.scene.add(this.screenGlow);

    this.reactorGlow = new THREE.PointLight(0x4eff86, 1.7, 3.8, 1.8);
    this.reactorGlow.position.set(0.85, 0.9, -0.55);
    this.scene.add(this.reactorGlow);

    this.radioGlow = new THREE.PointLight(0x4eff86, 1.5, 4.0, 1.8);
    this.radioGlow.position.set(2.85, 0.9, 0.15);
    this.scene.add(this.radioGlow);

    this.alarmLight = new THREE.PointLight(0xff2a1a, 0, 16, 1.5);
    this.alarmLight.position.set(0, 3.8, 0.8);
    this.scene.add(this.alarmLight);

    const wallTexLoader = new THREE.TextureLoader();
    const bgPlaneMat = new THREE.MeshStandardMaterial({ color: 0x26211c, roughness: 0.92, metalness: 0.1 });
    wallTexLoader.load("assets/bg-entry.jpg", (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      bgPlaneMat.map = tex;
      bgPlaneMat.color.setHex(0x73675a);
      bgPlaneMat.needsUpdate = true;
    });

    const backWall = new THREE.Mesh(new THREE.PlaneGeometry(19.5, 10.2), bgPlaneMat);
    backWall.position.set(0, 2.8, -4.4);
    this.scene.add(backWall);

    const woodTex = makeWoodTexture();
    const metalBump = makeMetalBumpTexture();
    const woodMat = new THREE.MeshStandardMaterial({
      map: woodTex,
      bumpMap: woodTex,
      bumpScale: 0.015,
      roughness: 0.66,
      metalness: 0.08
    });
    const deskTop = new THREE.Mesh(new THREE.BoxGeometry(10.0, 0.34, 5.4), woodMat);
    deskTop.position.set(0, -0.17, 0.25);
    deskTop.receiveShadow = true;
    this.scene.add(deskTop);

    const blotter = new THREE.Mesh(
      new THREE.BoxGeometry(6.2, 0.028, 2.85),
      new THREE.MeshStandardMaterial({ color: 0x1c2b20, roughness: 0.9 })
    );
    blotter.position.set(0.0, 0.014, 0.88);
    blotter.receiveShadow = true;
    this.scene.add(blotter);

    const caseMat = new THREE.MeshStandardMaterial({
      color: 0x393c34,
      roughness: 0.46,
      metalness: 0.52,
      bumpMap: metalBump,
      bumpScale: 0.012
    });
    const darkMetal = new THREE.MeshStandardMaterial({
      color: 0x181a16,
      roughness: 0.5,
      metalness: 0.6,
      bumpMap: metalBump,
      bumpScale: 0.01
    });
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xa88844, metalness: 0.82, roughness: 0.24 });

    const plateGroup = new THREE.Group();
    plateGroup.position.set(0.85, 0.14, 0.02);
    plateGroup.rotation.y = -0.05;
    const plateBase = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.26, 0.22), darkMetal);
    plateBase.rotation.x = -0.35;
    plateBase.castShadow = true;
    plateGroup.add(plateBase);
    this.nameplateMat = new THREE.MeshStandardMaterial({
      map: makeNameplateTexture(false, false),
      roughness: 0.32,
      metalness: 0.48
    });
    const plateFace = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.22), this.nameplateMat);
    plateFace.position.set(0, 0.01, 0.115);
    plateFace.rotation.x = -0.35;
    plateGroup.add(plateFace);
    this.plateGroup = plateGroup;
    this.scene.add(plateGroup);
    this._registerInteractive(
      plateGroup,
      "plate",
      "[ЛКМ] ТАБЛИЧКА КАБИНЕТА — ПЕРЕКЛЮЧИТЬ СВОДКУ ГРК-01",
      this.baseCamPos,
      this.baseLookAt,
      0.03
    );

    const termGroup = new THREE.Group();
    termGroup.position.set(-1.35, 0, -0.95);
    termGroup.rotation.y = 0.12;

    const crtBase = new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.22, 1.76), caseMat);
    crtBase.position.set(0, 0.11, 0.06);
    crtBase.castShadow = true;
    crtBase.receiveShadow = true;
    termGroup.add(crtBase);

    const crtBody = new THREE.Mesh(new THREE.BoxGeometry(2.16, 1.56, 1.46), caseMat);
    crtBody.position.set(0, 1.01, -0.05);
    crtBody.castShadow = true;
    crtBody.receiveShadow = true;
    termGroup.add(crtBody);

    const crtHood = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.1, 0.28), darkMetal);
    crtHood.position.set(0, 1.76, 0.74);
    termGroup.add(crtHood);

    const crtBack = new THREE.Mesh(new THREE.BoxGeometry(1.46, 1.08, 0.66), darkMetal);
    crtBack.position.set(0, 0.97, -0.93);
    crtBack.castShadow = true;
    termGroup.add(crtBack);

    const bezel = new THREE.Mesh(new THREE.BoxGeometry(1.92, 1.3, 0.12), darkMetal);
    bezel.position.set(0, 1.07, 0.67);
    termGroup.add(bezel);

    [[-0.98, 1.68], [0.98, 1.68], [-0.98, 0.36], [0.98, 0.36]].forEach(([bx, by]) => {
      const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.03, 6), brassMat);
      bolt.rotation.x = Math.PI / 2;
      bolt.position.set(bx, by, 0.69);
      termGroup.add(bolt);
    });

    const screenTex = makeTerminalScreenTexture();
    const screenPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(1.72, 1.12),
      new THREE.MeshStandardMaterial({
        map: screenTex,
        emissive: 0x1d7536,
        emissiveMap: screenTex,
        emissiveIntensity: 0.95,
        roughness: 0.2
      })
    );
    screenPlane.position.set(0, 1.07, 0.74);
    termGroup.add(screenPlane);

    for (let s = 0; s < 5; s++) {
      const vent = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.05, 0.85), darkMetal);
      vent.position.set(1.08, 0.76 + s * 0.13, -0.05);
      termGroup.add(vent);
    }

    const kbBase = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.11, 0.66), caseMat);
    kbBase.position.set(0, 0.08, 1.08);
    kbBase.rotation.x = 0.12;
    kbBase.castShadow = true;
    termGroup.add(kbBase);

    const keyMat = new THREE.MeshStandardMaterial({ color: 0x22241f, roughness: 0.65 });
    for (let r = 0; r < 4; r++) {
      for (let k = 0; k < 11; k++) {
        const key = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.045, 0.1), keyMat);
        key.position.set(-0.82 + k * 0.164, 0.155 - r * 0.015, 0.88 + r * 0.135);
        key.rotation.x = 0.12;
        termGroup.add(key);
      }
    }

    this.scene.add(termGroup);
    this._registerInteractive(
      termGroup,
      "terminal",
      "[ЛКМ] ТЕРМИНАЛ ЛРВ-57 — АРХИВ, ЖИТЕЛИ, 3D-БУНКЕР И ПОВЕРХНОСТЬ",
      new THREE.Vector3(-1.15, 1.48, 1.9),
      new THREE.Vector3(-1.35, 1.05, -0.85),
      0.02
    );

    const reactorGroup = new THREE.Group();
    reactorGroup.position.set(0.85, 0, -1.02);
    reactorGroup.rotation.y = -0.1;

    const rBox = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.66, 1.14), caseMat);
    rBox.position.set(0, 0.33, 0);
    rBox.castShadow = true;
    rBox.receiveShadow = true;
    reactorGroup.add(rBox);

    const rFaceTex = makeReactorFaceTexture();
    const rScreen = new THREE.Mesh(
      new THREE.PlaneGeometry(1.36, 0.64),
      new THREE.MeshStandardMaterial({
        map: rFaceTex,
        emissive: 0x22823d,
        emissiveMap: rFaceTex,
        emissiveIntensity: 0.9
      })
    );
    rScreen.position.set(0, 0.69, -0.02);
    rScreen.rotation.x = -0.58;
    reactorGroup.add(rScreen);

    const rSlope = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.12, 0.8), darkMetal);
    rSlope.position.set(0, 0.63, -0.05);
    rSlope.rotation.x = -0.58;
    rSlope.castShadow = true;
    reactorGroup.add(rSlope);

    this.reactorLevers = [];
    for (let t = 0; t < 6; t++) {
      const toggleBase = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.05, 12), brassMat);
      toggleBase.position.set(-0.52 + t * 0.21, 0.42, 0.45);
      reactorGroup.add(toggleBase);
      const lever = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.13, 8), brassMat);
      lever.position.set(-0.52 + t * 0.21, 0.48, 0.47);
      lever.rotation.x = t % 2 === 0 ? 0.32 : -0.25;
      reactorGroup.add(lever);
      this.reactorLevers.push(lever);
    }

    this.scene.add(reactorGroup);
    this._registerInteractive(
      reactorGroup,
      "reactor",
      "[ЛКМ] ЩИТ РЕАКТОРА — 42 ОРГАНА УПРАВЛЕНИЯ, КЛЮЧ И КАРТА ПОВРЕЖДЕНИЙ",
      new THREE.Vector3(0.8, 1.85, 1.5),
      new THREE.Vector3(0.85, 0.55, -1.0),
      0.03
    );

    const radioGroup = new THREE.Group();
    radioGroup.position.set(2.85, 0, -0.68);
    radioGroup.rotation.y = -0.38;
    const radioCaseMat = new THREE.MeshStandardMaterial({
      color: 0x30372b,
      roughness: 0.52,
      metalness: 0.48,
      bumpMap: metalBump,
      bumpScale: 0.012
    });

    const rBody = new THREE.Mesh(new THREE.BoxGeometry(1.72, 1.04, 1.06), radioCaseMat);
    rBody.position.set(0, 0.52, 0);
    rBody.castShadow = true;
    rBody.receiveShadow = true;
    radioGroup.add(rBody);

    const rHandle = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.032, 8, 20, Math.PI), darkMetal);
    rHandle.position.set(0, 1.04, 0);
    radioGroup.add(rHandle);

    this.radioDialMat = new THREE.MeshStandardMaterial({
      map: makeRadioDialTexture(95.0),
      emissive: 0x279c47,
      emissiveMap: makeRadioDialTexture(95.0),
      emissiveIntensity: 0.85
    });
    const dialFace = new THREE.Mesh(new THREE.PlaneGeometry(1.06, 0.33), this.radioDialMat);
    dialFace.position.set(0.2, 0.71, 0.54);
    radioGroup.add(dialFace);

    for (let g = 0; g < 6; g++) {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.045, 0.05), darkMetal);
      slat.position.set(-0.55, 0.24 + g * 0.12, 0.53);
      radioGroup.add(slat);
    }

    for (let i = 0; i < 2; i++) {
      const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.12, 16), darkMetal);
      knob.rotation.x = Math.PI / 2;
      knob.position.set(-0.02 + i * 0.46, 0.28, 0.57);
      radioGroup.add(knob);
      const knobCap = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.03, 16), brassMat);
      knobCap.rotation.x = Math.PI / 2;
      knobCap.position.set(-0.02 + i * 0.46, 0.28, 0.63);
      radioGroup.add(knobCap);
    }

    this.radioAntenna = new THREE.Mesh(
      new THREE.CylinderGeometry(0.014, 0.028, 2.05, 10),
      new THREE.MeshStandardMaterial({ color: 0xadb4aa, metalness: 0.88, roughness: 0.22 })
    );
    this.radioAntenna.position.set(0.68, 1.9, -0.32);
    this.radioAntenna.rotation.z = -0.09;
    radioGroup.add(this.radioAntenna);

    this.scene.add(radioGroup);
    this._registerInteractive(
      radioGroup,
      "radio",
      "[ЛКМ] РАДИОПОСТ «ВОЛНА-7» — РАЗНЫЕ ВОЛНЫ И ПЕРЕХВАТ СИГНАЛОВ",
      new THREE.Vector3(1.95, 1.38, 1.78),
      new THREE.Vector3(2.8, 0.58, -0.65),
      0.03
    );

    const shelterGroup = new THREE.Group();
    shelterGroup.position.set(-3.15, 0.02, 1.0);
    shelterGroup.rotation.y = 0.34;

    const padStand = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.26, 0.96), caseMat);
    padStand.position.set(0, 0.13, 0);
    padStand.rotation.x = 0.24;
    padStand.castShadow = true;
    padStand.receiveShadow = true;
    shelterGroup.add(padStand);

    const padBezel = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.06, 0.86), darkMetal);
    padBezel.position.set(0, 0.26, 0.02);
    padBezel.rotation.x = 0.24;
    shelterGroup.add(padBezel);

    const padTex = makeShelterPadTexture();
    const padScreen = new THREE.Mesh(
      new THREE.PlaneGeometry(1.12, 0.78),
      new THREE.MeshStandardMaterial({
        map: padTex,
        emissive: 0x20853a,
        emissiveMap: padTex,
        emissiveIntensity: 0.95
      })
    );
    padScreen.position.set(0, 0.295, 0.028);
    padScreen.rotation.x = -Math.PI / 2 + 0.24;
    shelterGroup.add(padScreen);

    this.scene.add(shelterGroup);
    this._registerInteractive(
      shelterGroup,
      "shelter",
      "[ЛКМ] ПУЛЬТ УПРАВЛЕНИЯ ГРК-01 — СИМУЛЯТОР, ЖИТЕЛИ И СТРОЙКА НА 3D-КАРТЕ",
      new THREE.Vector3(-2.6, 2.05, 2.4),
      new THREE.Vector3(-3.15, 0.22, 1.0),
      0.05
    );

    const charterGroup = new THREE.Group();
    charterGroup.position.set(-1.55, 0.04, 1.26);
    charterGroup.rotation.y = 0.18;

    const folderMat = new THREE.MeshStandardMaterial({ map: makeFolderTexture(), roughness: 0.82 });
    const folderSide = new THREE.MeshStandardMaterial({ color: 0xa48958, roughness: 0.88 });
    const folderMesh = new THREE.Mesh(
      new THREE.BoxGeometry(1.36, 0.09, 1.72),
      [folderSide, folderSide, folderMat, folderSide, folderSide, folderSide]
    );
    folderMesh.castShadow = true;
    folderMesh.receiveShadow = true;
    charterGroup.add(folderMesh);

    const subFolder = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.06, 1.72), folderSide);
    subFolder.position.set(-0.07, -0.06, -0.04);
    subFolder.rotation.y = -0.09;
    charterGroup.add(subFolder);

    this.scene.add(charterGroup);
    this._registerInteractive(
      charterGroup,
      "charter",
      "[ЛКМ] ПАПКА «ВРЕМЕННЫЙ УСТАВ ФУЛ» — 9 ГЛАВ, 27 СТАТЕЙ",
      new THREE.Vector3(-1.35, 2.35, 2.45),
      new THREE.Vector3(-1.55, 0.05, 1.26),
      0.06
    );

    const dispatchGroup = new THREE.Group();
    dispatchGroup.position.set(0.18, 0.03, 1.3);
    dispatchGroup.rotation.y = -0.03;

    const trayMat = new THREE.MeshStandardMaterial({ color: 0x3b2c1d, roughness: 0.72, metalness: 0.15 });
    const trayBottom = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.05, 1.22), trayMat);
    trayBottom.castShadow = true;
    trayBottom.receiveShadow = true;
    dispatchGroup.add(trayBottom);

    const wallL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.16, 1.22), trayMat);
    wallL.position.set(-0.76, 0.08, 0);
    dispatchGroup.add(wallL);
    const wallR = wallL.clone();
    wallR.position.set(0.76, 0.08, 0);
    dispatchGroup.add(wallR);
    const wallB = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.16, 0.06), trayMat);
    wallB.position.set(0, 0.08, -0.58);
    dispatchGroup.add(wallB);

    const paperMat = new THREE.MeshStandardMaterial({ map: makeDispatchPaperTexture(), roughness: 0.88 });
    const paperSide = new THREE.MeshStandardMaterial({ color: 0xd9cdb2, roughness: 0.9 });
    const dispatchStack = new THREE.Mesh(
      new THREE.BoxGeometry(1.42, 0.07, 1.08),
      [paperSide, paperSide, paperMat, paperSide, paperSide, paperSide]
    );
    dispatchStack.position.set(0, 0.065, 0.02);
    dispatchStack.castShadow = true;
    dispatchGroup.add(dispatchStack);

    const makeMiniStamp = (x, z, baseColor) => {
      const st = new THREE.Group();
      st.position.set(x, 0.04, z);
      const base = new THREE.Mesh(
        new THREE.BoxGeometry(0.24, 0.08, 0.14),
        new THREE.MeshStandardMaterial({ color: baseColor, roughness: 0.65 })
      );
      base.castShadow = true;
      st.add(base);
      const neck = new THREE.Mesh(
        new THREE.CylinderGeometry(0.032, 0.045, 0.16, 10),
        new THREE.MeshStandardMaterial({ color: 0x5c361d, roughness: 0.55 })
      );
      neck.position.y = 0.12;
      st.add(neck);
      const top = new THREE.Mesh(
        new THREE.SphereGeometry(0.06, 12, 12),
        new THREE.MeshStandardMaterial({ color: 0x6b3e22, roughness: 0.45 })
      );
      top.position.y = 0.21;
      st.add(top);
      return st;
    };

    dispatchGroup.add(makeMiniStamp(-0.5, 0.78, 0x1f6b35));
    dispatchGroup.add(makeMiniStamp(-0.16, 0.78, 0x8e1e1e));

    this.scene.add(dispatchGroup);
    this._registerInteractive(
      dispatchGroup,
      "dispatches",
      "[ЛКМ] ЛОТОК ДОНЕСЕНИЙ — ВИЗИРОВАНИЕ ЗАПРОСОВ ГОССОВЕТА",
      new THREE.Vector3(0.2, 2.25, 2.55),
      new THREE.Vector3(0.18, 0.08, 1.3),
      0.05
    );

    const nbGroup = new THREE.Group();
    nbGroup.position.set(2.72, 0.05, 1.18);
    nbGroup.rotation.y = -0.28;

    const nbTopMat = new THREE.MeshStandardMaterial({ map: makeNotebookTexture(), roughness: 0.82 });
    const nbSideMat = new THREE.MeshStandardMaterial({ color: 0xd9cbb0, roughness: 0.9 });
    const nbCover = new THREE.Mesh(
      new THREE.BoxGeometry(1.14, 0.1, 1.52),
      [nbSideMat, darkMetal, nbTopMat, darkMetal, nbSideMat, nbSideMat]
    );
    nbCover.castShadow = true;
    nbCover.receiveShadow = true;
    nbGroup.add(nbCover);

    const pen = new THREE.Mesh(
      new THREE.CylinderGeometry(0.024, 0.024, 1.12, 10),
      new THREE.MeshStandardMaterial({ color: 0x202736, metalness: 0.45, roughness: 0.32 })
    );
    pen.rotation.z = Math.PI / 2;
    pen.rotation.y = 0.35;
    pen.position.set(0.14, 0.08, 0.34);
    pen.castShadow = true;
    nbGroup.add(pen);

    const penClip = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.015, 0.04), brassMat);
    penClip.position.set(0.38, 0.105, 0.25);
    penClip.rotation.y = 0.35;
    nbGroup.add(penClip);

    this.scene.add(nbGroup);
    this._registerInteractive(
      nbGroup,
      "notebook",
      "[ЛКМ] СЛУЖЕБНЫЙ БЛОКНОТ — ЗАМЕТКИ АРХИВАРИУСА И ЛИЧНЫЕ ЗАПИСИ",
      new THREE.Vector3(2.35, 2.25, 2.45),
      new THREE.Vector3(2.72, 0.05, 1.18),
      0.06
    );

    this._buildMug();

    const lampGroup = new THREE.Group();
    lampGroup.position.set(-3.45, 0, -0.95);
    lampGroup.rotation.y = 0.56;
    const shadeMat = new THREE.MeshStandardMaterial({
      color: 0x16592d,
      roughness: 0.32,
      metalness: 0.22,
      side: THREE.DoubleSide
    });

    const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.45, 0.12, 24), brassMat);
    lampBase.position.y = 0.06;
    lampBase.castShadow = true;
    lampGroup.add(lampBase);

    const lampStem = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.068, 1.98, 14), brassMat);
    lampStem.position.set(0, 1.04, 0);
    lampStem.castShadow = true;
    lampGroup.add(lampStem);

    const lampArm = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.78, 12), brassMat);
    lampArm.position.set(0.3, 1.98, 0.14);
    lampArm.rotation.z = -1.14;
    lampArm.rotation.y = -0.25;
    lampGroup.add(lampArm);

    const lampShade = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.42, 0.84, 18, 1, true, 0, Math.PI * 1.18),
      shadeMat
    );
    lampShade.position.set(0.54, 1.88, 0.24);
    lampShade.rotation.z = Math.PI / 2;
    lampShade.rotation.x = -0.5;
    lampShade.castShadow = true;
    lampGroup.add(lampShade);

    this.lampBulbMat = new THREE.MeshStandardMaterial({ color: 0xfff0cc, emissive: 0xffc66e, emissiveIntensity: 2.3 });
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 14), this.lampBulbMat);
    bulb.position.set(0.54, 1.78, 0.24);
    lampGroup.add(bulb);

    this.lampChain = new THREE.Group();
    this.lampChain.position.set(0.46, 1.76, 0.24);
    const chainWire = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.42, 6), brassMat);
    chainWire.position.y = -0.21;
    this.lampChain.add(chainWire);
    const chainBead = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 10), brassMat);
    chainBead.position.y = -0.44;
    this.lampChain.add(chainBead);
    lampGroup.add(this.lampChain);

    this.scene.add(lampGroup);
    this._registerInteractive(
      lampGroup,
      "lamp",
      "[ЛКМ] НАСТОЛЬНАЯ ЛАМПА — ДЁРНУТЬ ШНУРОК ВЫКЛЮЧАТЕЛЯ",
      this.baseCamPos,
      this.baseLookAt,
      0.0
    );

    const dustCount = 85;
    const dustPos = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      dustPos[i * 3] = (Math.random() - 0.5) * 9.0;
      dustPos[i * 3 + 1] = Math.random() * 3.8 + 0.2;
      dustPos[i * 3 + 2] = (Math.random() - 0.5) * 5.2;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
    this.dustPoints = new THREE.Points(
      dustGeo,
      new THREE.PointsMaterial({ color: 0xffe4b5, size: 0.03, transparent: true, opacity: 0.34 })
    );
    this.scene.add(this.dustPoints);
  }

  _pickActionAt(clientX, clientY) {
    const dom = this.renderer.domElement;
    const rect = dom.getBoundingClientRect();
    this.mouseNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.mouseNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.mouseNdc, this.camera);
    const hits = this.raycaster.intersectObjects(this.interactables, false);
    return hits.length > 0 ? hits[0].object : null;
  }

  _bindEvents() {
    const dom = this.renderer.domElement;

    dom.addEventListener("pointermove", (e) => {
      if (e.pointerType === "touch") return;
      const hit = this._pickActionAt(e.clientX, e.clientY);
      if (hit) {
        const action = hit.userData.action;
        if (this.hoveredAction !== action) {
          this.hoveredAction = action;
          dom.style.cursor = "pointer";
          this.callbacks.onHover(hit.userData.label, true);
        }
      } else if (this.hoveredAction) {
        this.hoveredAction = null;
        dom.style.cursor = "default";
        this.callbacks.onHover("НАЖМИТЕ НА ПРЕДМЕТ НА СТОЛЕ ИЛИ ВЫБЕРИТЕ РАЗДЕЛ ВНИЗУ", false);
      }
    });

    dom.addEventListener("pointerdown", (e) => {
      this.pointerDownPos = { x: e.clientX, y: e.clientY };
    });

    dom.addEventListener("pointerup", (e) => {
      if (!this.pointerDownPos) return;
      const moved = Math.hypot(e.clientX - this.pointerDownPos.x, e.clientY - this.pointerDownPos.y);
      this.pointerDownPos = null;
      if (moved > 14) return;
      const hit = this._pickActionAt(e.clientX, e.clientY);
      if (!hit) return;
      const action = hit.userData.action;
      if (action === "lamp") {
        this.animState.lampPull = 1.0;
        this.callbacks.onToggleLamp();
        return;
      }
      if (action === "mug") {
        this.animState.mugSip = 1.0;
        this.callbacks.onDeskProp?.("mug");
        return;
      }
      if (action === "plate") {
        this.animState.plateHop = 1.0;
        this.plateAlt = !this.plateAlt;
        this._refreshNameplate();
        this.callbacks.onDeskProp?.("plate");
        return;
      }
      this.focusAndOpen(action);
    });

    window.addEventListener("resize", () => this.resize());
  }

  _refreshNameplate() {
    if (!this.nameplateMat) return;
    const nextTex = makeNameplateTexture(this.valentineMode, this.plateAlt);
    if (this.nameplateMat.map) this.nameplateMat.map.dispose();
    this.nameplateMat.map = nextTex;
    this.nameplateMat.needsUpdate = true;
  }

  focusAndOpen(action) {
    const targetObj = this.interactables.find((m) => m.userData.action === action);
    if (targetObj && targetObj.userData.rootGroup) {
      const ud = targetObj.userData.rootGroup.userData;
      this.targetCamPos.copy(ud.camPos);
      this.targetLookAt.copy(ud.lookAt);
    }
    if (this.transitionTimer) clearTimeout(this.transitionTimer);
    this.transitionTimer = setTimeout(() => {
      this.transitionTimer = null;
      this.callbacks.onSelect(action);
    }, 320);
  }

  resetCamera() {
    if (this.transitionTimer) {
      clearTimeout(this.transitionTimer);
      this.transitionTimer = null;
    }
    this._applyResponsiveCamera();
    this.targetCamPos.copy(this.baseCamPos);
    this.targetLookAt.copy(this.baseLookAt);
  }

  setLamp(isOn) {
    this.lampOn = isOn;
    this.lampSpot.intensity = isOn ? 46 : 0;
    this.ambientLight.intensity = isOn ? 0.46 : 0.1;
    this.fillLight.intensity = isOn ? 0.44 : 0.12;
    this.lampBulbMat.emissiveIntensity = isOn ? 2.3 : 0.0;
    this.dustPoints.material.opacity = isOn ? 0.34 : 0.08;
  }

  setValentineMode(flag) {
    this.valentineMode = Boolean(flag);
    this._refreshNameplate();
    this.lampSpot.color.setHex(this.valentineMode ? 0xffd89e : 0xffcf88);
  }

  setEmergencyMode(active) {
    this.emergencyMode = Boolean(active);
    if (!this.emergencyMode && this.alarmLight) this.alarmLight.intensity = 0;
    this.reactorLevers?.forEach((l, i) => {
      l.rotation.x = this.emergencyMode ? 0.55 : i % 2 === 0 ? 0.32 : -0.25;
    });
  }

  setRadioDial(freq) {
    if (!this.radioDialMat) return;
    const nextTex = makeRadioDialTexture(freq);
    if (this.radioDialMat.map) this.radioDialMat.map.dispose();
    if (this.radioDialMat.emissiveMap) this.radioDialMat.emissiveMap.dispose();
    this.radioDialMat.map = nextTex;
    this.radioDialMat.emissiveMap = nextTex;
    this.radioDialMat.needsUpdate = true;
  }

  setPhosphorTheme(themeId) {
    const hex = THEME_HEX[themeId] || THEME_HEX.green;
    this.screenGlow.color.setHex(hex);
    this.reactorGlow.color.setHex(hex);
  }

  resize() {
    if (!this.mount) return;
    const w = this.mount.clientWidth || window.innerWidth;
    const h = this.mount.clientHeight || window.innerHeight;
    this._applyResponsiveCamera();
    this.renderer.setSize(w, h);
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.resize();
    const tick = (t) => {
      if (!this.running) return;
      const desiredPos = this.targetCamPos.clone();
      if (!this.isTouchDevice && this.targetCamPos.distanceTo(this.baseCamPos) < 0.05) {
        desiredPos.x += this.mouseNdc.x * 0.36;
        desiredPos.y += this.mouseNdc.y * 0.18;
      }
      this.camera.position.lerp(desiredPos, 0.085);
      this.currentLookAt.lerp(this.targetLookAt, 0.095);
      this.camera.lookAt(this.currentLookAt);

      this.interactiveGroups.forEach((grp, act) => {
        if (act === "mug" && this.animState.mugSip > 0) return;
        if (act === "plate" && this.animState.plateHop > 0) return;
        const targetY = grp.userData.baseY + (this.hoveredAction === act ? grp.userData.hoverLift : 0);
        grp.position.y += (targetY - grp.position.y) * 0.14;
      });

      if (this.animState.mugSip > 0 && this.mugGroup) {
        this.animState.mugSip = Math.max(0, this.animState.mugSip - 0.022);
        const s = Math.sin(this.animState.mugSip * Math.PI);
        this.mugGroup.position.y = s * 0.48;
        this.mugGroup.rotation.z = s * 0.32;
      } else if (this.mugGroup) {
        this.mugGroup.rotation.z *= 0.85;
      }

      if (this.animState.plateHop > 0 && this.plateGroup) {
        this.animState.plateHop = Math.max(0, this.animState.plateHop - 0.045);
        const s = Math.sin(this.animState.plateHop * Math.PI);
        this.plateGroup.position.y = 0.14 + s * 0.22;
      }

      if (this.lampChain) {
        if (this.animState.lampPull > 0) {
          this.animState.lampPull = Math.max(0, this.animState.lampPull - 0.07);
        }
        const pull = Math.sin(this.animState.lampPull * Math.PI) * 0.16;
        this.lampChain.position.y = 1.76 - pull;
        this.lampChain.rotation.z = Math.sin(t * 0.0018) * 0.035;
      }

      if (this.radioAntenna) {
        this.radioAntenna.rotation.z = -0.09 + Math.sin(t * 0.004) * 0.008;
      }

      this.screenGlow.intensity = 3.0 + Math.sin(t * 0.008) * 0.22;
      this.dustPoints.rotation.y = t * 0.00008;
      if (this.emergencyMode) {
        this.alarmLight.intensity = 10 + Math.sin(t * 0.015) * 10;
      }

      const steamBoost = this.animState.mugSip > 0 ? 0.28 : 0.16;
      this.steamParticles.forEach((p) => {
        const cycle = (t * 0.00042 + p.userData.phase) % 1;
        p.position.y = 0.36 + cycle * 0.56;
        p.position.x = Math.sin(t * 0.0015 + p.userData.phase * 2) * 0.05;
        p.scale.setScalar(0.6 + cycle * 1.15);
        p.material.opacity = Math.sin(cycle * Math.PI) * steamBoost;
      });

      this.renderer.render(this.scene, this.camera);
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  stop() {
    this.running = false;
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }
}

const SHARED_GEO = {
  head: new THREE.SphereGeometry(0.068, 10, 10),
  torso: new THREE.BoxGeometry(0.15, 0.21, 0.09),
  leg: new THREE.BoxGeometry(0.052, 0.2, 0.058),
  arm: new THREE.BoxGeometry(0.045, 0.18, 0.048)
};

function createPerson(uniformColor, role = "walk", x = 0, z = 0, phase = 0, rotY = 0) {
  const g = new THREE.Group();
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xdfb995, roughness: 0.7 });
  const suitMat = new THREE.MeshStandardMaterial({ color: uniformColor, roughness: 0.65 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x262a2e, roughness: 0.75 });

  const leftLeg = new THREE.Mesh(SHARED_GEO.leg, pantsMat);
  leftLeg.position.set(-0.04, 0.1, 0);
  const rightLeg = new THREE.Mesh(SHARED_GEO.leg, pantsMat);
  rightLeg.position.set(0.04, 0.1, 0);
  const torso = new THREE.Mesh(SHARED_GEO.torso, suitMat);
  torso.position.y = 0.3;
  const head = new THREE.Mesh(SHARED_GEO.head, skinMat);
  head.position.y = 0.48;
  const leftArm = new THREE.Mesh(SHARED_GEO.arm, suitMat);
  leftArm.position.set(-0.1, 0.3, 0);
  const rightArm = new THREE.Mesh(SHARED_GEO.arm, suitMat);
  rightArm.position.set(0.1, 0.3, 0);

  if (role === "sit") {
    leftLeg.rotation.x = -1.2;
    rightLeg.rotation.x = -1.2;
    leftLeg.position.set(-0.04, 0.12, 0.06);
    rightLeg.position.set(0.04, 0.12, 0.06);
    torso.position.y = 0.25;
    head.position.y = 0.42;
    leftArm.position.set(-0.1, 0.25, 0.05);
    rightArm.position.set(0.1, 0.25, 0.05);
    leftArm.rotation.x = -0.6;
    rightArm.rotation.x = -0.6;
  }

  g.add(leftLeg, rightLeg, torso, head, leftArm, rightArm);
  g.position.set(x, 0, z);
  g.rotation.y = rotY;
  g.userData = { role, originX: x, originZ: z, baseRotY: rotY, phase, leftLeg, rightLeg, leftArm, rightArm, head };
  return g;
}

function createProtectron(x, z, rotY = 0) {
  const g = new THREE.Group();
  const metal = new THREE.MeshStandardMaterial({ color: 0x627368, metalness: 0.65, roughness: 0.4 });
  const dome = new THREE.MeshStandardMaterial({ color: 0x9cf0b6, emissive: 0x267540, roughness: 0.2, transparent: true, opacity: 0.8 });
  const legs = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.22, 10), metal);
  legs.position.y = 0.11;
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.11, 0.26, 12), metal);
  body.position.y = 0.34;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 10), dome);
  head.position.y = 0.51;
  g.add(legs, body, head);
  g.position.set(x, 0, z);
  g.rotation.y = rotY;
  return g;
}

function createMrHandy(x, z) {
  const g = new THREE.Group();
  const chrome = new THREE.MeshStandardMaterial({ color: 0x96a3a6, metalness: 0.8, roughness: 0.28 });
  const orb = new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 14), chrome);
  orb.position.y = 0.34;
  const thrust = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.14, 10), new THREE.MeshBasicMaterial({ color: 0xffb62e }));
  thrust.rotation.x = Math.PI;
  thrust.position.y = 0.16;
  g.add(orb, thrust);
  g.position.set(x, 0, z);
  g.userData = { isFloat: true, baseY: 0 };
  return g;
}

function buildUniqueShellGeometry(room) {
  const [w, h, d] = room.size;
  if (room.id === "airlock_main") return new THREE.CylinderGeometry(w * 0.52, w * 0.55, h * 1.15, 8);
  if (room.id === "reactor_core" || room.id === "deep_well") return new THREE.CylinderGeometry(w * 0.48, w * 0.48, h * 1.2, 16);
  if (room.id === "council_hall") return new THREE.CylinderGeometry(w * 0.52, w * 0.52, h * 1.08, 6);
  if (room.id === "radar_shaft") return new THREE.CylinderGeometry(w * 0.36, w * 0.48, h * 1.45, 8);
  if (room.id === "escape_tunnel") return new THREE.BoxGeometry(w * 1.28, h * 0.85, d * 0.62);
  return new THREE.BoxGeometry(w, h, d);
}

function buildRoomInterior(room, animList) {
  const group = new THREE.Group();
  const [w, h, d] = room.size;
  group.position.y = -h * 0.48;

  const floorMat = new THREE.MeshStandardMaterial({ color: 0x1b211d, roughness: 0.86, metalness: 0.15 });
  const wallMat = new THREE.MeshStandardMaterial({ color: 0x2a312c, roughness: 0.8, metalness: 0.2 });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x6b472b, roughness: 0.72 });
  const metalMat = new THREE.MeshStandardMaterial({ color: 0x525b55, metalness: 0.55, roughness: 0.45 });
  const screenMat = new THREE.MeshStandardMaterial({ color: 0x3dff72, emissive: 0x1e8f40, emissiveIntensity: 1.1 });
  const accentMat = new THREE.MeshStandardMaterial({ color: 0xb58d46, metalness: 0.65, roughness: 0.35 });
  const redMat = new THREE.MeshStandardMaterial({ color: 0x992a24, roughness: 0.75 });
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xd9e0dc, roughness: 0.65 });
  const plantMat = new THREE.MeshStandardMaterial({ color: 0x2e8a41, roughness: 0.75 });

  let floorMesh;
  if (["airlock_main", "council_hall", "reactor_core", "deep_well", "radar_shaft"].includes(room.id)) {
    const segs = room.id === "council_hall" ? 6 : room.id === "airlock_main" || room.id === "radar_shaft" ? 8 : 16;
    floorMesh = new THREE.Mesh(new THREE.CylinderGeometry(w * 0.49, w * 0.49, 0.05, segs), floorMat);
  } else if (room.id === "escape_tunnel") {
    floorMesh = new THREE.Mesh(new THREE.BoxGeometry(w * 1.24, 0.05, d * 0.58), floorMat);
  } else {
    floorMesh = new THREE.Mesh(new THREE.BoxGeometry(w - 0.08, 0.05, d - 0.08), floorMat);
    const backW = new THREE.Mesh(new THREE.BoxGeometry(w - 0.1, h * 0.78, 0.06), wallMat);
    backW.position.set(0, h * 0.39, -d * 0.46);
    const leftW = new THREE.Mesh(new THREE.BoxGeometry(0.06, h * 0.78, d - 0.1), wallMat);
    leftW.position.set(-w * 0.46, h * 0.39, 0);
    group.add(backW, leftW);
  }
  floorMesh.position.y = -0.025;
  group.add(floorMesh);

  const addBox = (bw, bh, bd, x, y, z, mat) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), mat);
    m.position.set(x, y, z);
    group.add(m);
    return m;
  };
  const addPerson = (col, role, x, z, phase, rotY = 0) => {
    const p = createPerson(col, role, x, z, phase, rotY);
    group.add(p);
    animList.push(p);
  };

  switch (room.id) {
    case "airlock_main": {
      const vaultDoor = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.12, 12), accentMat);
      vaultDoor.rotation.x = Math.PI / 2;
      vaultDoor.position.set(0, 0.44, -0.78);
      group.add(vaultDoor);
      addBox(0.55, 0.35, 0.32, -0.68, 0.18, 0.1, metalMat);
      addBox(0.42, 0.18, 0.04, -0.68, 0.42, 0.1, screenMat);
      group.add(createProtectron(-0.65, -0.52, 0.3), createProtectron(0.65, -0.52, -0.3));
      addPerson(0x3a4d38, "guard", 0.45, 0.35, 0.5, -0.6);
      addPerson(0x3a4d38, "walk", -0.1, 0.25, 2.0, 0);
      break;
    }
    case "council_hall": {
      const rug = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.05, 0.015, 18), redMat);
      rug.position.y = 0.01;
      const table = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.72, 0.24, 18), woodMat);
      table.position.y = 0.12;
      const center = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.27, 12), accentMat);
      center.position.y = 0.135;
      group.add(rug, table, center);
      [0x4c566a, 0x3a4d38, 0x3b6e78, 0x806544, 0x6b3a4a].forEach((c, i) => {
        const ang = (i / 5) * Math.PI * 2;
        addPerson(c, "sit", Math.cos(ang) * 0.98, Math.sin(ang) * 0.98, i, -ang - Math.PI / 2);
      });
      break;
    }
    case "pres_office": {
      addBox(1.5, 0.015, 1.1, 0, 0.01, 0.05, redMat);
      addBox(0.92, 0.28, 0.46, 0, 0.14, -0.25, woodMat);
      addBox(0.28, 0.16, 0.05, 0.22, 0.34, -0.28, screenMat);
      addBox(0.45, 0.62, 0.32, -0.95, 0.31, -0.68, metalMat);
      addPerson(0xc89a45, "sit", 0, -0.58, 0.2, 0);
      addPerson(0x4c566a, "guard", 0.55, 0.42, 1.5, -2.5);
      break;
    }
    case "hydroponics": {
      for (let i = 0; i < 3; i++) {
        const gz = -0.66 + i * 0.66;
        addBox(2.1, 0.2, 0.36, 0, 0.1, gz, metalMat);
        addBox(1.98, 0.12, 0.28, 0, 0.26, gz, plantMat);
        addBox(2.0, 0.04, 0.08, 0, 0.62, gz, screenMat);
      }
      addPerson(0x4f7d52, "walk", -0.85, 0.3, 0.9, 1.4);
      addPerson(0x4f7d52, "walk", 0.82, -0.35, 2.4, -1.5);
      break;
    }
    case "reactor_core": {
      const core = new THREE.Mesh(
        new THREE.CylinderGeometry(0.42, 0.48, 0.88, 16),
        new THREE.MeshStandardMaterial({ color: 0x3dff72, emissive: 0x29c956, emissiveIntensity: 1.4 })
      );
      core.position.y = 0.44;
      core.userData.isReactorCore = true;
      group.add(core);
      animList.push(core);
      for (let r = 0; r < 3; r++) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.05, 8, 20), accentMat);
        ring.rotation.x = Math.PI / 2;
        ring.position.y = 0.2 + r * 0.25;
        group.add(ring);
      }
      addBox(0.65, 0.32, 0.28, 0, 0.16, 0.85, metalMat);
      addPerson(0xc48b2d, "walk", -0.88, 0.35, 0.5, 0.7);
      addPerson(0xc48b2d, "sit", 0, 1.08, 1.7, Math.PI);
      break;
    }
    case "medbay": {
      for (let i = 0; i < 3; i++) {
        addBox(0.46, 0.2, 0.82, -0.82 + i * 0.82, 0.1, -0.42, whiteMat);
        addBox(0.44, 0.06, 0.22, -0.82 + i * 0.82, 0.23, -0.72, redMat);
      }
      addPerson(0xe8eef0, "walk", -0.35, 0.35, 0.4, 0.6);
      addPerson(0xe8eef0, "walk", 0.52, 0.4, 1.9, -0.7);
      break;
    }
    case "mess_hall": {
      for (let i = 0; i < 2; i++) addBox(1.55, 0.22, 0.42, -0.25, 0.11, -0.42 + i * 0.85, woodMat);
      const mh = createMrHandy(0.62, 0.1);
      group.add(mh);
      animList.push(mh);
      addPerson(0x7b756a, "sit", -0.65, -0.1, 0.3, Math.PI);
      addPerson(0x8e6b58, "sit", 0.05, -0.74, 1.5, 0);
      break;
    }
    case "robot_bay": {
      group.add(createProtectron(-0.78, -0.45, 0.2), createProtectron(0.0, -0.45, 0));
      const mh = createMrHandy(0.75, -0.38);
      group.add(mh);
      animList.push(mh);
      addPerson(0x3b6e78, "walk", 0.25, 0.42, 1.4, -0.6);
      break;
    }
    case "escape_tunnel": {
      for (let i = -2; i <= 2; i++) {
        const arch = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.045, 6, 12, Math.PI), metalMat);
        arch.position.set(i * 0.78, 0.02, 0);
        arch.rotation.y = Math.PI / 2;
        group.add(arch);
      }
      for (let r = 0; r < 5; r++) {
        const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.18 + (r % 3) * 0.06, 0), wallMat);
        rock.position.set(1.45 + (r % 2) * 0.22, 0.14 + Math.floor(r / 3) * 0.18, (r % 3 - 1) * 0.24);
        group.add(rock);
      }
      addPerson(0x3a4d38, "guard", -1.1, 0.05, 0.8, 1.5);
      break;
    }
    default: {
      addBox(0.9, 0.26, 0.42, -0.3, 0.13, -0.35, woodMat);
      addBox(0.35, 0.18, 0.05, -0.3, 0.34, -0.4, screenMat);
      addBox(0.5, 0.56, 0.3, 0.75, 0.28, -0.5, metalMat);
      addPerson(0x5b6472, "walk", 0.15, 0.35, 0.5, 0);
      addPerson(0x3b6e78, "sit", -0.3, -0.05, 1.8, Math.PI);
    }
  }

  group.visible = false;
  return group;
}

export class BunkerMap3D {
  constructor(mount, floors, onSelectRoom) {
    this.mount = mount;
    this.floors = floors;
    this.onSelectRoom = onSelectRoom;
    this.running = false;
    this.autoRotate = true;
    this.labelsVisible = true;
    this.inspectMode = false;
    this.overloadAlert = false;
    this.activeHazards = new Set();
    this.expeditionActive = false;
    this.selectedFloorId = "ALL";
    this.selectedRoomId = (floors[1] || floors[0]).rooms[0].id;
    this.themeHex = THEME_HEX.green;

    this.yaw = 0.62;
    this.pitch = 0.42;
    this.distance = 24.0;
    this.targetCenter = new THREE.Vector3(0, 1.0, 0);
    this.currentCenter = new THREE.Vector3(0, 1.0, 0);

    this.pointers = new Map();
    this.dragMoved = false;
    this.lastPinchDist = null;
    this.lastClickTime = 0;

    this.roomEntries = [];
    this.floorGroups = new Map();
    this.ductMats = [];
    this.animActors = [];
    this.surfaceTrees = [];
    this.expansionGroup = new THREE.Group();
    this.expansionSlots = new Map();
    this.lastSlots = [];
    this.surfaceSeason = "normal";
    this.raycaster = new THREE.Raycaster();

    this._init();
    this._buildSurface();
    this._buildBunker();
    this._bind();
  }

  _init() {
    this.scene = new THREE.Scene();
    const w = this.mount.clientWidth || 640;
    const h = this.mount.clientHeight || 420;
    this.camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 140);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(w, h);
    this.mount.appendChild(this.renderer.domElement);

    const amb = new THREE.AmbientLight(0xdff5e5, 0.74);
    const dir = new THREE.DirectionalLight(0xfff1d6, 0.92);
    dir.position.set(10, 18, 12);
    this.scene.add(amb, dir);

    this.interiorLight = new THREE.PointLight(0xffe2b0, 0, 8.5, 1.4);
    this.scene.add(this.interiorLight);

    this.root = new THREE.Group();
    this.scene.add(this.root);
  }

  _buildSurface() {
    this.surfaceGroup = new THREE.Group();
    this.surfaceGroup.position.y = 8.4;

    this.surfaceGroundMat = new THREE.MeshStandardMaterial({ color: 0x263123, roughness: 0.95, metalness: 0.05 });
    const ground = new THREE.Mesh(new THREE.CylinderGeometry(8.6, 9.2, 0.55, 24), this.surfaceGroundMat);
    ground.position.y = -0.28;
    this.surfaceGroup.add(ground);

    this.surfaceHillMat = new THREE.MeshStandardMaterial({ color: 0x2c3627, roughness: 0.95 });
    const hill = new THREE.Mesh(new THREE.ConeGeometry(4.4, 2.3, 14), this.surfaceHillMat);
    hill.position.set(0, 1.0, -1.7);
    this.surfaceGroup.add(hill);

    const road = new THREE.Mesh(
      new THREE.BoxGeometry(1.75, 0.06, 5.2),
      new THREE.MeshStandardMaterial({ color: 0x3f3c35, roughness: 0.92 })
    );
    road.position.set(0, 0.03, 3.3);
    this.surfaceGroup.add(road);

    const concrete = new THREE.MeshStandardMaterial({ color: 0x626761, roughness: 0.85, metalness: 0.15 });
    const darkSteel = new THREE.MeshStandardMaterial({ color: 0x2b302d, roughness: 0.55, metalness: 0.65 });

    const portal = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.65, 2.1), concrete);
    portal.position.set(0, 0.82, 0.25);
    this.surfaceGroup.add(portal);

    const blastDoor = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.18, 14), darkSteel);
    blastDoor.rotation.x = Math.PI / 2;
    blastDoor.position.set(0, 0.72, 1.32);
    this.surfaceGroup.add(blastDoor);

    const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 2.7, 8), darkSteel);
    tower.position.set(1.65, 1.35, -0.35);
    this.surfaceGroup.add(tower);

    this.surfaceRadar = new THREE.Group();
    this.surfaceRadar.position.set(1.65, 2.75, -0.35);
    const dish = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.22, 10, 1, true), concrete);
    dish.rotation.z = Math.PI / 2;
    this.surfaceRadar.add(dish);
    this.surfaceGroup.add(this.surfaceRadar);

    this.surfaceBeaconMat = new THREE.MeshBasicMaterial({ color: 0x3dff72 });
    const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 10), this.surfaceBeaconMat);
    beacon.position.set(1.65, 3.05, -0.35);
    this.surfaceGroup.add(beacon);

    this.expeditionMarker = new THREE.Group();
    this.expeditionMarker.position.set(0, 0.25, 3.8);
    const expCone = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.55, 8), new THREE.MeshBasicMaterial({ color: 0xffd166 }));
    expCone.rotation.x = Math.PI;
    this.expeditionMarker.add(expCone);
    this.expeditionMarker.visible = false;
    this.surfaceGroup.add(this.expeditionMarker);

    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x453120, roughness: 0.9 });
    const leafMat1 = new THREE.MeshStandardMaterial({ color: 0x1e4024, roughness: 0.85 });
    const leafMat2 = new THREE.MeshStandardMaterial({ color: 0x264f2c, roughness: 0.85 });

    const treeSpots = [
      [-5.6, -2.5], [-4.8, 0.8], [-6.0, 2.4], [-3.8, 3.6], [-2.7, -3.9], [-4.4, -4.6],
      [4.5, -2.8], [5.8, -0.4], [5.1, 2.3], [3.6, 3.9], [2.8, -4.2], [6.2, -3.2],
      [-6.5, -0.2], [-2.8, 4.9], [2.5, 5.1], [6.4, 1.2], [-5.2, 4.4], [4.9, 4.6],
      [-1.5, -5.6], [1.4, -5.8], [-3.6, -1.8], [3.8, -1.2], [-2.5, 2.1], [2.7, 2.0]
    ];

    treeSpots.forEach(([tx, tz], i) => {
      const tree = new THREE.Group();
      const sc = 0.78 + (i % 4) * 0.16;
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.08 * sc, 0.13 * sc, 0.7 * sc, 7), trunkMat);
      trunk.position.y = 0.35 * sc;
      const c1 = new THREE.Mesh(new THREE.ConeGeometry(0.65 * sc, 1.15 * sc, 7), i % 2 ? leafMat1 : leafMat2);
      c1.position.y = 1.05 * sc;
      const c2 = new THREE.Mesh(new THREE.ConeGeometry(0.46 * sc, 0.92 * sc, 7), i % 2 ? leafMat2 : leafMat1);
      c2.position.y = 1.65 * sc;
      tree.add(trunk, c1, c2);
      tree.position.set(tx, 0, tz);
      tree.userData.phase = i * 0.7;
      this.surfaceGroup.add(tree);
      this.surfaceTrees.push(tree);
    });

    const rockMat = new THREE.MeshStandardMaterial({ color: 0x4b4e49, roughness: 0.95 });
    [[-2.2, 1.2], [2.4, 1.0], [-4.2, 2.2], [4.1, 0.6]].forEach(([rx, rz], i) => {
      const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28 + (i % 2) * 0.12, 0), rockMat);
      rock.position.set(rx, 0.15, rz);
      this.surfaceGroup.add(rock);
    });

    const pCount = 120;
    const pPos = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i++) {
      pPos[i * 3] = (Math.random() - 0.5) * 14;
      pPos[i * 3 + 1] = Math.random() * 5.2 + 0.3;
      pPos[i * 3 + 2] = (Math.random() - 0.5) * 14;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
    this.weatherMat = new THREE.PointsMaterial({ color: 0xc2c8bc, size: 0.12, transparent: true, opacity: 0.28 });
    this.weatherPoints = new THREE.Points(pGeo, this.weatherMat);
    this.surfaceGroup.add(this.weatherPoints);

    this.root.add(this.surfaceGroup);
  }

  _buildBunker() {
    const totalHeight = 14.4;

    this.shaftMat = new THREE.MeshBasicMaterial({
      color: this.themeHex,
      wireframe: true,
      transparent: true,
      opacity: 0.36
    });
    const mainShaft = new THREE.Mesh(
      new THREE.CylinderGeometry(0.46, 0.46, totalHeight, 8, 10, true),
      this.shaftMat
    );
    mainShaft.position.y = 0.4;
    this.root.add(mainShaft);

    const ductCoords = [[-5.1, -3.1], [5.1, -3.1], [-5.1, 3.1], [5.1, 3.1]];
    ductCoords.forEach(([x, z]) => {
      const dMat = new THREE.LineBasicMaterial({ color: this.themeHex, transparent: true, opacity: 0.22 });
      this.ductMats.push(dMat);
      const col = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(0.32, totalHeight, 0.32)), dMat);
      col.position.set(x, 0.4, z);
      this.root.add(col);
    });

    this.hazardVisuals = {
      dust: new THREE.Mesh(
        new THREE.BoxGeometry(10.8, 1.4, 7.2),
        new THREE.MeshBasicMaterial({ color: 0xc27c2e, transparent: true, opacity: 0.24, depthWrite: false })
      ),
      water: new THREE.Mesh(
        new THREE.BoxGeometry(10.8, 0.45, 7.2),
        new THREE.MeshBasicMaterial({ color: 0x2b7cb3, transparent: true, opacity: 0.34, depthWrite: false })
      )
    };
    this.hazardVisuals.dust.position.y = -3.8;
    this.hazardVisuals.dust.visible = false;
    this.hazardVisuals.water.position.y = -6.5;
    this.hazardVisuals.water.visible = false;
    this.root.add(this.hazardVisuals.dust, this.hazardVisuals.water);

    this.floors.forEach((floor) => {
      const fGroup = new THREE.Group();
      fGroup.position.y = floor.yPos;

      const plateMat = new THREE.LineBasicMaterial({ color: this.themeHex, transparent: true, opacity: 0.28 });
      const plate = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(11.0, 0.08, 7.4)), plateMat);
      plate.position.y = -0.5;
      fGroup.add(plate);

      const corrPts = [
        new THREE.Vector3(-4.5, -0.45, 0),
        new THREE.Vector3(4.5, -0.45, 0),
        new THREE.Vector3(0, -0.45, -2.9),
        new THREE.Vector3(0, -0.45, 2.9)
      ];
      fGroup.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(corrPts), plateMat));

      floor.rooms.forEach((room) => {
        const geo = buildUniqueShellGeometry(room);
        const fillMat = new THREE.MeshBasicMaterial({ color: this.themeHex, transparent: true, opacity: 0.14 });
        const mesh = new THREE.Mesh(geo, fillMat);
        mesh.position.set(room.pos[0], 0, room.pos[1]);
        mesh.userData = { roomId: room.id, floorId: floor.id };

        const edgeMat = new THREE.LineBasicMaterial({ color: this.themeHex, transparent: true, opacity: 0.88 });
        mesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo), edgeMat));

        const roomActors = [];
        const interior = buildRoomInterior(room, roomActors);
        interior.position.x = room.pos[0];
        interior.position.z = room.pos[1];
        fGroup.add(interior);
        roomActors.forEach((a) => this.animActors.push({ actor: a, roomId: room.id }));

        const { sprite, mat: labelMat } = makeRoomLabelSprite(room.code, room.short, this.themeHex);
        sprite.position.set(room.pos[0], room.size[1] * 0.5 + 0.52, room.pos[1]);
        fGroup.add(sprite);
        fGroup.add(mesh);

        this.roomEntries.push({ room, floor, mesh, fillMat, edgeMat, sprite, labelMat, interior });
      });

      this.root.add(fGroup);
      this.floorGroups.set(floor.id, { group: fGroup, plateMat });
    });

    this._buildExpansionSlots();
    this.refreshHighlights();
  }

  _buildExpansionSlots() {
    this.root.add(this.expansionGroup);
    const slotDefs = [
      { id: "slot4", code: "2E", floorId: "L2", fallbackY: 1.2 },
      { id: "slot1", code: "3E", floorId: "L3", fallbackY: -1.2 },
      { id: "slot2", code: "4E", floorId: "L4", fallbackY: -3.6 },
      { id: "slot3", code: "5E", floorId: "L5", fallbackY: -6.0 }
    ];

    slotDefs.forEach((def) => {
      const fl = this.floors.find((f) => f.id === def.floorId);
      const y = fl ? fl.yPos : def.fallbackY;
      const g = new THREE.Group();
      g.position.set(7.1, y, 0);

      const bridge = new THREE.Mesh(
        new THREE.BoxGeometry(1.4, 0.22, 0.9),
        new THREE.MeshStandardMaterial({ color: 0x38423a, roughness: 0.8 })
      );
      bridge.position.set(-1.35, -0.38, 0);
      g.add(bridge);

      const content = new THREE.Group();
      g.add(content);

      this.expansionGroup.add(g);
      this.expansionSlots.set(def.id, { def, group: g, content, sprite: null });
    });
  }

  setShelterSlots(slots = []) {
    if (Array.isArray(slots) && slots.length) this.lastSlots = slots;
    const activeSlots = this.lastSlots;
    const bpNames = {
      aux_gen: "ГЕНЕРАТОР",
      depot5: "СКЛАД №5",
      biolab: "БИОЛАБ",
      quarters: "ЖИЛ. БЛОК"
    };

    activeSlots.forEach((slot) => {
      const entry = this.expansionSlots.get(slot.id);
      if (!entry) return;

      while (entry.content.children.length) entry.content.remove(entry.content.children[0]);
      if (entry.sprite) {
        entry.group.remove(entry.sprite);
        entry.sprite = null;
      }

      const c = entry.content;
      const bayGeo = new THREE.BoxGeometry(2.1, 1.0, 2.2);

      if (slot.state === "rubble") {
        const wire = new THREE.LineSegments(
          new THREE.EdgesGeometry(bayGeo),
          new THREE.LineBasicMaterial({ color: 0x6b6052, transparent: true, opacity: 0.45 })
        );
        c.add(wire);
        const rockMat = new THREE.MeshStandardMaterial({ color: 0x4f473d, roughness: 0.95 });
        for (let i = 0; i < 6; i++) {
          const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28 + (i % 3) * 0.08, 0), rockMat);
          rock.position.set((i % 3 - 1) * 0.48, -0.25 + Math.floor(i / 3) * 0.25, (i % 2 ? 1 : -1) * 0.32);
          c.add(rock);
        }
      } else if (slot.state === "empty") {
        const wire = new THREE.LineSegments(
          new THREE.EdgesGeometry(bayGeo),
          new THREE.LineBasicMaterial({ color: 0xffd166, transparent: true, opacity: 0.85 })
        );
        const pad = new THREE.Mesh(
          new THREE.BoxGeometry(2.0, 0.08, 2.1),
          new THREE.MeshBasicMaterial({ color: 0xffd166, transparent: true, opacity: 0.16 })
        );
        pad.position.y = -0.46;
        c.add(wire, pad);
        const { sprite } = makeRoomLabelSprite(slot.code, "СТРОЙКА", 0xffd166);
        sprite.position.set(0, 0.95, 0);
        entry.group.add(sprite);
        entry.sprite = sprite;
      } else if (slot.state === "built") {
        const shell = new THREE.Mesh(
          bayGeo,
          new THREE.MeshBasicMaterial({ color: this.themeHex, transparent: true, opacity: 0.16 })
        );
        const edges = new THREE.LineSegments(
          new THREE.EdgesGeometry(bayGeo),
          new THREE.LineBasicMaterial({ color: this.themeHex, transparent: true, opacity: 0.95 })
        );
        c.add(shell, edges);

        if (slot.building === "aux_gen") {
          const genMat = new THREE.MeshStandardMaterial({ color: 0xffb62e, emissive: 0x8f5900, roughness: 0.4 });
          [-0.45, 0.45].forEach((gx) => {
            const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.72, 12), genMat);
            cyl.position.set(gx, -0.08, 0);
            c.add(cyl);
          });
        } else if (slot.building === "biolab") {
          const podMat = new THREE.MeshStandardMaterial({ color: 0x4cff84, emissive: 0x1a8f3d, transparent: true, opacity: 0.85 });
          [-0.5, 0, 0.5].forEach((px) => {
            const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.7, 10), podMat);
            pod.position.set(px, -0.08, 0);
            c.add(pod);
          });
        } else if (slot.building === "depot5") {
          const crateMat = new THREE.MeshStandardMaterial({ color: 0x9c7b4a, roughness: 0.8 });
          [[-0.45, -0.25, -0.35], [0.35, -0.25, -0.3], [0, -0.25, 0.4], [-0.2, 0.15, -0.3]].forEach(([x, y, z]) => {
            const box = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.36, 0.52), crateMat);
            box.position.set(x, y, z);
            c.add(box);
          });
        } else {
          const bunkMat = new THREE.MeshStandardMaterial({ color: 0xd9c29c, emissive: 0x4d3a1f, roughness: 0.7 });
          [-0.5, 0.5].forEach((bx) => {
            const blk = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.56, 1.4), bunkMat);
            blk.position.set(bx, -0.15, 0);
            c.add(blk);
          });
        }

        const { sprite } = makeRoomLabelSprite(slot.code, bpNames[slot.building] || "МОДУЛЬ", this.themeHex);
        sprite.position.set(0, 0.98, 0);
        entry.group.add(sprite);
        entry.sprite = sprite;
      }
    });

    this.refreshHighlights();
  }

  setSurfaceSeason(seasonId) {
    this.surfaceSeason = seasonId || "normal";
    if (!this.surfaceGroundMat) return;
    if (seasonId === "dust") {
      this.surfaceGroundMat.color.setHex(0x5c3e24);
      this.surfaceHillMat.color.setHex(0x634529);
      this.weatherMat.color.setHex(0xd9934c);
      this.weatherMat.opacity = 0.62;
    } else if (seasonId === "frost") {
      this.surfaceGroundMat.color.setHex(0x3a5161);
      this.surfaceHillMat.color.setHex(0x4b6273);
      this.weatherMat.color.setHex(0xe8f6ff);
      this.weatherMat.opacity = 0.7;
    } else if (seasonId === "influx") {
      this.surfaceGroundMat.color.setHex(0x353b29);
      this.surfaceHillMat.color.setHex(0x3a402e);
      this.weatherMat.color.setHex(0xc8cfb8);
      this.weatherMat.opacity = 0.28;
    } else {
      this.surfaceGroundMat.color.setHex(0x263123);
      this.surfaceHillMat.color.setHex(0x2c3627);
      this.weatherMat.color.setHex(0xc2c8bc);
      this.weatherMat.opacity = 0.26;
    }
  }

  _bind() {
    const dom = this.renderer.domElement;
    dom.style.touchAction = "none";

    dom.addEventListener("pointerdown", (e) => {
      this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (this.pointers.size === 1) {
        this.dragMoved = false;
        this.lastPinchDist = null;
      }
      dom.setPointerCapture(e.pointerId);
    });

    dom.addEventListener("pointermove", (e) => {
      if (!this.pointers.has(e.pointerId)) return;
      const prev = this.pointers.get(e.pointerId);
      const curr = { x: e.clientX, y: e.clientY };
      this.pointers.set(e.pointerId, curr);

      if (this.pointers.size === 2) {
        const pts = Array.from(this.pointers.values());
        const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        if (this.lastPinchDist !== null) {
          const minD = this.inspectMode ? 3.2 : 8.5;
          this.distance = Math.max(minD, Math.min(34, this.distance + (this.lastPinchDist - dist) * 0.04));
        }
        this.lastPinchDist = dist;
        this.dragMoved = true;
        return;
      }

      const dx = curr.x - prev.x;
      const dy = curr.y - prev.y;
      if (Math.abs(dx) + Math.abs(dy) > 3) this.dragMoved = true;
      this.yaw -= dx * 0.008;
      this.pitch = Math.max(-0.35, Math.min(1.22, this.pitch + dy * 0.007));
    });

    const handleUp = (e) => {
      const wasSingle = this.pointers.size === 1;
      this.pointers.delete(e.pointerId);
      if (this.pointers.size < 2) this.lastPinchDist = null;
      if (!wasSingle || this.dragMoved) return;

      const rect = dom.getBoundingClientRect();
      const ndc = new THREE.Vector2(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -((e.clientY - rect.top) / rect.height) * 2 + 1
      );
      this.raycaster.setFromCamera(ndc, this.camera);
      const visibleMeshes = this.roomEntries
        .filter((r) => this.selectedFloorId === "ALL" || r.floor.id === this.selectedFloorId)
        .map((r) => r.mesh);
      const hits = this.raycaster.intersectObjects(visibleMeshes, false);
      if (hits.length > 0) {
        const { roomId, floorId } = hits[0].object.userData;
        const now = performance.now();
        const isDouble = roomId === this.selectedRoomId && now - this.lastClickTime < 420;
        this.lastClickTime = now;
        this.selectRoom(roomId, floorId);
        if (isDouble) this.setInspectMode(!this.inspectMode);
        this.onSelectRoom(roomId, floorId, this.inspectMode);
      }
    };

    dom.addEventListener("pointerup", handleUp);
    dom.addEventListener("pointercancel", handleUp);

    dom.addEventListener(
      "wheel",
      (e) => {
        e.preventDefault();
        const minD = this.inspectMode ? 3.2 : 8.5;
        this.distance = Math.max(minD, Math.min(34, this.distance + e.deltaY * 0.012));
      },
      { passive: false }
    );

    window.addEventListener("resize", () => this.resize());
  }

  _updateFocusTarget() {
    if (this.selectedFloorId === "SURFACE") {
      this.interiorLight.intensity = 0;
      this.targetCenter.set(0, 9.1, 0);
      this.distance = 14.5;
      this.pitch = 0.44;
      return;
    }

    if (this.inspectMode) {
      const entry = this.roomEntries.find((e) => e.room.id === this.selectedRoomId);
      if (entry) {
        this.targetCenter.set(entry.room.pos[0], entry.floor.yPos, entry.room.pos[1]);
        this.distance = 4.6;
        this.pitch = 0.56;
        this.interiorLight.position.set(entry.room.pos[0], entry.floor.yPos + 1.35, entry.room.pos[1] + 0.6);
        this.interiorLight.intensity = 6.5;
        return;
      }
    }

    this.interiorLight.intensity = 0;
    if (this.selectedFloorId === "ALL") {
      this.targetCenter.set(0.6, 1.0, 0);
      this.distance = 24.5;
    } else {
      const fl = this.floors.find((f) => f.id === this.selectedFloorId);
      this.targetCenter.set(0.4, fl ? fl.yPos : 0, 0);
      this.distance = 13.8;
    }
  }

  setFloorFilter(floorId) {
    this.selectedFloorId = floorId;
    this.inspectMode = false;
    this._updateFocusTarget();
    this.refreshHighlights();
  }

  selectRoom(roomId, floorId) {
    this.selectedRoomId = roomId;
    if (floorId && this.selectedFloorId !== "ALL" && this.selectedFloorId !== "SURFACE") {
      this.selectedFloorId = floorId;
    }
    this._updateFocusTarget();
    this.refreshHighlights();
  }

  setInspectMode(flag) {
    this.inspectMode = Boolean(flag);
    if (this.inspectMode && this.selectedFloorId === "SURFACE") {
      this.selectedFloorId = "ALL";
    }
    this._updateFocusTarget();
    this.refreshHighlights();
  }

  setOverloadAlert(flag) {
    this.overloadAlert = Boolean(flag);
  }

  setOverloadHazards(ids) {
    this.activeHazards = new Set(ids || []);
    if (this.hazardVisuals) {
      this.hazardVisuals.dust.visible = this.activeHazards.has("filtration");
      this.hazardVisuals.water.visible = this.activeHazards.has("water");
    }
    this.refreshHighlights();
  }

  setExpeditionActive(flag) {
    this.expeditionActive = Boolean(flag);
    if (this.expeditionMarker) this.expeditionMarker.visible = this.expeditionActive;
  }

  setAutoRotate(flag) {
    this.autoRotate = flag;
  }

  setLabelsVisible(flag) {
    this.labelsVisible = flag;
    this.refreshHighlights();
  }

  resetCamera() {
    this.yaw = 0.62;
    this.pitch = this.inspectMode ? 0.56 : 0.42;
    this._updateFocusTarget();
  }

  setTheme(themeId) {
    this.themeHex = THEME_HEX[themeId] || THEME_HEX.green;
    this.shaftMat.color.setHex(this.themeHex);
    this.ductMats.forEach((m) => m.color.setHex(this.themeHex));
    this.floorGroups.forEach(({ plateMat }) => plateMat.color.setHex(this.themeHex));
    if (this.lastSlots.length) this.setShelterSlots(this.lastSlots);
    else this.refreshHighlights();
  }

  refreshHighlights() {
    const warnHex = 0xff7a33;
    const dangerHex = 0xff3b28;
    const isSurf = this.selectedFloorId === "SURFACE";

    this.floorGroups.forEach(({ plateMat }, flId) => {
      if (this.inspectMode || isSurf) {
        plateMat.opacity = 0.05;
      } else {
        const activeFloor = this.selectedFloorId === "ALL" || this.selectedFloorId === flId;
        plateMat.opacity = activeFloor ? 0.34 : 0.06;
      }
      if (flId === "L0" && this.activeHazards.has("security")) plateMat.color.setHex(dangerHex);
      else if (flId === "L3" && this.activeHazards.has("quarters")) plateMat.color.setHex(dangerHex);
      else plateMat.color.setHex(this.themeHex);
    });

    this.shaftMat.opacity = this.inspectMode || isSurf ? 0.08 : 0.36;

    this.expansionSlots.forEach((entry) => {
      const matchFloor = this.selectedFloorId === "ALL" || this.selectedFloorId === entry.def.floorId;
      entry.group.visible = !this.inspectMode && !isSurf && matchFloor;
      if (entry.sprite) entry.sprite.visible = this.labelsVisible && entry.group.visible;
    });

    this.roomEntries.forEach((entry) => {
      const inFocusFloor = this.selectedFloorId === "ALL" || this.selectedFloorId === entry.floor.id;
      const isSelected = entry.room.id === this.selectedRoomId;
      let baseColor = entry.room.alertLevel === "warn" ? warnHex : this.themeHex;

      if (this.activeHazards.has("security") && entry.floor.id === "L0") baseColor = dangerHex;
      if (this.activeHazards.has("quarters") && entry.room.id === "quarters_north") baseColor = dangerHex;
      if (this.activeHazards.has("archive") && ["national_archive", "cryo_server"].includes(entry.room.id)) baseColor = dangerHex;

      entry.fillMat.color.setHex(isSelected ? this.themeHex : baseColor);
      entry.edgeMat.color.setHex(isSelected ? this.themeHex : baseColor);
      entry.labelMat.color.setHex(isSelected ? 0xffffff : baseColor);

      if (this.inspectMode) {
        entry.interior.visible = isSelected;
        entry.fillMat.opacity = isSelected ? 0.02 : 0.01;
        entry.edgeMat.opacity = isSelected ? 0.52 : 0.07;
        entry.sprite.visible = this.labelsVisible && isSelected;
      } else if (isSurf) {
        entry.interior.visible = false;
        entry.fillMat.opacity = 0.02;
        entry.edgeMat.opacity = 0.1;
        entry.sprite.visible = false;
      } else {
        entry.interior.visible = isSelected && this.selectedFloorId !== "ALL";
        if (isSelected) {
          entry.fillMat.opacity = this.selectedFloorId !== "ALL" ? 0.08 : 0.5;
          entry.edgeMat.opacity = 1.0;
        } else if (inFocusFloor) {
          entry.fillMat.opacity = 0.14;
          entry.edgeMat.opacity = 0.78;
        } else {
          entry.fillMat.opacity = 0.02;
          entry.edgeMat.opacity = 0.12;
        }
        entry.sprite.visible =
          this.labelsVisible && (isSelected || (this.selectedFloorId !== "ALL" && inFocusFloor));
      }
      entry.labelMat.opacity = isSelected ? 1.0 : 0.78;
    });
  }

  resize() {
    if (!this.mount) return;
    const w = this.mount.clientWidth;
    const h = this.mount.clientHeight;
    if (w < 10 || h < 10) return;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.resize();
    const loop = (t) => {
      if (!this.running) return;
      if (this.autoRotate && this.pointers.size === 0) {
        this.yaw += this.inspectMode ? 0.0022 : 0.0034;
      }
      this.currentCenter.lerp(this.targetCenter, 0.09);

      const cx = this.currentCenter.x + Math.cos(this.pitch) * Math.sin(this.yaw) * this.distance;
      const cy = this.currentCenter.y + Math.sin(this.pitch) * this.distance;
      const cz = this.currentCenter.z + Math.cos(this.pitch) * Math.cos(this.yaw) * this.distance;

      this.camera.position.set(cx, cy, cz);
      this.camera.lookAt(this.currentCenter);

      if (this.surfaceRadar) this.surfaceRadar.rotation.y = t * 0.0012;
      if (this.surfaceBeaconMat) {
        const alertOn = this.overloadAlert || this.activeHazards.size > 0;
        this.surfaceBeaconMat.color.setHex(alertOn ? (Math.sin(t * 0.015) > 0 ? 0xff2e1f : 0x520b07) : 0x3dff72);
      }
      if (this.expeditionMarker && this.expeditionActive) {
        this.expeditionMarker.position.y = 0.35 + Math.sin(t * 0.006) * 0.12;
      }
      if (this.weatherPoints) {
        const pos = this.weatherPoints.geometry.attributes.position;
        const speedY = this.surfaceSeason === "frost" ? 0.022 : this.surfaceSeason === "dust" ? 0.01 : 0.008;
        const driftX = this.surfaceSeason === "dust" ? 0.045 : 0.006;
        for (let i = 0; i < pos.count; i++) {
          let y = pos.getY(i) - speedY;
          let x = pos.getX(i) + driftX;
          if (y < 0.15) y = 5.2;
          if (x > 7) x = -7;
          pos.setY(i, y);
          pos.setX(i, x);
        }
        pos.needsUpdate = true;
      }
      this.surfaceTrees.forEach((tr) => {
        const wind = this.surfaceSeason === "dust" ? 0.08 : 0.035;
        tr.rotation.z = Math.sin(t * 0.0016 + tr.userData.phase) * wind;
      });

      this.animActors.forEach(({ actor, roomId }) => {
        if (roomId !== this.selectedRoomId) return;
        const ud = actor.userData;
        if (ud.isReactorCore) {
          const pulse = 1.1 + Math.sin(t * (this.overloadAlert ? 0.02 : 0.005)) * 0.4;
          actor.material.emissiveIntensity = pulse;
          actor.material.color.setHex(this.overloadAlert ? 0xff3b28 : 0x3dff72);
          actor.material.emissive.setHex(this.overloadAlert ? 0xff1e0e : 0x29c956);
        } else if (ud.isFloat) {
          actor.position.y = Math.sin(t * 0.004) * 0.05;
          actor.rotation.y = t * 0.0012;
        } else if (ud.role === "walk") {
          const s = t * 0.0024 + ud.phase;
          actor.position.x = ud.originX + Math.sin(s * 0.6) * 0.24;
          actor.position.z = ud.originZ + Math.cos(s * 0.6) * 0.16;
          actor.rotation.y = Math.atan2(Math.cos(s * 0.6) * 0.24, -Math.sin(s * 0.6) * 0.16);
          ud.leftLeg.rotation.x = Math.sin(s * 3.2) * 0.45;
          ud.rightLeg.rotation.x = -Math.sin(s * 3.2) * 0.45;
          ud.leftArm.rotation.x = -Math.sin(s * 3.2) * 0.3;
          ud.rightArm.rotation.x = Math.sin(s * 3.2) * 0.3;
        } else if (ud.role === "sit") {
          const s = t * 0.003 + ud.phase;
          ud.head.rotation.y = Math.sin(s * 0.7) * 0.28;
          ud.leftArm.rotation.x = -0.6 + Math.sin(s * 2.1) * 0.08;
          ud.rightArm.rotation.x = -0.6 - Math.sin(s * 2.1) * 0.08;
        } else if (ud.role === "guard") {
          ud.head.rotation.y = Math.sin(t * 0.0016 + ud.phase) * 0.4;
        }
      });

      this.renderer.render(this.scene, this.camera);
      this.rafId = requestAnimationFrame(loop);
    };
    this.rafId = requestAnimationFrame(loop);
  }

  stop() {
    this.running = false;
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }
}