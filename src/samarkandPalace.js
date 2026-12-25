// =========================================================================
// Samarqand Timuriy Saroyi, Firuza Gumbazlar, O'yma Marmar Ustunlar,
// Sayqallangan 10x11 Taxta va Timuriy Figura Bezaklari Moduli
//
// Rang uyg'unligi (60-30-10 qoidasi):
//   60% Issiq Samarqand marmari, travertin, qumtosh va yong'oq yog'ochi
//   30% Sirlangan firuza gumbazlar, lojuvard-kobalt girih koshin va shom osmoni
//   10% Qadimiy Timuriy oltin, bronza va mis mangal olovi
// =========================================================================
import * as THREE from 'three';
import {
  GRID_ROWS,
  MAIN_COL_MIN,
  MAIN_COL_MAX,
  BLACK_CITADEL,
  WHITE_CITADEL,
  FILE_LETTERS
} from './tamerlaneRules.js';

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function configureTexture(canvas, { repeatX = 1, repeatY = 1, isColor = true, maxAniso = 8 } = {}) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = maxAniso;
  if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function seededRand(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function drawEightPointStar(ctx, cx, cy, outerR, innerR, fill, stroke, lineWidth = 2) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.beginPath();
  for (let i = 0; i < 16; i++) {
    const ang = (i * Math.PI) / 8;
    const rad = i % 2 === 0 ? outerR : innerR;
    const x = Math.cos(ang) * rad;
    const y = Math.sin(ang) * rad;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
  ctx.restore();
}

// =========================================================================
// 1. Protsedurali Samarqand PBR Teksturalari
// =========================================================================
export function createSamarkandTextures(maxAniso = 8) {
  const rand = seededRand(1405);

  // --- A) Iliq Samarqand krem-marmari (ustunlar va devorlar) ---
  const marbleC = makeCanvas(512, 512);
  const mCtx = marbleC.getContext('2d');
  mCtx.fillStyle = '#e5d8c1';
  mCtx.fillRect(0, 0, 512, 512);
  // Yumshoq iliq dog'lar
  for (let i = 0; i < 90; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const r = 35 + rand() * 95;
    const g = mCtx.createRadialGradient(x, y, 2, x, y, r);
    const warm = rand() > 0.45 ? 'rgba(205, 184, 148, 0.16)' : 'rgba(248, 241, 228, 0.18)';
    g.addColorStop(0, warm);
    g.addColorStop(1, 'rgba(229, 216, 193, 0)');
    mCtx.fillStyle = g;
    mCtx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  // Nozik tabiiy marmar tomirlari
  const marbleBumpC = makeCanvas(512, 512);
  const mbCtx = marbleBumpC.getContext('2d');
  mbCtx.fillStyle = '#808080';
  mbCtx.fillRect(0, 0, 512, 512);
  for (let v = 0; v < 26; v++) {
    let x = rand() * 512;
    let y = rand() * 512;
    mCtx.beginPath();
    mbCtx.beginPath();
    mCtx.moveTo(x, y);
    mbCtx.moveTo(x, y);
    const segs = 12 + Math.floor(rand() * 10);
    for (let s = 0; s < segs; s++) {
      x += (rand() - 0.35) * 48;
      y += (rand() - 0.5) * 44;
      mCtx.lineTo(x, y);
      mbCtx.lineTo(x, y);
    }
    mCtx.strokeStyle = rand() > 0.2 ? 'rgba(166, 140, 104, 0.22)' : 'rgba(205, 174, 112, 0.20)';
    mCtx.lineWidth = 0.8 + rand() * 2.2;
    mCtx.stroke();
    mbCtx.strokeStyle = 'rgba(95, 95, 95, 0.35)';
    mbCtx.lineWidth = 1.2;
    mbCtx.stroke();
  }
  const marbleMap = configureTexture(marbleC, { repeatX: 2, repeatY: 2, maxAniso });
  const marbleBump = configureTexture(marbleBumpC, { repeatX: 2, repeatY: 2, isColor: false, maxAniso });

  // --- B) Sirlangan Firuza gumbaz koshini (Go'ri Amir uslubi) ---
  const domeC = makeCanvas(512, 512);
  const dCtx = domeC.getContext('2d');
  const domeBumpC = makeCanvas(512, 512);
  const dbCtx = domeBumpC.getContext('2d');
  dCtx.fillStyle = '#1b8a99';
  dCtx.fillRect(0, 0, 512, 512);
  dbCtx.fillStyle = '#8a8a8a';
  dbCtx.fillRect(0, 0, 512, 512);

  const tileRows = 24;
  const tileCols = 16;
  const tw = 512 / tileCols;
  const th = 512 / tileRows;
  for (let r = 0; r < tileRows; r++) {
    const offsetX = r % 2 === 0 ? 0 : tw * 0.5;
    for (let c = -1; c <= tileCols; c++) {
      const shade = rand();
      const col = shade < 0.33 ? '#1e9aa8' : shade < 0.72 ? '#16808f' : '#26aab6';
      dCtx.fillStyle = col;
      dCtx.fillRect(c * tw + offsetX + 1, r * th + 1, tw - 2, th - 2);
      // Yorug' sirlangan jilo
      dCtx.fillStyle = 'rgba(180, 244, 248, 0.08)';
      dCtx.fillRect(c * tw + offsetX + 2, r * th + 2, tw - 4, th * 0.36);
      // Koshin chok chizig'i
      dCtx.strokeStyle = 'rgba(15, 58, 72, 0.55)';
      dCtx.lineWidth = 1.1;
      dCtx.strokeRect(c * tw + offsetX + 0.5, r * th + 0.5, tw - 1, th - 1);
      dbCtx.strokeStyle = '#383838';
      dbCtx.lineWidth = 1.5;
      dbCtx.strokeRect(c * tw + offsetX + 0.5, r * th + 0.5, tw - 1, th - 1);
    }
    // Har 6-qatorda nozik oltin-lojuvard geometrik halqa
    if (r % 6 === 2) {
      dCtx.fillStyle = '#12315c';
      dCtx.fillRect(0, r * th, 512, th * 0.45);
      dCtx.fillStyle = '#d4af52';
      for (let k = 0; k < 32; k++) {
        dCtx.fillRect(k * 16 + 4, r * th + 3, 6, 4);
      }
    }
  }
  const turquoiseDomeMap = configureTexture(domeC, { repeatX: 3, repeatY: 1, maxAniso });
  const turquoiseDomeBump = configureTexture(domeBumpC, { repeatX: 3, repeatY: 1, isColor: false, maxAniso });

  // --- C) Lojuvard-Firuza-Oltin Girih Koshin Pannosi ---
  const girihC = makeCanvas(512, 512);
  const gCtx = girihC.getContext('2d');
  gCtx.fillStyle = '#112a4f';
  gCtx.fillRect(0, 0, 512, 512);
  const cell = 128;
  for (let y = 0; y < 512; y += cell) {
    for (let x = 0; x < 512; x += cell) {
      const cx = x + cell * 0.5;
      const cy = y + cell * 0.5;
      gCtx.strokeStyle = 'rgba(212, 175, 82, 0.72)';
      gCtx.lineWidth = 2.2;
      gCtx.strokeRect(x + 4, y + 4, cell - 8, cell - 8);
      drawEightPointStar(gCtx, cx, cy, 48, 28, '#1b8999', '#e5c671', 2.4);
      drawEightPointStar(gCtx, cx, cy, 24, 13, '#10284b', '#f0d88b', 1.8);
      drawEightPointStar(gCtx, cx, cy, 10, 5, '#d4af52', null, 0);
      // Burchak romblari
      for (const [bx, by] of [[x, y], [x + cell, y], [x, y + cell], [x + cell, y + cell]]) {
        drawEightPointStar(gCtx, bx, by, 18, 9, '#23a1af', '#d4af52', 1.6);
      }
    }
  }
  const girihMosaicMap = configureTexture(girihC, { repeatX: 1, repeatY: 1, maxAniso });

  // --- D) Samarqand saroy hovlisi marmar-qumtosh poli ---
  const floorC = makeCanvas(512, 512);
  const fCtx = floorC.getContext('2d');
  const floorBumpC = makeCanvas(512, 512);
  const fbCtx = floorBumpC.getContext('2d');
  fCtx.fillStyle = '#c4ae8e';
  fCtx.fillRect(0, 0, 512, 512);
  fbCtx.fillStyle = '#858585';
  fbCtx.fillRect(0, 0, 512, 512);

  const fGrid = 4;
  const fStep = 512 / fGrid;
  for (let r = 0; r < fGrid; r++) {
    for (let c = 0; c < fGrid; c++) {
      const tint = (r + c) % 2 === 0 ? '#cbb697' : '#bca583';
      fCtx.fillStyle = tint;
      fCtx.fillRect(c * fStep + 3, r * fStep + 3, fStep - 6, fStep - 6);
      // Nozik ichki ramka
      fCtx.strokeStyle = 'rgba(255, 248, 232, 0.22)';
      fCtx.lineWidth = 1.5;
      fCtx.strokeRect(c * fStep + 8, r * fStep + 8, fStep - 16, fStep - 16);
      // Lojuvard-oltin kichik koshin kesishmasi
      drawEightPointStar(fCtx, c * fStep, r * fStep, 11, 6, '#1a426d', '#c9a24b', 1.2);
      // Plita choki
      fCtx.strokeStyle = '#7c6850';
      fCtx.lineWidth = 4;
      fCtx.strokeRect(c * fStep, r * fStep, fStep, fStep);
      fbCtx.strokeStyle = '#2d2d2d';
      fbCtx.lineWidth = 6;
      fbCtx.strokeRect(c * fStep, r * fStep, fStep, fStep);
    }
  }
  const courtyardFloorMap = configureTexture(floorC, { repeatX: 7, repeatY: 7, maxAniso });
  const courtyardFloorBump = configureTexture(floorBumpC, { repeatX: 7, repeatY: 7, isColor: false, maxAniso });

  // --- E) Buxoro fil suyagi marmari (oq katak) ---
  const lightC = makeCanvas(256, 256);
  const lCtx = lightC.getContext('2d');
  lCtx.fillStyle = '#e8dec8';
  lCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 24; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    const rad = 28 + rand() * 70;
    const g = lCtx.createRadialGradient(x, y, 2, x, y, rad);
    g.addColorStop(0, 'rgba(255, 252, 244, 0.25)');
    g.addColorStop(1, 'rgba(218, 202, 174, 0)');
    lCtx.fillStyle = g;
    lCtx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  for (let v = 0; v < 10; v++) {
    let x = rand() * 256;
    let y = rand() * 256;
    lCtx.beginPath();
    lCtx.moveTo(x, y);
    for (let s = 0; s < 8; s++) {
      x += (rand() - 0.4) * 38;
      y += (rand() - 0.5) * 34;
      lCtx.lineTo(x, y);
    }
    lCtx.strokeStyle = 'rgba(176, 150, 114, 0.25)';
    lCtx.lineWidth = 1.0 + rand() * 1.4;
    lCtx.stroke();
  }
  // Nozik oltin-sariq ichki qirra
  lCtx.strokeStyle = 'rgba(196, 162, 86, 0.35)';
  lCtx.lineWidth = 4;
  lCtx.strokeRect(4, 4, 248, 248);
  const boardLightMap = configureTexture(lightC, { maxAniso });

  // --- F) Samarqand chuqur lojuvard-shifer (qora katak) ---
  const darkC = makeCanvas(256, 256);
  const dkCtx = darkC.getContext('2d');
  dkCtx.fillStyle = '#1d324a';
  dkCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 28; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    const rad = 24 + rand() * 68;
    const g = dkCtx.createRadialGradient(x, y, 2, x, y, rad);
    g.addColorStop(0, rand() > 0.5 ? 'rgba(42, 88, 122, 0.24)' : 'rgba(14, 26, 42, 0.25)');
    g.addColorStop(1, 'rgba(29, 50, 74, 0)');
    dkCtx.fillStyle = g;
    dkCtx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  // Nozik oltin pirit (lapis lazuli) zarrachalari va tomirlari
  for (let v = 0; v < 7; v++) {
    let x = rand() * 256;
    let y = rand() * 256;
    dkCtx.beginPath();
    dkCtx.moveTo(x, y);
    for (let s = 0; s < 6; s++) {
      x += (rand() - 0.35) * 42;
      y += (rand() - 0.5) * 32;
      dkCtx.lineTo(x, y);
    }
    dkCtx.strokeStyle = 'rgba(206, 174, 102, 0.20)';
    dkCtx.lineWidth = 0.9 + rand() * 1.1;
    dkCtx.stroke();
  }
  dkCtx.strokeStyle = 'rgba(212, 175, 82, 0.28)';
  dkCtx.lineWidth = 4;
  dkCtx.strokeRect(4, 4, 248, 248);
  const boardDarkMap = configureTexture(darkC, { maxAniso });

  // --- G) Qal'a (Sitadel) sirlangan firuza + oltin 8 qirrali yulduz ---
  const citC = makeCanvas(256, 256);
  const cCtx = citC.getContext('2d');
  cCtx.fillStyle = '#187584';
  cCtx.fillRect(0, 0, 256, 256);
  cCtx.strokeStyle = '#d8b152';
  cCtx.lineWidth = 10;
  cCtx.strokeRect(10, 10, 236, 236);
  drawEightPointStar(cCtx, 128, 128, 86, 52, '#1f95a5', '#f2d37c', 5);
  drawEightPointStar(cCtx, 128, 128, 46, 25, '#112e55', '#e4bf62', 3.5);
  drawEightPointStar(cCtx, 128, 128, 18, 9, '#d8b152', null, 0);
  const citadelTileMap = configureTexture(citC, { maxAniso });

  // --- H) Figura osti yumshoq kontakt-soya ---
  const shC = makeCanvas(128, 128);
  const sCtx = shC.getContext('2d');
  const sg = sCtx.createRadialGradient(64, 64, 6, 64, 64, 62);
  sg.addColorStop(0.0, 'rgba(6, 10, 18, 0.56)');
  sg.addColorStop(0.55, 'rgba(6, 10, 18, 0.24)');
  sg.addColorStop(1.0, 'rgba(6, 10, 18, 0.0)');
  sCtx.fillStyle = sg;
  sCtx.fillRect(0, 0, 128, 128);
  const contactShadowTex = new THREE.CanvasTexture(shC);
  contactShadowTex.needsUpdate = true;

  // --- I) Panjara (Mashrabiya) yog'och-ganch darcha naqshi ---
  const panjC = makeCanvas(256, 256);
  const pCtx = panjC.getContext('2d');
  const pg = pCtx.createLinearGradient(0, 0, 0, 256);
  pg.addColorStop(0, '#ffe3a3');
  pg.addColorStop(0.55, '#e8a852');
  pg.addColorStop(1, '#c4792d');
  pCtx.fillStyle = pg;
  pCtx.fillRect(0, 0, 256, 256);
  // Geometrik 8 qirrali panjara
  for (let py = 0; py < 256; py += 64) {
    for (let px = 0; px < 256; px += 64) {
      drawEightPointStar(pCtx, px + 32, py + 32, 27, 15, null, '#2b1e14', 4.5);
      pCtx.strokeStyle = '#3b281a';
      pCtx.lineWidth = 3.5;
      pCtx.strokeRect(px + 2, py + 2, 60, 60);
      pCtx.beginPath();
      pCtx.moveTo(px + 32, py);
      pCtx.lineTo(px + 32, py + 64);
      pCtx.moveTo(px, py + 32);
      pCtx.lineTo(px + 64, py + 32);
      pCtx.stroke();
    }
  }
  pCtx.strokeStyle = '#24180f';
  pCtx.lineWidth = 12;
  pCtx.strokeRect(0, 0, 256, 256);
  const panjaraWindowMap = configureTexture(panjC, { maxAniso });

  // --- J) Islimiy gorizontal koshin frizi (cho'zilishlarsiz!) ---
  const islC = makeCanvas(256, 128);
  const iCtx = islC.getContext('2d');
  iCtx.fillStyle = '#0f284c';
  iCtx.fillRect(0, 0, 256, 128);
  iCtx.fillStyle = '#d4af52';
  iCtx.fillRect(0, 6, 256, 6);
  iCtx.fillRect(0, 116, 256, 6);
  iCtx.fillStyle = '#1d8e9e';
  iCtx.fillRect(0, 16, 256, 4);
  iCtx.fillRect(0, 108, 256, 4);
  for (let ix = 0; ix < 256; ix += 128) {
    drawEightPointStar(iCtx, ix + 64, 64, 34, 18, '#1b8a99', '#edd07c', 2.4);
    drawEightPointStar(iCtx, ix + 64, 64, 14, 7, '#0f284c', '#d4af52', 1.6);
    drawEightPointStar(iCtx, ix, 64, 16, 9, '#d4af52', '#10294e', 1.5);
  }
  const islimiyFriezeMap = configureTexture(islC, { maxAniso });

  // --- K) O'yma marmar (ustunlar, kursi, pilastr, guldonlar uchun bo'rtma naqsh) ---
  const cmC = makeCanvas(512, 512);
  const cmCtx = cmC.getContext('2d');
  const cmBumpC = makeCanvas(512, 512);
  const cmbCtx = cmBumpC.getContext('2d');
  cmCtx.fillStyle = '#e5d8c0';
  cmCtx.fillRect(0, 0, 512, 512);
  cmbCtx.fillStyle = '#929292';
  cmbCtx.fillRect(0, 0, 512, 512);

  // Vertikal kannelyura (oyma ariqchalar)
  const fluteCount = 16;
  const fw = 512 / fluteCount;
  for (let i = 0; i < fluteCount; i++) {
    const x0 = i * fw;
    const fg = cmCtx.createLinearGradient(x0, 0, x0 + fw, 0);
    fg.addColorStop(0, '#c2ad8a');
    fg.addColorStop(0.28, '#efe4cf');
    fg.addColorStop(0.5, '#f6eedc');
    fg.addColorStop(0.72, '#e6d6bc');
    fg.addColorStop(1, '#ba9f78');
    cmCtx.fillStyle = fg;
    cmCtx.fillRect(x0, 0, fw, 512);

    const bg = cmbCtx.createLinearGradient(x0, 0, x0 + fw, 0);
    bg.addColorStop(0, '#303030');
    bg.addColorStop(0.5, '#e8e8e8');
    bg.addColorStop(1, '#303030');
    cmbCtx.fillStyle = bg;
    cmbCtx.fillRect(x0, 0, fw, 512);
  }

  // Gorizontal o'yma islimiy halqalar va 8 qirrali marmar rozetkalar
  for (const ry of [64, 256, 448]) {
    cmCtx.fillStyle = 'rgba(176, 146, 98, 0.38)';
    cmCtx.fillRect(0, ry - 26, 512, 52);
    cmCtx.fillStyle = '#efe5d0';
    cmCtx.fillRect(0, ry - 18, 512, 36);
    cmCtx.fillStyle = 'rgba(164, 132, 82, 0.55)';
    cmCtx.fillRect(0, ry - 28, 512, 4);
    cmCtx.fillRect(0, ry + 24, 512, 4);

    cmbCtx.fillStyle = '#404040';
    cmbCtx.fillRect(0, ry - 28, 512, 5);
    cmbCtx.fillRect(0, ry + 23, 512, 5);
    cmbCtx.fillStyle = '#b4b4b4';
    cmbCtx.fillRect(0, ry - 20, 512, 40);

    for (let rx = 32; rx < 512; rx += 64) {
      drawEightPointStar(cmCtx, rx, ry, 15, 7, '#d8b775', '#8c6f43', 1.4);
      drawEightPointStar(cmbCtx, rx, ry, 15, 7, '#f8f8f8', '#2c2c2c', 2.0);
      // Kichik o'yma islimiy bargchalar
      cmCtx.strokeStyle = 'rgba(138, 108, 66, 0.62)';
      cmCtx.lineWidth = 1.6;
      cmCtx.beginPath();
      cmCtx.arc(rx + 32, ry, 11, 0, Math.PI * 2);
      cmCtx.stroke();
      cmbCtx.strokeStyle = '#383838';
      cmbCtx.lineWidth = 2.0;
      cmbCtx.beginPath();
      cmbCtx.arc(rx + 32, ry, 11, 0, Math.PI * 2);
      cmbCtx.stroke();
    }
  }
  const carvedMarbleMap = configureTexture(cmC, { repeatX: 1, repeatY: 2, maxAniso });
  const carvedMarbleBump = configureTexture(cmBumpC, { repeatX: 1, repeatY: 2, isColor: false, maxAniso });

  return {
    marbleMap,
    marbleBump,
    carvedMarbleMap,
    carvedMarbleBump,
    turquoiseDomeMap,
    turquoiseDomeBump,
    girihMosaicMap,
    courtyardFloorMap,
    courtyardFloorBump,
    boardLightMap,
    boardDarkMap,
    citadelTileMap,
    contactShadowTex,
    panjaraWindowMap,
    islimiyFriezeMap
  };
}

// =========================================================================
// 2. Samarqand Shom Osmoni va PMREM Refleksiya Muhiti
// =========================================================================
export function createSamarkandPMREMEnvironment(glRenderer) {
  const pmremGen = new THREE.PMREMGenerator(glRenderer);
  pmremGen.compileEquirectangularShader();
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x1f364d);
  const boxGeo = new THREE.BoxGeometry(1, 1, 1);
  const addPanel = (colorHex, intensity, pos, scl) => {
    const mat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(colorHex).multiplyScalar(intensity)
    });
    const m = new THREE.Mesh(boxGeo, mat);
    m.position.fromArray(pos);
    m.scale.fromArray(scl);
    envScene.add(m);
  };
  // Iliq Samarqand quyosh botishi & firuza osmon refleksiya panellari
  addPanel(0xffd9a3, 2.8, [7.5, 8.0, 9.0], [10.0, 4.0, 2.0]);
  addPanel(0x3a9db0, 2.2, [0, 10.5, 0], [14.0, 1.5, 14.0]);
  addPanel(0x285684, 1.8, [0, 6.5, -13.0], [12.0, 4.5, 1.5]);
  addPanel(0xffb566, 2.4, [-4.5, 1.8, 0], [2.4, 2.0, 3.6]);
  addPanel(0xffb566, 2.4, [4.5, 1.8, 0], [2.4, 2.0, 3.6]);
  addPanel(0x9e8564, 1.2, [0, -4.0, 0], [18.0, 1.0, 22.0]);

  const envTex = pmremGen.fromScene(envScene, 0.04).texture;
  boxGeo.dispose();
  pmremGen.dispose();
  return envTex;
}

function createTwilightSkyDome() {
  const geo = new THREE.SphereGeometry(78, 36, 26);
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uZenith: { value: new THREE.Color(0x071022) },
      uMid: { value: new THREE.Color(0x132e52) },
      uHorizon: { value: new THREE.Color(0x2d4360) },
      uGlow: { value: new THREE.Color(0x6e5f68) },
      uMountain: { value: new THREE.Color(0x0e1928) }
    },
    vertexShader: `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 uZenith;
      uniform vec3 uMid;
      uniform vec3 uHorizon;
      uniform vec3 uGlow;
      uniform vec3 uMountain;
      varying vec3 vDir;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
      }

      void main() {
        float h = clamp(vDir.y, -0.2, 1.0);
        vec3 col = mix(uHorizon, uMid, smoothstep(0.0, 0.28, h));
        col = mix(col, uZenith, smoothstep(0.28, 0.80, h));
        // Juda yumshoq shom shafaq chizig'i (olovrang bo'shliq emas!)
        float duskBand = exp(-pow((h - 0.08) / 0.11, 2.0));
        col = mix(col, uGlow, duskBand * 0.28);

        // Uzoq Zarafshon tog'lari silueti (gorizontda bo'shliq qolmasligi uchun)
        float ang = atan(vDir.z, vDir.x);
        float mtnH = 0.055 + 0.030 * sin(ang * 5.0 + 0.4) + 0.018 * sin(ang * 11.0 - 1.2) + 0.010 * cos(ang * 19.0);
        if (h < mtnH) {
          float blend = smoothstep(mtnH - 0.01, mtnH, h);
          col = mix(uMountain, col, blend);
        }

        // Mayin yulduzlar
        if (h > 0.20) {
          vec2 uv = floor(vDir.xz / max(0.2, vDir.y) * 155.0);
          float s = hash(uv);
          if (s > 0.9962) {
            col += vec3(0.95, 0.93, 0.86) * smoothstep(0.20, 0.50, h) * 0.88;
          }
        }
        gl_FragColor = vec4(col, 1.0);
      }
    `
  });
  return new THREE.Mesh(geo, mat);
}

// =========================================================================
// 2b. Gumbazlar Ostidagi Mustahkam Samarqand Binolari (nol muallaq gumbaz!)
// =========================================================================
function createMausoleumHall(marbleMat, girihMat, lapisMat, turquoiseMat, goldMat, windowMat, walnutMat) {
  const g = new THREE.Group();
  // Zinali marmar poydevor (y = 0..0.55)
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.55, 10.8), marbleMat);
  plinth.position.y = 0.275;
  plinth.receiveShadow = true;
  g.add(plinth);

  // Asosiy maqbara devorlari (y = 0.55..4.25)
  const body = new THREE.Mesh(new THREE.BoxGeometry(9.6, 3.7, 9.6), marbleMat);
  body.position.y = 2.4;
  body.receiveShadow = true;
  g.add(body);

  // 4 burchakda koshinli yarim-ustunlar (guldasta)
  const cornerGeo = new THREE.CylinderGeometry(0.46, 0.52, 4.0, 12);
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const cMesh = new THREE.Mesh(cornerGeo, lapisMat);
      cMesh.position.set(sx * 4.8, 2.55, sz * 4.8);
      g.add(cMesh);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.46, 0.28, 12), goldMat);
      cap.position.set(sx * 4.8, 4.56, sz * 4.8);
      g.add(cap);
    }
  }

  // Har 4 tomonda chuqur girih ravoq va iliq nurli panjara oyna
  for (let i = 0; i < 4; i++) {
    const face = new THREE.Group();
    face.rotation.y = (i * Math.PI) / 2;

    const frame = new THREE.Mesh(new THREE.BoxGeometry(5.2, 3.2, 0.36), girihMat);
    frame.position.set(0, 2.25, 4.72);
    face.add(frame);

    const door = new THREE.Mesh(new THREE.BoxGeometry(2.3, 2.35, 0.42), walnutMat);
    door.position.set(0, 1.72, 4.72);
    face.add(door);

    const upperWin = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.72, 0.44), windowMat);
    upperWin.position.set(0, 3.22, 4.72);
    face.add(upperWin);

    for (const sx of [-1, 1]) {
      const sideWin = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.5, 0.34), windowMat);
      sideWin.position.set(sx * 3.45, 2.55, 4.72);
      face.add(sideWin);
    }

    g.add(face);
  }

  // Yuqori koshin friz va korniz (y = 4.25..4.75 — heroDome shu yerdan boshlanadi!)
  const frieze = new THREE.Mesh(new THREE.BoxGeometry(10.2, 0.44, 10.2), girihMat);
  frieze.position.y = 4.47;
  g.add(frieze);
  const turqTrim = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.18, 10.5), turquoiseMat);
  turqTrim.position.y = 4.76;
  g.add(turqTrim);
  const cornice = new THREE.Mesh(new THREE.BoxGeometry(10.7, 0.16, 10.7), goldMat);
  cornice.position.y = 4.92;
  g.add(cornice);

  // Gumbaz poydevori uchun sakkiz qirrali o'tish tamburi
  const octBase = new THREE.Mesh(new THREE.CylinderGeometry(4.1, 4.45, 0.65, 8), marbleMat);
  octBase.position.y = 5.24;
  g.add(octBase);

  return g;
}

function createMadrasaCornerPavilion(marbleMat, girihMat, turquoiseMat, goldMat, windowMat, walnutMat) {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.42, 6.6), marbleMat);
  base.position.y = 0.21;
  g.add(base);

  const body = new THREE.Mesh(new THREE.BoxGeometry(6.1, 3.85, 6.1), marbleMat);
  body.position.y = 2.34;
  g.add(body);

  for (let i = 0; i < 4; i++) {
    const face = new THREE.Group();
    face.rotation.y = (i * Math.PI) / 2;
    const panel = new THREE.Mesh(new THREE.BoxGeometry(4.1, 3.2, 0.28), girihMat);
    panel.position.set(0, 2.25, 3.0);
    face.add(panel);
    const door = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.85, 0.34), walnutMat);
    door.position.set(0, 1.35, 3.0);
    face.add(door);
    const win = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.85, 0.36), windowMat);
    win.position.set(0, 3.05, 3.0);
    face.add(win);
    g.add(face);
  }

  const frieze = new THREE.Mesh(new THREE.BoxGeometry(6.55, 0.38, 6.55), girihMat);
  frieze.position.y = 4.42;
  g.add(frieze);
  const cornice = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.16, 6.8), goldMat);
  cornice.position.y = 4.68;
  g.add(cornice);
  const octBase = new THREE.Mesh(new THREE.CylinderGeometry(2.65, 2.95, 0.45, 8), turquoiseMat);
  octBase.position.y = 4.95;
  g.add(octBase);

  return g;
}

// 2 qavatli Registon Madrasa hovli galereyasi (Hujralar)
function createMadrasaArcadeWall(sideSign, { marbleMat, carvedMarbleMat, girihMat, friezeMat, lapisMat, turquoiseMat, goldMat, windowMat, walnutMat }) {
  const wallGroup = new THREE.Group();
  const xPos = sideSign * 7.8;
  const faceDir = -sideSign; // hovli ichiga qaraydi

  // Orqa asosiy devor (y = 0..6.0, bo'shliqni butunlay yopadi!)
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(0.95, 6.0, 38.0), marbleMat);
  backWall.position.set(xPos + sideSign * 0.65, 3.0, 0);
  backWall.receiveShadow = true;
  wallGroup.add(backWall);

  // Qavat ajratuvchi islimiy belbog' va yuqori koshin friz (cho'zilishlarsiz!)
  const midBand = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.34, 38.2), friezeMat);
  midBand.position.set(xPos, 3.05, 0);
  wallGroup.add(midBand);
  const midGold = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.08, 38.2), goldMat);
  midGold.position.set(xPos, 3.24, 0);
  wallGroup.add(midGold);

  const topFrieze = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.56, 38.2), friezeMat);
  topFrieze.position.set(xPos, 5.72, 0);
  wallGroup.add(topFrieze);
  const topTurq = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.16, 38.2), turquoiseMat);
  topTurq.position.set(xPos, 6.06, 0);
  wallGroup.add(topTurq);
  const topGold = new THREE.Mesh(new THREE.BoxGeometry(1.54, 0.10, 38.2), goldMat);
  topGold.position.set(xPos, 6.18, 0);
  wallGroup.add(topGold);

  // 9 ta ravoqli hujra (z = -16..+16)
  const bayZs = [-15.2, -11.4, -7.6, -3.8, 0.0, 3.8, 7.6, 11.4, 15.2];
  for (const bz of bayZs) {
    // 1-qavat hujra panno
    const niche1 = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.55, 2.75), lapisMat);
    niche1.position.set(xPos + faceDir * -0.10, 1.38, bz);
    wallGroup.add(niche1);
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.75, 1.25), walnutMat);
    door.position.set(xPos + faceDir * -0.06, 0.92, bz);
    wallGroup.add(door);
    const doorArch = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.08, 1.38), goldMat);
    doorArch.position.set(xPos + faceDir * -0.04, 1.82, bz);
    wallGroup.add(doorArch);
    const win1 = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.56, 1.25), windowMat);
    win1.position.set(xPos + faceDir * -0.04, 2.18, bz);
    wallGroup.add(win1);

    // 2-qavat hujra panno + oltin ravoq ramkasi
    const niche2 = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.05, 2.65), girihMat);
    niche2.position.set(xPos + faceDir * -0.10, 4.35, bz);
    wallGroup.add(niche2);
    const win2 = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.25, 1.45), windowMat);
    win2.position.set(xPos + faceDir * -0.04, 4.25, bz);
    wallGroup.add(win2);
    const wFrame = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.09, 1.62), goldMat);
    wFrame.position.set(xPos + faceDir * -0.02, 4.92, bz);
    wallGroup.add(wFrame);
    const wSill = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.08, 1.62), turquoiseMat);
    wSill.position.set(xPos + faceDir * -0.01, 3.59, bz);
    wallGroup.add(wSill);
  }

  // Baylar orasidagi o'yma marmar pilastr ustunlar
  for (let i = 0; i <= bayZs.length; i++) {
    const pz = -17.1 + i * 3.8;
    const pil = new THREE.Mesh(new THREE.BoxGeometry(0.65, 5.55, 0.65), carvedMarbleMat || marbleMat);
    pil.position.set(xPos + faceDir * 0.12, 2.78, pz);
    wallGroup.add(pil);
    const pilBase = new THREE.Mesh(new THREE.BoxGeometry(0.80, 0.34, 0.80), goldMat);
    pilBase.position.set(xPos + faceDir * 0.12, 0.17, pz);
    wallGroup.add(pilBase);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.24, 0.82), turquoiseMat);
    cap.position.set(xPos + faceDir * 0.12, 5.42, pz);
    wallGroup.add(cap);
  }

  return wallGroup;
}

// Samarqand sarv daraxti (peshtoq ortidagi bog' uchun)
function createCypressTree(carvedMarbleMat, goldMat) {
  const g = new THREE.Group();
  const potBase = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.54, 0.14, 8), carvedMarbleMat);
  potBase.position.y = 0.07;
  g.add(potBase);
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.60, 0.44, 0.64, 8), carvedMarbleMat);
  pot.position.y = 0.42;
  g.add(pot);
  const potBand = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.025, 8, 8), goldMat);
  potBand.rotation.x = Math.PI / 2;
  potBand.position.y = 0.42;
  g.add(potBand);
  const potRim = new THREE.Mesh(new THREE.TorusGeometry(0.60, 0.05, 8, 8), goldMat);
  potRim.rotation.x = Math.PI / 2;
  potRim.position.y = 0.74;
  g.add(potRim);
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x1e4033, roughness: 0.85, metalness: 0.02 });
  const leafTopMat = new THREE.MeshStandardMaterial({ color: 0x26523e, roughness: 0.82, metalness: 0.02 });
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.15, 0.9, 8), new THREE.MeshStandardMaterial({ color: 0x3b2a1e, roughness: 0.9 }));
  trunk.position.y = 1.0;
  g.add(trunk);
  const lower = new THREE.Mesh(new THREE.ConeGeometry(0.86, 3.2, 10), leafMat);
  lower.position.y = 2.65;
  g.add(lower);
  const mid = new THREE.Mesh(new THREE.ConeGeometry(0.68, 2.8, 10), leafTopMat);
  mid.position.y = 3.95;
  g.add(mid);
  const top = new THREE.Mesh(new THREE.ConeGeometry(0.38, 1.9, 10), leafTopMat);
  top.position.y = 5.10;
  g.add(top);
  return g;
}

// =========================================================================
// 3. Go'ri Amir uslubidagi 3D Qovurg'ali Firuza Gumbaz
// =========================================================================
function createRibbedTurquoiseDome({
  radius = 3.2,
  drumRadius = 2.65,
  drumHeight = 2.2,
  ribs = 28,
  domeMat,
  drumMat,
  goldMat,
  marbleMat
}) {
  const g = new THREE.Group();

  // Marmar taglik halqasi
  const collar = new THREE.Mesh(
    new THREE.CylinderGeometry(drumRadius * 1.08, drumRadius * 1.12, 0.35, 32),
    marbleMat
  );
  collar.position.y = 0.175;
  g.add(collar);

  // Sirlangan lojuvard-girih poygumbaz (baraban)
  const drum = new THREE.Mesh(
    new THREE.CylinderGeometry(drumRadius, drumRadius * 1.01, drumHeight, 36, 1, false),
    drumMat
  );
  drum.position.y = 0.35 + drumHeight * 0.5;
  g.add(drum);

  // Baraban tepasidagi oltin-firuza muqarnas korniz
  const cornice = new THREE.Mesh(
    new THREE.TorusGeometry(drumRadius * 1.02, 0.12, 10, 36),
    goldMat
  );
  cornice.rotation.x = Math.PI / 2;
  cornice.position.y = 0.35 + drumHeight;
  g.add(cornice);

  // Piyozsimon 3D qovurg'ali firuza gumbaz (Lathe + radial bo'rtma modulyatsiya, IEEE-754 xavfsiz!)
  const profile = [];
  const steps = 22;
  const domeH = radius * 1.42;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const bulge = Math.sin(t * Math.PI * 0.88) * 1.12;
    const rem = Math.max(0, 1 - Math.max(0, (t - 0.18) / 0.82));
    const rad =
      t < 0.18
        ? drumRadius * 0.94 + (radius * bulge - drumRadius * 0.94) * (t / 0.18)
        : Math.max(0.03, radius * bulge * Math.pow(rem, 0.72));
    const y = t * domeH;
    profile.push(new THREE.Vector2(rad, y));
  }
  const domeGeo = new THREE.LatheGeometry(profile, ribs * 2);
  const posAttr = domeGeo.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    const x = posAttr.getX(i);
    const y = posAttr.getY(i);
    const z = posAttr.getZ(i);
    const rXZ = Math.hypot(x, z);
    if (rXZ > 0.12) {
      const ang = Math.atan2(z, x);
      const tH = Math.min(1, y / domeH);
      const ribFade = Math.sin(Math.min(1, tH * 1.05) * Math.PI);
      const ribFactor = 1.0 + 0.048 * Math.cos(ang * ribs) * ribFade;
      posAttr.setX(i, x * ribFactor);
      posAttr.setZ(i, z * ribFactor);
    }
  }
  domeGeo.computeVertexNormals();
  const domeMesh = new THREE.Mesh(domeGeo, domeMat);
  domeMesh.position.y = 0.35 + drumHeight - 0.1;
  g.add(domeMesh);

  // Tepasidagi oltin qubba (3 shar + nayza uchi + yarim oy)
  const finialBaseY = 0.35 + drumHeight - 0.1 + domeH - 0.05;
  const spire = new THREE.Mesh(
    new THREE.CylinderGeometry(0.035, 0.09, 1.45, 12),
    goldMat
  );
  spire.position.y = finialBaseY + 0.7;
  g.add(spire);
  for (const [sy, sr] of [[0.24, 0.24], [0.58, 0.17], [0.88, 0.12]]) {
    const orb = new THREE.Mesh(new THREE.SphereGeometry(sr, 14, 12), goldMat);
    orb.position.y = finialBaseY + sy;
    g.add(orb);
  }
  const crescent = new THREE.Mesh(
    new THREE.TorusGeometry(0.22, 0.045, 8, 20, Math.PI * 1.35),
    goldMat
  );
  crescent.position.y = finialBaseY + 1.45;
  crescent.rotation.z = Math.PI * 0.85;
  g.add(crescent);

  return g;
}

// =========================================================================
// 4. O'yma Marmar Ustun (Ko'za taglik + 24 kannelyurali tana + 12 qovurg'ali Muqarnas kapitel)
// =========================================================================
function createCarvedMarbleColumn(marbleMat, turquoiseMat, goldMat, lapisMat, carvedMarbleMat, height = 6.2) {
  const g = new THREE.Group();
  const cm = carvedMarbleMat || marbleMat;

  // Sakkiz qirrali o'yma marmar taglik (kursi) + oltin hoshiya
  const basePlinth = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.76, 0.38, 8), cm);
  basePlinth.position.y = 0.19;
  basePlinth.receiveShadow = true;
  basePlinth.castShadow = false;
  g.add(basePlinth);
  const plinthTrim = new THREE.Mesh(new THREE.TorusGeometry(0.67, 0.026, 8, 8), goldMat);
  plinthTrim.rotation.x = Math.PI / 2;
  plinthTrim.position.y = 0.38;
  g.add(plinthTrim);

  // Ko'za shaklidagi (vase/baluster) Samarqand ustun asosi
  const baseProfile = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.60, 0.0),
    new THREE.Vector2(0.58, 0.11),
    new THREE.Vector2(0.46, 0.20),
    new THREE.Vector2(0.55, 0.34),
    new THREE.Vector2(0.51, 0.48),
    new THREE.Vector2(0.40, 0.58),
    new THREE.Vector2(0.43, 0.64)
  ];
  const baseMold = new THREE.Mesh(new THREE.LatheGeometry(baseProfile, 24), cm);
  baseMold.position.y = 0.38;
  baseMold.receiveShadow = true;
  g.add(baseMold);

  // Firuza-oltin koshin halqa (pastda)
  const lowerRing = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.22, 24), turquoiseMat);
  lowerRing.position.y = 1.08;
  g.add(lowerRing);
  const goldCollar0 = new THREE.Mesh(new THREE.TorusGeometry(0.43, 0.026, 8, 24), goldMat);
  goldCollar0.rotation.x = Math.PI / 2;
  goldCollar0.position.y = 0.97;
  g.add(goldCollar0);
  const goldCollar1 = new THREE.Mesh(new THREE.TorusGeometry(0.43, 0.032, 8, 24), goldMat);
  goldCollar1.rotation.x = Math.PI / 2;
  goldCollar1.position.y = 1.19;
  g.add(goldCollar1);

  // Chuqur kannelyurali 24 qirrali o'yma marmar tana
  const shaftH = height - 2.38;
  const shaftGeo = new THREE.CylinderGeometry(0.33, 0.385, shaftH, 48, 1);
  const sPos = shaftGeo.attributes.position;
  for (let i = 0; i < sPos.count; i++) {
    const x = sPos.getX(i);
    const z = sPos.getZ(i);
    const r = Math.hypot(x, z);
    if (r > 0.1) {
      const ang = Math.atan2(z, x);
      const flute = 1.0 + 0.038 * Math.cos(ang * 24);
      sPos.setX(i, x * flute);
      sPos.setZ(i, z * flute);
    }
  }
  shaftGeo.computeVertexNormals();
  const shaft = new THREE.Mesh(shaftGeo, cm);
  shaft.position.y = 1.19 + shaftH * 0.5;
  shaft.receiveShadow = true;
  g.add(shaft);

  // O'rtasida nozik lojuvard-oltin bezak belbog'i va o'yma bo'yin halqalari
  const midBand = new THREE.Mesh(new THREE.CylinderGeometry(0.385, 0.385, 0.28, 24), lapisMat);
  midBand.position.y = 1.19 + shaftH * 0.52;
  g.add(midBand);
  for (const dy of [-0.15, 0.15]) {
    const rMesh = new THREE.Mesh(new THREE.TorusGeometry(0.39, 0.026, 8, 24), goldMat);
    rMesh.rotation.x = Math.PI / 2;
    rMesh.position.y = 1.19 + shaftH * 0.52 + dy;
    g.add(rMesh);
  }
  const topCarvedRing = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.022, 8, 24), cm);
  topCarvedRing.rotation.x = Math.PI / 2;
  topCarvedRing.position.y = 1.19 + shaftH - 0.12;
  g.add(topCarvedRing);

  // Bosqichli 12 qovurg'ali stalaktit Muqarnas kapitel
  const capY = 1.19 + shaftH;
  const neckGold = new THREE.Mesh(new THREE.TorusGeometry(0.355, 0.034, 8, 24), goldMat);
  neckGold.rotation.x = Math.PI / 2;
  neckGold.position.y = capY;
  g.add(neckGold);

  const tier1 = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.35, 0.28, 12), lapisMat);
  tier1.position.y = capY + 0.14;
  g.add(tier1);
  const tier2 = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.43, 0.34, 12), cm);
  tier2.position.y = capY + 0.43;
  tier2.rotation.y = Math.PI / 12;
  g.add(tier2);

  // 12 ta stalaktit (muqarnas) qovurg'a nishalari
  const stalGeo = new THREE.ConeGeometry(0.085, 0.28, 4);
  stalGeo.rotateX(Math.PI);
  for (let i = 0; i < 12; i++) {
    const ang = (i / 12) * Math.PI * 2;
    const st = new THREE.Mesh(stalGeo, i % 2 === 0 ? cm : goldMat);
    st.position.set(Math.cos(ang) * 0.48, capY + 0.34, Math.sin(ang) * 0.48);
    st.rotation.y = -ang;
    g.add(st);
  }

  const tier3 = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.54, 0.24, 12), turquoiseMat);
  tier3.position.y = capY + 0.70;
  g.add(tier3);
  const abacus = new THREE.Mesh(new THREE.BoxGeometry(1.20, 0.24, 1.20), cm);
  abacus.position.y = capY + 0.94;
  g.add(abacus);
  const abacusGold = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.06, 1.24), goldMat);
  abacusGold.position.y = capY + 1.07;
  g.add(abacusGold);

  return g;
}

// =========================================================================
// 5. O'tkir Uchli Timuriy Peshtoq Darvoza
// =========================================================================
function createPeshtoqGate(girihMat, marbleMat, turquoiseMat, goldMat) {
  const g = new THREE.Group();
  const outerW = 11.2;
  const outerH = 9.4;
  const archW = 6.2;
  const archBaseY = 0.0;
  const archSpringY = 3.9;
  const archApexY = 7.4;
  const depth = 1.15;

  const shape = new THREE.Shape();
  shape.moveTo(-outerW / 2, 0);
  shape.lineTo(outerW / 2, 0);
  shape.lineTo(outerW / 2, outerH);
  shape.lineTo(-outerW / 2, outerH);
  shape.closePath();

  // Ichki o'tkir uchli Timuriy ravoq teshigi
  const hole = new THREE.Path();
  hole.moveTo(-archW / 2, archBaseY);
  hole.lineTo(archW / 2, archBaseY);
  hole.lineTo(archW / 2, archSpringY);
  hole.quadraticCurveTo(archW / 2, archApexY - 0.8, 0, archApexY);
  hole.quadraticCurveTo(-archW / 2, archApexY - 0.8, -archW / 2, archSpringY);
  hole.closePath();
  shape.holes.push(hole);

  const extrudeGeo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelSize: 0.08,
    bevelThickness: 0.08,
    bevelSegments: 2
  });
  extrudeGeo.translate(0, 0, -depth / 2);
  // UV masshtablash girih koshini chiroyli takrorlanishi uchun
  const uv = extrudeGeo.attributes.uv;
  for (let i = 0; i < uv.count; i++) {
    uv.setXY(i, uv.getX(i) * 0.24, uv.getY(i) * 0.24);
  }
  const facade = new THREE.Mesh(extrudeGeo, girihMat);
  facade.receiveShadow = true;
  g.add(facade);

  // Yon marmar qirralar va tepa oltin-firuza korniz
  const topCornice = new THREE.Mesh(new THREE.BoxGeometry(outerW + 0.65, 0.34, depth + 0.5), goldMat);
  topCornice.position.y = outerH + 0.14;
  g.add(topCornice);
  const topTurq = new THREE.Mesh(new THREE.BoxGeometry(outerW + 0.3, 0.38, depth + 0.28), turquoiseMat);
  topTurq.position.y = outerH - 0.2;
  g.add(topTurq);

  for (const sx of [-1, 1]) {
    const pilaster = new THREE.Mesh(new THREE.BoxGeometry(0.58, outerH + 0.1, depth + 0.38), marbleMat);
    pilaster.position.set(sx * (outerW / 2 + 0.15), outerH / 2, 0);
    g.add(pilaster);
    const pilCap = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.34, depth + 0.52), goldMat);
    pilCap.position.set(sx * (outerW / 2 + 0.15), outerH - 0.12, 0);
    g.add(pilCap);
  }

  return g;
}

function createTiledMinaret(girihMat, turquoiseMat, goldMat, marbleMat) {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 1.04, 1.2, 16), marbleMat);
  base.position.y = 0.6;
  g.add(base);

  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.76, 7.6, 20), girihMat);
  shaft.position.y = 5.0;
  g.add(shaft);

  for (const by of [2.9, 5.7, 8.6]) {
    const r = by < 4 ? 0.72 : by < 7 ? 0.67 : 0.62;
    const band = new THREE.Mesh(new THREE.CylinderGeometry(r + 0.04, r + 0.04, 0.34, 20), turquoiseMat);
    band.position.y = by;
    g.add(band);
    const goldR = new THREE.Mesh(new THREE.TorusGeometry(r + 0.05, 0.038, 8, 24), goldMat);
    goldR.rotation.x = Math.PI / 2;
    goldR.position.y = by + 0.19;
    g.add(goldR);
  }

  const lantern = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.64, 1.05, 12), turquoiseMat);
  lantern.position.y = 9.35;
  g.add(lantern);

  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.76, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.6), turquoiseMat);
  cap.scale.set(1, 1.25, 1);
  cap.position.y = 9.85;
  g.add(cap);

  const finial = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.055, 0.95, 8), goldMat);
  finial.position.y = 11.05;
  g.add(finial);
  return g;
}

// =========================================================================
// 6. Butun Samarqand Saroyini Qurish
// =========================================================================
export function buildSamarkandPalace(scene, {
  columnRows,
  brazierCoords,
  textures,
  flameShaders,
  glowTex
}) {
  const palaceGroup = new THREE.Group();
  palaceGroup.name = 'SamarkandPalace';

  const marbleMat = new THREE.MeshStandardMaterial({
    color: 0xe6dac3,
    map: textures.marbleMap,
    bumpMap: textures.marbleBump,
    bumpScale: 0.015,
    roughness: 0.42,
    metalness: 0.04
  });
  const carvedMarbleMat = new THREE.MeshStandardMaterial({
    color: 0xebe0ca,
    map: textures.carvedMarbleMap,
    bumpMap: textures.carvedMarbleBump,
    bumpScale: 0.048,
    roughness: 0.36,
    metalness: 0.05
  });
  const turquoiseMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.turquoiseDomeMap,
    bumpMap: textures.turquoiseDomeBump,
    bumpScale: 0.025,
    roughness: 0.22,
    metalness: 0.22
  });
  const girihMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.girihMosaicMap,
    roughness: 0.32,
    metalness: 0.16
  });
  const makeGirihMat = (rx, ry) => {
    const t = textures.girihMosaicMap.clone();
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(rx, ry);
    t.needsUpdate = true;
    return new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: t,
      roughness: 0.32,
      metalness: 0.16
    });
  };
  const heroDrumGirihMat = makeGirihMat(8, 1);
  const sideDrumGirihMat = makeGirihMat(6, 1);
  const minaretGirihMat = makeGirihMat(2, 4);
  const beamGirihMat = makeGirihMat(18, 0.5);
  const floorMedalyonGirihMat = makeGirihMat(3, 3);
  const lapisMat = new THREE.MeshStandardMaterial({
    color: 0x153562,
    roughness: 0.30,
    metalness: 0.20
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xcfa54a,
    roughness: 0.24,
    metalness: 0.88
  });
  const walnutMat = new THREE.MeshStandardMaterial({
    color: 0x2b2017,
    roughness: 0.40,
    metalness: 0.14
  });
  const copperMat = new THREE.MeshStandardMaterial({
    color: 0xb87333,
    roughness: 0.30,
    metalness: 0.84
  });
  const floorMat = new THREE.MeshStandardMaterial({
    color: 0xd8c8ae,
    map: textures.courtyardFloorMap,
    bumpMap: textures.courtyardFloorBump,
    bumpScale: 0.03,
    roughness: 0.56,
    metalness: 0.05
  });

  // 1) Shom Samarqand osmon gumbazi
  palaceGroup.add(createTwilightSkyDome());

  // 2) Keng marmar saroy poli va markaziy girih gilam medalyoni
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(116, 116), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = 0;
  floor.receiveShadow = true;
  palaceGroup.add(floor);

  const windowGlowMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.panjaraWindowMap,
    emissive: 0xd9923a,
    emissiveMap: textures.panjaraWindowMap,
    emissiveIntensity: 0.72,
    roughness: 0.36,
    metalness: 0.08
  });

  const islimiyFriezeMat = (() => {
    const t = textures.islimiyFriezeMap.clone();
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(22, 1);
    t.needsUpdate = true;
    return new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: t,
      roughness: 0.30,
      metalness: 0.16
    });
  })();

  const medalyon = new THREE.Mesh(
    new THREE.CircleGeometry(4.45, 48),
    floorMedalyonGirihMat
  );
  medalyon.rotation.x = -Math.PI / 2;
  medalyon.position.y = 0.004;
  medalyon.receiveShadow = true;
  palaceGroup.add(medalyon);

  const medRing = new THREE.Mesh(new THREE.TorusGeometry(4.48, 0.08, 10, 64), goldMat);
  medRing.rotation.x = Math.PI / 2;
  medRing.position.y = 0.01;
  palaceGroup.add(medRing);

  // 3) 12 ta O'yma Marmar Ustun (CATHEDRAL_SOLID_PILLARS bilan aniq bir koordinatada!)
  for (const row of columnRows) {
    for (const sx of [-1, 1]) {
      const col = createCarvedMarbleColumn(marbleMat, turquoiseMat, goldMat, lapisMat, carvedMarbleMat, 6.2);
      col.position.set(sx * row.xAbs, 0, row.z);
      palaceGroup.add(col);
    }
  }

  // Ustunlarni bog'lovchi marmar va koshinli to'sinlar (shiypon / ayvon karnizi)
  for (const sx of [-1, 1]) {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.72, 34.8), marbleMat);
    beam.position.set(sx * 4.45, 6.52, 0);
    palaceGroup.add(beam);

    const beamFrieze = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.42, 34.8), islimiyFriezeMat);
    beamFrieze.position.set(sx * 4.45, 7.05, 0);
    palaceGroup.add(beamFrieze);

    const beamGold = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.12, 34.8), goldMat);
    beamGold.position.set(sx * 4.45, 7.30, 0);
    palaceGroup.add(beamGold);
  }

  // To'liq 2 qavatli Registon Madrasa hovli galereyasi (Hujralar — bo'shliq umuman yo'q!)
  for (const sx of [-1, 1]) {
    palaceGroup.add(
      createMadrasaArcadeWall(sx, {
        marbleMat,
        carvedMarbleMat,
        girihMat: beamGirihMat,
        friezeMat: islimiyFriezeMat,
        lapisMat,
        turquoiseMat,
        goldMat,
        windowMat: windowGlowMat,
        walnutMat
      })
    );
  }

  // Hovli burchaklarida ko'rinib turuvchi 4 ta Samarqand sarv daraxti
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const heroCypress = createCypressTree(carvedMarbleMat, goldMat);
      heroCypress.position.set(sx * 5.7, 0, sz * 15.2);
      heroCypress.scale.setScalar(0.92);
      palaceGroup.add(heroCypress);
    }
  }

  // 4) Shimoliy va Janubiy Ulkan Peshtoq Darvozalari (z = +/-17.8) + yon sarv daraxtlari
  for (const sz of [-1, 1]) {
    const gate = createPeshtoqGate(girihMat, carvedMarbleMat, turquoiseMat, goldMat);
    gate.position.set(0, 0, sz * 17.8);
    palaceGroup.add(gate);

    // Peshtoq yonidagi bo'shliqni yopuvchi koshinli qanot devorlari
    for (const sx of [-1, 1]) {
      const wing = new THREE.Mesh(new THREE.BoxGeometry(5.6, 6.2, 0.9), marbleMat);
      wing.position.set(sx * 8.1, 3.1, sz * 17.8);
      palaceGroup.add(wing);
      const wingFrieze = new THREE.Mesh(new THREE.BoxGeometry(5.7, 0.56, 1.0), beamGirihMat);
      wingFrieze.position.set(sx * 8.1, 5.75, sz * 17.8);
      palaceGroup.add(wingFrieze);

      const cypress = createCypressTree(carvedMarbleMat, goldMat);
      cypress.position.set(sx * 4.5, 0, sz * 20.1);
      palaceGroup.add(cypress);
    }
  }

  // 5) Samarqand Qovurg'ali Firuza Gumbazlari — HAR BIRI O'Z BINOSI USTIDA (nol muallaq gumbaz!)
  for (const sz of [-1, 1]) {
    const hall = createMausoleumHall(marbleMat, girihMat, lapisMat, turquoiseMat, goldMat, windowGlowMat, walnutMat);
    hall.position.set(0, 0, sz * 23.8);
    palaceGroup.add(hall);

    const heroDome = createRibbedTurquoiseDome({
      radius: 4.35,
      drumRadius: 3.45,
      drumHeight: 2.8,
      ribs: 32,
      domeMat: turquoiseMat,
      drumMat: heroDrumGirihMat,
      goldMat,
      marbleMat
    });
    heroDome.position.set(0, 5.42, sz * 23.8);
    palaceGroup.add(heroDome);
  }

  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const pavilion = createMadrasaCornerPavilion(marbleMat, girihMat, turquoiseMat, goldMat, windowGlowMat, walnutMat);
      pavilion.position.set(sx * 8.8, 0, sz * 13.8);
      palaceGroup.add(pavilion);

      const sideDome = createRibbedTurquoiseDome({
        radius: 2.65,
        drumRadius: 2.1,
        drumHeight: 1.9,
        ribs: 24,
        domeMat: turquoiseMat,
        drumMat: sideDrumGirihMat,
        goldMat,
        marbleMat
      });
      sideDome.position.set(sx * 8.8, 5.05, sz * 13.8);
      palaceGroup.add(sideDome);
    }
  }

  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const minaret = createTiledMinaret(minaretGirihMat, turquoiseMat, goldMat, marbleMat);
      minaret.position.set(sx * 8.6, 0, sz * 18.2);
      palaceGroup.add(minaret);
    }
  }

  // 6) O'yma Samarqand Marmar Shaxmat Stoli (Kursi / Xontaxta, y = 0..0.742)
  const step1 = new THREE.Mesh(new THREE.BoxGeometry(4.56, 0.14, 3.86), carvedMarbleMat);
  step1.position.y = 0.07;
  step1.receiveShadow = true;
  palaceGroup.add(step1);

  const step2 = new THREE.Mesh(new THREE.BoxGeometry(4.24, 0.10, 3.54), lapisMat);
  step2.position.y = 0.19;
  step2.receiveShadow = true;
  palaceGroup.add(step2);

  const body = new THREE.Mesh(new THREE.BoxGeometry(3.96, 0.44, 3.26), carvedMarbleMat);
  body.position.y = 0.46;
  body.castShadow = true;
  body.receiveShadow = true;
  palaceGroup.add(body);

  // Yon islimiy koshin pannolari (cho'zilishlarsiz!)
  const makeIslimiyMat = (rx) => {
    const t = textures.islimiyFriezeMap.clone();
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(rx, 1);
    t.needsUpdate = true;
    return new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: t,
      roughness: 0.30,
      metalness: 0.18
    });
  };
  const sidePanelF = new THREE.Mesh(new THREE.BoxGeometry(3.40, 0.30, 3.30), makeIslimiyMat(5));
  sidePanelF.position.y = 0.46;
  palaceGroup.add(sidePanelF);
  const sidePanelS = new THREE.Mesh(new THREE.BoxGeometry(4.00, 0.30, 2.70), makeIslimiyMat(4));
  sidePanelS.position.y = 0.46;
  palaceGroup.add(sidePanelS);

  // Stol usti yong'oq-bronza plitasi (taxta osti y = 0.740)
  const tableTop = new THREE.Mesh(new THREE.BoxGeometry(4.32, 0.06, 3.62), walnutMat);
  tableTop.position.y = 0.71;
  tableTop.receiveShadow = true;
  tableTop.castShadow = true;
  palaceGroup.add(tableTop);

  const tableGoldTrim = new THREE.Mesh(new THREE.BoxGeometry(4.38, 0.025, 3.68), goldMat);
  tableGoldTrim.position.y = 0.682;
  palaceGroup.add(tableGoldTrim);

// =========================================================================
// 6b. Tabiiy Hajmli (Volumetric) GLSL Mangal Olovi, Cho'g'lar, Uchqunlar va Qandillar
// =========================================================================
function createLocalCharredEmberMat(fireUniforms) {
  const uniforms = { uTime: { value: 0 } };
  if (fireUniforms) fireUniforms.push(uniforms);
  return new THREE.ShaderMaterial({
    uniforms,
    vertexShader: `
      varying vec3 vLocalPos;
      varying vec3 vNormal;
      void main() {
        vLocalPos = position;
        vNormal = normalize(normal);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      varying vec3 vLocalPos;
      varying vec3 vNormal;
      float hash3(vec3 p) {
        p = fract(p * vec3(443.897, 441.423, 437.195));
        p += dot(p, p.yzx + 19.19);
        return fract((p.x + p.y) * p.z);
      }
      float noise3(vec3 p) {
        vec3 i = floor(p);
        vec3 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(mix(hash3(i), hash3(i + vec3(1,0,0)), f.x), mix(hash3(i + vec3(0,1,0)), hash3(i + vec3(1,1,0)), f.x), f.y),
          mix(mix(hash3(i + vec3(0,0,1)), hash3(i + vec3(1,0,1)), f.x), mix(hash3(i + vec3(0,1,1)), hash3(i + vec3(1,1,1)), f.x), f.y),
          f.z
        );
      }
      void main() {
        float n1 = noise3(vLocalPos * 16.0);
        float n2 = noise3(vLocalPos * 32.0 + vec3(0.0, uTime * 0.22, 0.0));
        float pulse = 0.85 + 0.15 * sin(uTime * 2.8 + vLocalPos.x * 7.0 + vLocalPos.z * 7.0);
        float cracks = smoothstep(0.54, 0.80, n1 * 0.62 + n2 * 0.38);
        float hotBase = 1.0 - smoothstep(-0.08, 0.08, vLocalPos.y);
        vec3 bark = vec3(0.045, 0.028, 0.020);
        vec3 ember = vec3(1.0, 0.38, 0.05) * 1.45 * pulse;
        vec3 goldHot = vec3(1.0, 0.78, 0.28) * 1.65 * pulse;
        float heat = clamp(cracks * 0.85 + hotBase * 0.55, 0.0, 1.0);
        vec3 col = mix(bark, ember, heat);
        col = mix(col, goldHot, smoothstep(0.68, 0.96, heat));
        gl_FragColor = vec4(col, 1.0);
      }
    `
  });
}

function createNaturalFlameShader(fireUniforms, { seed = 0, coreCol = 0xffe484, midCol = 0xff7014, tipCol = 0x991202, opacity = 0.7, strength = 1.35 } = {}) {
  const uniforms = {
    uTime: { value: 0 },
    uSeed: { value: seed },
    uCoreCol: { value: new THREE.Color(coreCol) },
    uMidCol: { value: new THREE.Color(midCol) },
    uTipCol: { value: new THREE.Color(tipCol) },
    uOpacity: { value: opacity },
    uStrength: { value: strength }
  };
  if (fireUniforms) fireUniforms.push(uniforms);
  return new THREE.ShaderMaterial({
    uniforms,
    vertexShader: `
      uniform float uTime;
      uniform float uSeed;
      varying float vH;
      varying vec3 vLocalPos;
      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;
      void main() {
        vec3 pos = position;
        float h = clamp(pos.y, 0.0, 1.0);
        vH = h;
        float sway = pow(h, 1.15);
        float wX = sin(h * 5.5 - uTime * 6.8 + uSeed) * 0.055
                 + cos(h * 9.0 - uTime * 10.2 + uSeed * 1.4) * 0.028;
        float wZ = cos(h * 5.1 - uTime * 6.2 + uSeed * 1.2) * 0.055
                 + sin(h * 8.4 - uTime * 9.6 + uSeed * 0.9) * 0.028;
        float twist = sin(uTime * 3.8 + h * 4.2 + uSeed) * 0.28 * sway;
        float cA = cos(twist);
        float sA = sin(twist);
        vec2 rxz = vec2(pos.x * cA - pos.z * sA, pos.x * sA + pos.z * cA);
        float breath = 1.0 + sin(uTime * 5.4 - h * 4.5 + uSeed) * 0.12 * sway;
        pos.x = rxz.x * breath + wX * sway;
        pos.z = rxz.y * breath + wZ * sway;
        float stretch = 1.0 + 0.18 * sin(uTime * 6.2 + uSeed) * smoothstep(0.05, 0.90, h);
        pos.y = h * stretch;
        vLocalPos = pos;
        vec4 wp = modelMatrix * vec4(pos, 1.0);
        vWorldPos = wp.xyz;
        vWorldNormal = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uSeed;
      uniform vec3 uCoreCol;
      uniform vec3 uMidCol;
      uniform vec3 uTipCol;
      uniform float uOpacity;
      uniform float uStrength;
      varying float vH;
      varying vec3 vLocalPos;
      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;
      float hash3(vec3 p) {
        p = fract(p * vec3(443.897, 441.423, 437.195));
        p += dot(p, p.yzx + 19.19);
        return fract((p.x + p.y) * p.z);
      }
      float noise3(vec3 p) {
        vec3 i = floor(p);
        vec3 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(mix(hash3(i), hash3(i + vec3(1,0,0)), f.x), mix(hash3(i + vec3(0,1,0)), hash3(i + vec3(1,1,0)), f.x), f.y),
          mix(mix(hash3(i + vec3(0,0,1)), hash3(i + vec3(1,0,1)), f.x), mix(hash3(i + vec3(0,1,1)), hash3(i + vec3(1,1,1)), f.x), f.y),
          f.z
        );
      }
      void main() {
        vec3 V = normalize(cameraPosition - vWorldPos);
        vec3 N = normalize(vWorldNormal);
        float facing = pow(clamp(abs(dot(N, V)), 0.0, 1.0), 1.65);
        float n1 = noise3(vec3(vLocalPos.x * 5.2, vLocalPos.y * 4.2 - uTime * 5.8, vLocalPos.z * 5.2 + uSeed));
        float n2 = noise3(vec3(vLocalPos.x * 10.5 + 2.1, vLocalPos.y * 8.4 - uTime * 9.6, vLocalPos.z * 10.5 - uSeed));
        float turb = n1 * 0.62 + n2 * 0.38;
        float eroded = clamp(vH + (turb - 0.48) * 0.46 * smoothstep(0.08, 0.95, vH), 0.0, 1.0);
        float edgeAlpha = (1.0 - smoothstep(0.56, 0.98, eroded)) * smoothstep(0.0, 0.08, vH) * facing;
        float alpha = clamp(edgeAlpha * uOpacity * (0.82 + 0.36 * turb), 0.0, 1.0);
        if (alpha < 0.005) discard;
        float heat = clamp(eroded + (1.0 - facing) * 0.25, 0.0, 1.0);
        vec3 col = mix(uCoreCol, uMidCol, smoothstep(0.0, 0.42, heat));
        col = mix(col, uTipCol, smoothstep(0.42, 0.88, heat));
        gl_FragColor = vec4(col * uStrength, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide
  });
}

function createSwirlingSparks(fireUniforms, count = 26, seedOffset = 0) {
  const rand = seededRand(7700 + Math.floor(seedOffset * 100));
  const positions = new Float32Array(count * 3);
  const seeds = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    positions[i * 3] = 0;
    positions[i * 3 + 1] = 0;
    positions[i * 3 + 2] = 0;
    seeds[i * 3] = rand() * Math.PI * 2;        // angle
    seeds[i * 3 + 1] = 0.28 + rand() * 0.32;    // speed
    seeds[i * 3 + 2] = 0.14 + rand() * 0.24;    // radius
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 3));
  const uniforms = { uTime: { value: 0 }, uOffset: { value: seedOffset } };
  if (fireUniforms) fireUniforms.push(uniforms);
  const mat = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: `
      uniform float uTime;
      uniform float uOffset;
      attribute vec3 aSeed;
      varying float vLife;
      void main() {
        float phase = aSeed.x * 0.15915 + uOffset * 0.37;
        float t = fract(uTime * aSeed.y + phase);
        vLife = t;
        float ang = aSeed.x + t * 4.5 + sin(uTime * 2.2 + aSeed.x) * 0.6;
        float rad = aSeed.z * (0.4 + 0.8 * t);
        vec3 p = vec3(cos(ang) * rad, 1.02 + t * 1.25, sin(ang) * rad);
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_PointSize = clamp((1.0 - t * 0.72) * (24.0 / max(1.0, -mv.z)), 1.5, 9.0);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      varying float vLife;
      void main() {
        float d = length(gl_PointCoord - vec2(0.5));
        if (d > 0.5) discard;
        float glow = pow(1.0 - d * 2.0, 2.1);
        float fade = smoothstep(0.0, 0.12, vLife) * (1.0 - smoothstep(0.55, 1.0, vLife));
        vec3 col = mix(vec3(1.0, 0.90, 0.58), vec3(1.0, 0.33, 0.04), vLife);
        gl_FragColor = vec4(col * 1.5, glow * fade);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });
  return new THREE.Points(geo, mat);
}

function createCourtyardDustMotes(fireUniforms, count = 55) {
  const rand = seededRand(9050);
  const positions = new Float32Array(count * 3);
  const seeds = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    positions[i * 3] = (rand() - 0.5) * 12.0;
    positions[i * 3 + 1] = 0.9 + rand() * 3.9;
    positions[i * 3 + 2] = (rand() - 0.5) * 20.0;
    seeds[i * 3] = rand() * Math.PI * 2;
    seeds[i * 3 + 1] = 0.2 + rand() * 0.4;
    seeds[i * 3 + 2] = 0.5 + rand() * 1.2;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 3));
  const uniforms = { uTime: { value: 0 } };
  if (fireUniforms) fireUniforms.push(uniforms);
  const mat = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: `
      uniform float uTime;
      attribute vec3 aSeed;
      varying float vTwinkle;
      void main() {
        vec3 p = position;
        p.x += sin(uTime * aSeed.y + aSeed.x) * 0.35;
        p.y += sin(uTime * aSeed.y * 0.7 + aSeed.x * 1.7) * 0.22;
        p.z += cos(uTime * aSeed.y * 0.8 + aSeed.x) * 0.35;
        vTwinkle = 0.55 + 0.45 * sin(uTime * aSeed.z + aSeed.x * 2.3);
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_PointSize = clamp(18.0 / max(2.0, -mv.z), 1.2, 4.5);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      varying float vTwinkle;
      void main() {
        float d = length(gl_PointCoord - vec2(0.5));
        if (d > 0.5) discard;
        float alpha = pow(1.0 - d * 2.0, 2.0) * 0.32 * vTwinkle;
        gl_FragColor = vec4(vec3(1.0, 0.85, 0.52), alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });
  return new THREE.Points(geo, mat);
}

function createHangingLantern(goldMat, lanternGlassMat) {
  const g = new THREE.Group();
  const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.56, 8), goldMat);
  chain.position.y = -0.28;
  g.add(chain);
  const topCap = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.16, 8), goldMat);
  topCap.position.y = -0.60;
  g.add(topCap);
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.12, 0.32, 8), lanternGlassMat);
  glass.position.y = -0.82;
  g.add(glass);
  const botCap = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.14, 8), goldMat);
  botCap.rotation.x = Math.PI;
  botCap.position.y = -1.04;
  g.add(botCap);
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.34, 0.02), goldMat);
    rib.position.set(Math.cos(a) * 0.155, -0.82, Math.sin(a) * 0.155);
    g.add(rib);
  }
  return g;
}

function createFlameLobeGeo() {
  const pts = [
    new THREE.Vector2(0.02, 0.0),
    new THREE.Vector2(0.14, 0.04),
    new THREE.Vector2(0.22, 0.14),
    new THREE.Vector2(0.24, 0.27),
    new THREE.Vector2(0.20, 0.46),
    new THREE.Vector2(0.14, 0.66),
    new THREE.Vector2(0.07, 0.84),
    new THREE.Vector2(0.025, 0.94),
    new THREE.Vector2(0.0, 1.0)
  ];
  return new THREE.LatheGeometry(pts, 24);
}

// 7) Juft Timuriy Mis Mangallar — Tabiiy hajmli olov + cho'g' + uchqunlar
  const bowlProfile = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.18, 0.0),
    new THREE.Vector2(0.24, 0.16),
    new THREE.Vector2(0.46, 0.36),
    new THREE.Vector2(0.52, 0.48),
    new THREE.Vector2(0.44, 0.50),
    new THREE.Vector2(0.36, 0.34),
    new THREE.Vector2(0.0, 0.28)
  ];
  const bowlGeo = new THREE.LatheGeometry(bowlProfile, 24);
  const flameLobeGeo = createFlameLobeGeo();
  const logGeo = new THREE.CylinderGeometry(0.046, 0.055, 0.44, 10);
  const fireUniforms = flameShaders.fireUniforms || null;
  const localEmberMat = createLocalCharredEmberMat(fireUniforms);

  const sprites = [];
  for (let i = 0; i < brazierCoords.length; i++) {
    const [bx, , bz] = brazierCoords[i].pos;
    const bg = new THREE.Group();
    bg.position.set(bx, 0, bz);

    const pedBase = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.52, 0.22, 8), carvedMarbleMat);
    pedBase.position.y = 0.11;
    pedBase.receiveShadow = true;
    bg.add(pedBase);

    const pedStem = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.30, 0.42, 12), lapisMat);
    pedStem.position.y = 0.43;
    bg.add(pedStem);

    const bowl = new THREE.Mesh(bowlGeo, copperMat);
    bowl.position.y = 0.62;
    bowl.castShadow = true;
    bg.add(bowl);

    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.50, 0.032, 8, 24), goldMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 1.11;
    bg.add(rim);

    // Cho'g' uyumi + 5 ta kesishgan ko'mirlangan o'tin bo'laklari
    const coalMound = new THREE.Mesh(new THREE.SphereGeometry(0.34, 16, 12), localEmberMat);
    coalMound.scale.set(1, 0.36, 1);
    coalMound.position.y = 0.97;
    bg.add(coalMound);

    for (let li = 0; li < 5; li++) {
      const ang = (li / 5) * Math.PI * 2 + i * 0.4;
      const log = new THREE.Mesh(logGeo, localEmberMat);
      log.position.set(Math.cos(ang) * 0.08, 1.03 + (li % 2) * 0.025, Math.sin(ang) * 0.08);
      log.rotation.z = Math.PI * 0.5 - 0.32;
      log.rotation.y = ang + 0.5;
      bg.add(log);
    }

    // 9 ta qatlamli tabiiy GLSL olov tili (tashqi / o'rta / ichki oq-sariq yadro)
    const fireBaseY = 0.99;
    const layers = [
      // 4 tashqi alvon-olovrang til
      { off: [0.06, 0.03], s: [0.96, 0.84, 0.96], tilt: [0.06, -0.05], core: 0xffb03a, mid: 0xff550a, tip: 0x8f1102, op: 0.62, str: 1.25 },
      { off: [-0.06, -0.02], s: [0.92, 0.78, 0.92], tilt: [-0.07, 0.04], core: 0xffb03a, mid: 0xff550a, tip: 0x8f1102, op: 0.60, str: 1.22 },
      { off: [0.02, -0.06], s: [0.88, 0.74, 0.88], tilt: [0.04, 0.08], core: 0xffb03a, mid: 0xff550a, tip: 0x8f1102, op: 0.58, str: 1.20 },
      { off: [-0.02, 0.06], s: [0.90, 0.80, 0.90], tilt: [-0.05, -0.07], core: 0xffb03a, mid: 0xff550a, tip: 0x8f1102, op: 0.58, str: 1.20 },
      // 3 o'rta oltin-qahrabo til
      { off: [0.03, -0.02], s: [0.72, 0.74, 0.72], tilt: [0.03, 0.03], core: 0xffe484, mid: 0xff8c1a, tip: 0xd92b05, op: 0.75, str: 1.40 },
      { off: [-0.03, 0.03], s: [0.68, 0.68, 0.68], tilt: [-0.04, -0.02], core: 0xffe484, mid: 0xff8c1a, tip: 0xd92b05, op: 0.74, str: 1.38 },
      { off: [0.0, 0.0], s: [0.70, 0.78, 0.70], tilt: [0.01, -0.02], core: 0xffe484, mid: 0xff8c1a, tip: 0xd92b05, op: 0.76, str: 1.42 },
      // 2 ichki oq-qizg'in yadro
      { off: [0.015, 0.0], s: [0.46, 0.48, 0.46], tilt: [0.0, 0.0], core: 0xfffdf0, mid: 0xffd86b, tip: 0xff8818, op: 0.88, str: 1.50 },
      { off: [-0.015, 0.015], s: [0.40, 0.42, 0.40], tilt: [0.02, -0.02], core: 0xfffdf0, mid: 0xffd86b, tip: 0xff8818, op: 0.84, str: 1.46 }
    ];
    layers.forEach((cfg, idx) => {
      const fMat = createNaturalFlameShader(fireUniforms, {
        seed: i * 11.7 + idx * 2.35,
        coreCol: cfg.core,
        midCol: cfg.mid,
        tipCol: cfg.tip,
        opacity: cfg.op,
        strength: cfg.str
      });
      const fm = new THREE.Mesh(flameLobeGeo, fMat);
      fm.position.set(cfg.off[0], fireBaseY, cfg.off[1]);
      fm.scale.set(cfg.s[0], cfg.s[1], cfg.s[2]);
      fm.rotation.set(cfg.tilt[0], idx * 0.7, cfg.tilt[1]);
      bg.add(fm);
    });

    // Uchib chiqayotgan uchqunlar (26 dona)
    bg.add(createSwirlingSparks(fireUniforms, 26, i * 1.9));

    // Yumshoq atmosfera nuri (olov tillarini yuvib yubormasligi uchun mo''tadil!)
    const coreSp = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTex,
        color: 0xffc066,
        transparent: true,
        opacity: 0.34,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      })
    );
    coreSp.position.set(0, 1.24, 0);
    coreSp.scale.set(1.18, 1.32, 1);
    coreSp.userData = { baseOpacity: 0.34, seed: i * 3.1 };
    bg.add(coreSp);
    sprites.push(coreSp);

    const haloSp = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTex,
        color: 0xff8524,
        transparent: true,
        opacity: 0.20,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      })
    );
    haloSp.position.set(0, 1.38, 0);
    haloSp.scale.set(2.35, 2.20, 1);
    haloSp.userData = { baseOpacity: 0.20, seed: i * 3.1 + 1.7 };
    bg.add(haloSp);
    sprites.push(haloSp);

    palaceGroup.add(bg);
  }

  // 8) 6 ta osilgan Timuriy bronza qandil (ustun to'sinlari ostida)
  const lanternGlassMat = new THREE.MeshStandardMaterial({
    color: 0xffe2a2,
    emissive: 0xffaa44,
    emissiveIntensity: 1.4,
    roughness: 0.25,
    metalness: 0.05
  });
  for (const sx of [-1, 1]) {
    for (const lz of [-7.6, 0.0, 7.6]) {
      const lantern = createHangingLantern(goldMat, lanternGlassMat);
      lantern.position.set(sx * 4.45, 6.18, lz);
      palaceGroup.add(lantern);
    }
  }

  // 9) Hovli havosida asta suzuvchi oltin zarrachalar
  palaceGroup.add(createCourtyardDustMotes(fireUniforms, 55));

  scene.add(palaceGroup);
  return { palaceGroup, brazierSprites: sprites, materials: { marbleMat, turquoiseMat, goldMat, lapisMat } };
}

// =========================================================================
// 7. Sayqallangan Samarqand 10x11 Taxta + Tarixiy Timuriy Zarhal/Kitoba Yozuvlari
// =========================================================================
// XIV asr Shatranji Kabir qo'lyozmalari uslubidagi Abjad harflari (a–k) va Sharqiy raqamlar (1–10)
const TIMURID_ABJAD_FILES = ['ا', 'ب', 'ج', 'د', 'ه', 'و', 'ز', 'ح', 'ط', 'ي', 'ك'];
const TIMURID_NUMERALS = {
  '1': '١', '2': '٢', '3': '٣', '4': '٤', '5': '٥',
  '6': '٦', '7': '٧', '8': '٨', '9': '٩', '10': '١٠'
};

// Yong'oq yog'ochiga tushirilgan oltin islimiy (Zarhal) ramka teksturasi
function createWalnutIslimiyFrameTextures() {
  const w = 512;
  const h = 128;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');
  const bc = makeCanvas(w, h);
  const bCtx = bc.getContext('2d');
  const rand = seededRand(1408);

  // Chuqur Timuriy yong'oq asosi
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#22150d');
  bg.addColorStop(0.5, '#342216');
  bg.addColorStop(1, '#20130c');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  bCtx.fillStyle = '#787878';
  bCtx.fillRect(0, 0, w, h);

  // Tabiiy yog'och tolalari
  for (let i = 0; i < 42; i++) {
    const yy = rand() * h;
    ctx.strokeStyle = rand() > 0.5 ? 'rgba(66, 44, 28, 0.35)' : 'rgba(18, 10, 6, 0.38)';
    ctx.lineWidth = 1 + rand() * 2;
    ctx.beginPath();
    ctx.moveTo(0, yy);
    for (let x = 0; x <= w; x += 64) {
      ctx.lineTo(x, yy + Math.sin(x * 0.02 + i) * 3.5);
    }
    ctx.stroke();
  }

  // Qo'sh oltin hoshiya chiziqlari (Zarhal pinstripe)
  for (const py of [8, 15, h - 15, h - 8]) {
    ctx.fillStyle = 'rgba(218, 178, 90, 0.62)';
    ctx.fillRect(0, py - 1.5, w, 3);
    bCtx.fillStyle = '#dcdcdc';
    bCtx.fillRect(0, py - 1.5, w, 3);
  }

  // Islimiy oltin to'lqinli naqsh va firuza nuqtachalar
  ctx.strokeStyle = 'rgba(218, 178, 90, 0.52)';
  ctx.lineWidth = 2.6;
  bCtx.strokeStyle = '#cfcfcf';
  bCtx.lineWidth = 3.0;
  for (const phase of [0, Math.PI]) {
    ctx.beginPath();
    bCtx.beginPath();
    for (let x = 0; x <= w; x += 4) {
      const y = h * 0.5 + Math.sin((x / w) * Math.PI * 8 + phase) * 24;
      if (x === 0) {
        ctx.moveTo(x, y);
        bCtx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
        bCtx.lineTo(x, y);
      }
    }
    ctx.stroke();
    bCtx.stroke();
  }
  for (let x = 32; x < w; x += 64) {
    drawEightPointStar(ctx, x, h * 0.5, 11, 5.5, '#196f7d', '#e4c268', 1.4);
    drawEightPointStar(bCtx, x, h * 0.5, 11, 5.5, '#e8e8e8', '#484848', 1.5);
  }

  const map = configureTexture(c, { repeatX: 6, repeatY: 1, maxAniso: 8 });
  const bumpMap = configureTexture(bc, { repeatX: 6, repeatY: 1, isColor: false, maxAniso: 8 });
  return { map, bumpMap };
}

// Zarhal Shamsa qo'sh-yozuvli koordinata medalyoni (Timuriy Abjad/Sharqiy raqam + Qadimiy Serif)
function createCoordLabelTexture(primaryText, timuridGlyph) {
  const s = 256;
  const cx = s * 0.5;
  const cy = s * 0.5;
  const c = makeCanvas(s, s);
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, s, s);

  // Tashqi 8 qirrali Rub el Hizb oltin-lojuvard Shamsa yulduzi
  drawEightPointStar(ctx, cx, cy, 118, 88, '#10294e', '#e8c66b', 7);
  // Ichki firuza nafis halqa
  ctx.beginPath();
  ctx.arc(cx, cy, 86, 0, Math.PI * 2);
  ctx.fillStyle = '#0e2242';
  ctx.fill();
  ctx.strokeStyle = '#1f99a8';
  ctx.lineWidth = 4.5;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy, 78, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(232, 198, 107, 0.72)';
  ctx.lineWidth = 2.0;
  ctx.stroke();

  // 4 burchakdagi kichik oltin nuqta-gul
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + Math.PI / 4;
    ctx.beginPath();
    ctx.arc(cx + Math.cos(a) * 96, cy + Math.sin(a) * 96, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = '#f3d886';
    ctx.fill();
  }

  // Yuqori qism: XIV asr Timuriy Abjad harfi yoki Sharqiy raqami
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 54px "Traditional Arabic", "Amiri", "Scheherazade New", "Times New Roman", serif';
  ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
  ctx.fillText(timuridGlyph, cx + 1.5, 86 + 2);
  ctx.fillStyle = '#8ef0e6';
  ctx.fillText(timuridGlyph, cx, 86);

  // Ikki yozuv o'rtasidagi oltin ajratgich va nuqtacha
  ctx.strokeStyle = 'rgba(232, 198, 107, 0.78)';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(cx - 44, 121);
  ctx.lineTo(cx - 10, 121);
  ctx.moveTo(cx + 10, 121);
  ctx.lineTo(cx + 44, 121);
  ctx.stroke();
  drawEightPointStar(ctx, cx, 121, 6.5, 3.2, '#f5dc8b', null, 0);

  // Pastki qism: O'qishga qulay qadimiy serif oltin harf/raqam (A–K, 1–10)
  const displayMain = primaryText.toUpperCase();
  ctx.font = 'bold 62px "Cinzel", "Palatino Linotype", "Book Antiqua", Georgia, serif';
  ctx.fillStyle = 'rgba(0, 0, 0, 0.65)';
  ctx.fillText(displayMain, cx + 2, 165 + 2.5);

  const gGrad = ctx.createLinearGradient(0, 134, 0, 196);
  gGrad.addColorStop(0, '#fff4c8');
  gGrad.addColorStop(0.55, '#eccb70');
  gGrad.addColorStop(1, '#c79a38');
  ctx.fillStyle = gGrad;
  ctx.fillText(displayMain, cx, 165);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

// Amir Temurning tarixiy "Uch Halqa" (Tamg'a) burchak muhri
function createTimuridCornerSealTexture() {
  const s = 256;
  const cx = s * 0.5;
  const cy = s * 0.5;
  const c = makeCanvas(s, s);
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, s, s);

  drawEightPointStar(ctx, cx, cy, 120, 92, '#10284c', '#efd079', 8);
  drawEightPointStar(ctx, cx, cy, 88, 66, '#1a7f8e', '#e5c163', 4);
  ctx.beginPath();
  ctx.arc(cx, cy, 66, 0, Math.PI * 2);
  ctx.fillStyle = '#0d203d';
  ctx.fill();
  ctx.strokeStyle = '#efd079';
  ctx.lineWidth = 4;
  ctx.stroke();

  // Uch Halqa — 1 tasi yuqorida, 2 tasi pastda
  const ringPts = [
    [cx, cy - 20],
    [cx - 24, cy + 20],
    [cx + 24, cy + 20]
  ];
  for (const [rx, ry] of ringPts) {
    ctx.beginPath();
    ctx.arc(rx, ry, 21, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.5)';
    ctx.lineWidth = 10;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(rx, ry, 21, 0, Math.PI * 2);
    ctx.strokeStyle = '#f5da85';
    ctx.lineWidth = 6.5;
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

// Shohona Kitoba yozuvli taxta peshlavhasi (front/back walnut apron)
function createTimuridKitobaPlaqueTexture() {
  const w = 1024;
  const h = 160;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');

  // Lojuvard-firuza emal foni
  const bg = ctx.createLinearGradient(0, 0, w, 0);
  bg.addColorStop(0, '#0d2342');
  bg.addColorStop(0.25, '#13325b');
  bg.addColorStop(0.5, '#153a66');
  bg.addColorStop(0.75, '#13325b');
  bg.addColorStop(1, '#0d2342');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Qo'sh oltin va firuza ramka
  ctx.strokeStyle = '#e6c368';
  ctx.lineWidth = 6;
  ctx.strokeRect(6, 6, w - 12, h - 12);
  ctx.strokeStyle = '#259dab';
  ctx.lineWidth = 3;
  ctx.strokeRect(16, 16, w - 32, h - 32);

  // Yon tomondagi kichik Uch Halqa tamg'alari
  for (const sx of [68, w - 68]) {
    const pts = [[sx, 62], [sx - 18, 92], [sx + 18, 92]];
    for (const [rx, ry] of pts) {
      ctx.beginPath();
      ctx.arc(rx, ry, 14, 0, Math.PI * 2);
      ctx.strokeStyle = '#f2d47c';
      ctx.lineWidth = 4;
      ctx.stroke();
    }
  }

  // Markaziy tarixiy Arab-Fors Timuriy xattotlik yozuvi (Shatranji Kabir • Rosti-Rusti • Amir Temur)
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.direction = 'rtl';
  ctx.font = 'bold 52px "Traditional Arabic", "Amiri", "Scheherazade New", "Times New Roman", serif';
  ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
  ctx.fillText('✦  شَطْرَنْجِ كَبِير  •  رَاسْتِى رُسْتِى  •  أَمِير تِيمُور  ✦', w * 0.5 + 2, h * 0.52 + 2);

  const tGrad = ctx.createLinearGradient(0, 42, 0, 120);
  tGrad.addColorStop(0, '#fff4c8');
  tGrad.addColorStop(0.5, '#f0ce6e');
  tGrad.addColorStop(1, '#c99b36');
  ctx.fillStyle = tGrad;
  ctx.fillText('✦  شَطْرَنْجِ كَبِير  •  رَاسْتِى رُسْتِى  •  أَمِير تِيمُور  ✦', w * 0.5, h * 0.52);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

function createMiniCitadelTower(turquoiseMat, goldMat) {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.072, 10), goldMat);
  base.position.y = 0.036;
  base.castShadow = true;
  g.add(base);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.026, 12, 10), turquoiseMat);
  dome.scale.set(1, 1.25, 1);
  dome.position.y = 0.088;
  g.add(dome);
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.008, 0.026, 6), goldMat);
  tip.position.y = 0.128;
  g.add(tip);
  return g;
}

export function buildSamarkandChessBoard(boardGroup, boardSquareMeshes, {
  sqSize,
  surfaceY,
  boardToWorld,
  textures,
  goldTrimMat
}) {
  const tileH = 0.036;
  const sqGeo = new THREE.BoxGeometry(sqSize * 0.982, tileH, sqSize * 0.982);

  const lightSqMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.boardLightMap,
    bumpMap: textures.marbleBump,
    bumpScale: 0.004,
    roughness: 0.21,
    metalness: 0.08,
    envMapIntensity: 1.2
  });
  const darkSqMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.boardDarkMap,
    bumpMap: textures.marbleBump,
    bumpScale: 0.004,
    roughness: 0.21,
    metalness: 0.16,
    envMapIntensity: 1.2
  });
  const citadelMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.citadelTileMap,
    emissive: 0x0b4f5c,
    emissiveIntensity: 0.30,
    roughness: 0.22,
    metalness: 0.28
  });
  const turqMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.turquoiseDomeMap,
    roughness: 0.22,
    metalness: 0.24
  });
  const walnutFrameTex = createWalnutIslimiyFrameTextures();
  const frameWoodMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: walnutFrameTex.map,
    bumpMap: walnutFrameTex.bumpMap,
    bumpScale: 0.012,
    roughness: 0.30,
    metalness: 0.24
  });

  // Oltin katak-orasi plastinasi (nozik oltin chiziqlar!)
  const inlayPlate = new THREE.Mesh(
    new THREE.BoxGeometry(11 * sqSize + 0.02, 0.030, 10 * sqSize + 0.02),
    goldTrimMat
  );
  inlayPlate.position.set(0, surfaceY - tileH * 0.58, 0);
  inlayPlate.receiveShadow = true;
  boardGroup.add(inlayPlate);

  // 10x11 asosiy kataklar
  for (let r = 0; r < GRID_ROWS; r++) {
    for (let c = MAIN_COL_MIN; c <= MAIN_COL_MAX; c++) {
      const isLight = (r + c) % 2 === 0;
      const sqMesh = new THREE.Mesh(sqGeo, isLight ? lightSqMat : darkSqMat);
      const pos = boardToWorld(r, c);
      sqMesh.position.set(pos.x, surfaceY - tileH * 0.5, pos.z);
      sqMesh.receiveShadow = true;
      sqMesh.userData = { r, c, isSquare: true, isCitadel: false };
      boardGroup.add(sqMesh);
      boardSquareMeshes.push(sqMesh);
    }
  }

  // 2 ta Qal'a (Sitadel) — Firuza + Rub el Hizb + 4 ta miniatyura firuza gumbazli minoracha
  const citadelRimW = 0.028;
  const citadelRimH = 0.044;
  const citHBarGeo = new THREE.BoxGeometry(sqSize + citadelRimW * 2, citadelRimH, citadelRimW);
  const citVBarGeo = new THREE.BoxGeometry(citadelRimW, citadelRimH, sqSize);

  for (const cit of [BLACK_CITADEL, WHITE_CITADEL]) {
    const pos = boardToWorld(cit.r, cit.c);
    const citMesh = new THREE.Mesh(sqGeo, citadelMat);
    // Qal'a plitasini yong'oq ramkadan 2mm baland ko'tarib, 4 minorasi aniq ko'rinadigan qilamiz
    citMesh.position.set(pos.x, surfaceY - tileH * 0.5 + 0.002, pos.z);
    citMesh.receiveShadow = true;
    citMesh.userData = { r: cit.r, c: cit.c, isSquare: true, isCitadel: true };
    boardGroup.add(citMesh);
    boardSquareMeshes.push(citMesh);

    for (const s of [-1, 1]) {
      const hBar = new THREE.Mesh(citHBarGeo, goldTrimMat);
      hBar.position.set(pos.x, surfaceY - citadelRimH * 0.36, pos.z + s * (sqSize * 0.5 + citadelRimW * 0.5));
      boardGroup.add(hBar);
      const vBar = new THREE.Mesh(citVBarGeo, goldTrimMat);
      vBar.position.set(pos.x + s * (sqSize * 0.5 + citadelRimW * 0.5), surfaceY - citadelRimH * 0.36, pos.z);
      boardGroup.add(vBar);
    }
    const off = sqSize * 0.5 + citadelRimW * 0.35;
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const tower = createMiniCitadelTower(turqMat, goldTrimMat);
        tower.position.set(pos.x + sx * off, surfaceY + 0.004, pos.z + sz * off);
        boardGroup.add(tower);
      }
    }
  }

  // Qorong'i yong'oq + oltin islimiy (Zarhal) keng taxta ramkasi (tarixiy koordinatalar va muhrlar uchun)
  const halfX = 5.5 * sqSize;
  const halfZ = 5.0 * sqSize;
  const goldRimW = 0.024;
  const frameWX = 0.155;
  const frameWZ = 0.175;
  const rimH = 0.036;

  // Ichki oltin chiziq
  for (const s of [-1, 1]) {
    const hG = new THREE.Mesh(new THREE.BoxGeometry(halfX * 2 + goldRimW * 2, rimH + 0.006, goldRimW), goldTrimMat);
    hG.position.set(0, surfaceY - rimH * 0.46, s * (halfZ + goldRimW * 0.5));
    boardGroup.add(hG);
    const vG = new THREE.Mesh(new THREE.BoxGeometry(goldRimW, rimH + 0.006, halfZ * 2), goldTrimMat);
    vG.position.set(s * (halfX + goldRimW * 0.5), surfaceY - rimH * 0.46, 0);
    boardGroup.add(vG);
  }

  // Tashqi yong'oq-islimiy ramka (Qal'a bor joylarda toza o'yma bo'shliq qoldiramiz!)
  const outerOffsetX = halfX + goldRimW + frameWX * 0.5;
  const outerOffsetZ = halfZ + goldRimW + frameWZ * 0.5;
  const sideTotalHalfZ = halfZ + goldRimW;
  for (const s of [-1, 1]) {
    const hF = new THREE.Mesh(new THREE.BoxGeometry(halfX * 2 + (goldRimW + frameWX) * 2, rimH, frameWZ), frameWoodMat);
    hF.position.set(0, surfaceY - rimH * 0.52, s * outerOffsetZ);
    hF.receiveShadow = true;
    boardGroup.add(hF);

    // Yon ramka (Qal'a joyini kesib o'tmasligi uchun 2 qismga bo'linadi)
    const citRow = s === -1 ? BLACK_CITADEL.r : WHITE_CITADEL.r;
    const citZ = (citRow - 4.5) * sqSize;
    const gapHalf = sqSize * 0.5 + 0.022;
    const segs = [
      [-sideTotalHalfZ, citZ - gapHalf],
      [citZ + gapHalf, sideTotalHalfZ]
    ];
    for (const [z0, z1] of segs) {
      const len = z1 - z0;
      if (len <= 0.02) continue;
      const vF = new THREE.Mesh(new THREE.BoxGeometry(frameWX, rimH, len), frameWoodMat);
      vF.position.set(s * outerOffsetX, surfaceY - rimH * 0.52, (z0 + z1) * 0.5);
      vF.receiveShadow = true;
      boardGroup.add(vF);
    }
  }

  // Gilded PBR Shamsa medalyon materiali
  const makeMedallionMat = (tex, emissiveHex = 0xd4a846, emInt = 0.28) =>
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: tex,
      transparent: true,
      roughness: 0.25,
      metalness: 0.62,
      emissive: emissiveHex,
      emissiveMap: tex,
      emissiveIntensity: emInt,
      depthWrite: false
    });

  // Ramka ustidagi XIV asr Timuriy qo'sh-yozuvli Shamsa medalyonlari (Abjad/Sharqiy raqam + Qadimiy serif)
  const labelGeo = new THREE.PlaneGeometry(0.148, 0.148);
  labelGeo.rotateX(-Math.PI / 2);
  const labelY = surfaceY + 0.0035;

  for (let i = 0; i < 11; i++) {
    const tex = createCoordLabelTexture(FILE_LETTERS[i], TIMURID_ABJAD_FILES[i]);
    const mat = makeMedallionMat(tex);
    const x = (MAIN_COL_MIN + i - 6) * sqSize;
    for (const s of [-1, 1]) {
      const m = new THREE.Mesh(labelGeo, mat);
      m.position.set(x, labelY, s * outerOffsetZ);
      // Old tomon (+Z) Oqlar uchun to'g'ri, orqa tomon (-Z) Qoralar uchun 180° to'g'ri!
      m.rotation.y = s === 1 ? 0 : Math.PI;
      boardGroup.add(m);
    }
  }
  for (let r = 0; r < GRID_ROWS; r++) {
    const rankLabel = String(GRID_ROWS - r);
    const timGlyph = TIMURID_NUMERALS[rankLabel] || rankLabel;
    const tex = createCoordLabelTexture(rankLabel, timGlyph);
    const mat = makeMedallionMat(tex);
    const z = (r - 4.5) * sqSize;
    for (const s of [-1, 1]) {
      const isCitadelSide = (s === -1 && r === BLACK_CITADEL.r) || (s === 1 && r === WHITE_CITADEL.r);
      if (isCitadelSide) continue;
      const m = new THREE.Mesh(labelGeo, mat);
      m.position.set(s * outerOffsetX, labelY, z);
      // Chap chet (-X) Oqlar uchun, o'ng chet (+X) Qoralar uchun tik o'qiladi
      m.rotation.y = s === -1 ? 0 : Math.PI;
      boardGroup.add(m);
    }
  }

  // 4 ta burchakdagi Amir Temur "Uch Halqa" (Tamg'a) imperatorlik muhri
  const sealGeo = new THREE.PlaneGeometry(0.158, 0.158);
  sealGeo.rotateX(-Math.PI / 2);
  const sealMat = makeMedallionMat(createTimuridCornerSealTexture(), 0xe0b650, 0.32);
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const seal = new THREE.Mesh(sealGeo, sealMat);
      seal.position.set(sx * outerOffsetX, labelY, sz * outerOffsetZ);
      seal.rotation.y = sz === 1 ? 0 : Math.PI;
      boardGroup.add(seal);
    }
  }

  // Old va orqa yong'oq stol qirrasidagi Shohona Kitoba peshlavhalari (y = 0.71, z = ±1.81)
  const kitobaTex = createTimuridKitobaPlaqueTexture();
  const kitobaMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: kitobaTex,
    roughness: 0.24,
    metalness: 0.45,
    emissive: 0xd4a846,
    emissiveMap: kitobaTex,
    emissiveIntensity: 0.26
  });
  const kitobaBackingGeo = new THREE.BoxGeometry(1.78, 0.062, 0.012);
  const kitobaFaceGeo = new THREE.PlaneGeometry(1.72, 0.054);
  for (const s of [-1, 1]) {
    const back = new THREE.Mesh(kitobaBackingGeo, goldTrimMat);
    back.position.set(0, surfaceY - 0.065, s * 1.814);
    boardGroup.add(back);

    const face = new THREE.Mesh(kitobaFaceGeo, kitobaMat);
    face.position.set(0, surfaceY - 0.065, s * 1.821);
    face.rotation.y = s === 1 ? 0 : Math.PI;
    boardGroup.add(face);
  }
}

// =========================================================================
// 8. Sayqallangan Timuriy Figura Bezaklari + Kontakt Soya
// =========================================================================
const baseRingGeo = new THREE.TorusGeometry(0.415, 0.028, 10, 28);
baseRingGeo.rotateX(Math.PI / 2);
const baseGoldRimGeo = new THREE.TorusGeometry(0.435, 0.014, 8, 28);
baseGoldRimGeo.rotateX(Math.PI / 2);
const shadowDiscGeo = new THREE.PlaneGeometry(1.06, 1.06);
shadowDiscGeo.rotateX(-Math.PI / 2);

const giraffeSpireGeo = new THREE.LatheGeometry([
  new THREE.Vector2(0.0, 0.0),
  new THREE.Vector2(0.11, 0.0),
  new THREE.Vector2(0.085, 0.10),
  new THREE.Vector2(0.068, 0.30),
  new THREE.Vector2(0.042, 0.42),
  new THREE.Vector2(0.0, 0.48)
], 16);

export function buildRefinedPieceOrnament(root, type, pawnKind, accentMat, goldMat, contactShadowTex) {
  // 1) Poydevor ostidagi yumshoq kontakt-soya (raycast dan o'tkazib yuboriladi!)
  const shMat = new THREE.MeshBasicMaterial({
    map: contactShadowTex,
    transparent: true,
    depthWrite: false
  });
  const shMesh = new THREE.Mesh(shadowDiscGeo, shMat);
  shMesh.position.y = 0.012;
  shMesh.raycast = () => {};
  root.add(shMesh);

  // 2) Nafis qimmatbaho tosh + qadimiy oltin poydevor hoshiyasi
  const stoneRing = new THREE.Mesh(baseRingGeo, accentMat);
  stoneRing.position.y = 0.052;
  root.add(stoneRing);
  const goldRim = new THREE.Mesh(baseGoldRimGeo, goldMat);
  goldRim.position.y = 0.042;
  root.add(goldRim);

  if (type === 'pawn' && pawnKind && pawnKind !== 'pawn') {
    const medallion = new THREE.Mesh(new THREE.OctahedronGeometry(0.058, 0), accentMat);
    medallion.scale.set(1, 1.15, 0.65);
    medallion.position.set(0, 0.13, 0.415);
    root.add(medallion);
    return;
  }

  if (type === 'elephant') {
    // Fil: egri oltin jangovar tishlar va nafis havdaj gumbazchasi
    const tuskGeo = new THREE.ConeGeometry(0.052, 0.36, 10);
    for (const sx of [-1, 1]) {
      const tusk = new THREE.Mesh(tuskGeo, goldMat);
      tusk.position.set(sx * 0.21, 0.88, 0.30);
      tusk.rotation.x = Math.PI * 0.38;
      tusk.rotation.z = sx * -0.20;
      root.add(tusk);
    }
    const domeBase = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.025, 8, 18), goldMat);
    domeBase.rotation.x = Math.PI / 2;
    domeBase.position.y = 1.24;
    root.add(domeBase);
    const howdah = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12), accentMat);
    howdah.scale.set(1, 1.18, 1);
    howdah.position.y = 1.36;
    root.add(howdah);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.14, 8), goldMat);
    tip.position.y = 1.59;
    root.add(tip);
  } else if (type === 'camel') {
    // Tuya: nafis bronza-oltin ikki ravoqli egar
    const archGeo = new THREE.TorusGeometry(0.14, 0.048, 10, 18, Math.PI);
    for (const sz of [-0.11, 0.11]) {
      const h = new THREE.Mesh(archGeo, accentMat);
      h.position.set(0, 1.34, sz);
      root.add(h);
    }
    const finial = new THREE.Mesh(new THREE.OctahedronGeometry(0.075, 0), goldMat);
    finial.position.set(0, 1.56, 0);
    root.add(finial);
  } else if (type === 'dabbaba') {
    // Dabboba: sakkiz qirrali bronza qamal qalpoqchasi + 4 to'g'ri oltin nayza uchi
    const turret = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 0.14, 8), accentMat);
    turret.position.y = 1.22;
    root.add(turret);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.30, 0.02, 8, 8), goldMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 1.29;
    root.add(rim);
    const spikeGeo = new THREE.ConeGeometry(0.042, 0.26, 8);
    for (const [dx, dz, rx, rz] of [
      [0, 0.34, Math.PI / 2, 0],
      [0, -0.34, -Math.PI / 2, 0],
      [0.34, 0, 0, -Math.PI / 2],
      [-0.34, 0, 0, Math.PI / 2]
    ]) {
      const sp = new THREE.Mesh(spikeGeo, goldMat);
      sp.position.set(dx, 1.22, dz);
      sp.rotation.set(rx, 0, rz);
      root.add(sp);
    }
  } else if (type === 'giraffe') {
    // Zarofa: Lathe minora shpili + oltin yarim oy/olmos
    const spire = new THREE.Mesh(giraffeSpireGeo, accentMat);
    spire.position.y = 1.44;
    root.add(spire);
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.02, 8, 16), goldMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.y = 1.46;
    root.add(collar);
    const crescent = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.02, 8, 16, Math.PI * 1.35), goldMat);
    crescent.position.y = 1.98;
    crescent.rotation.z = Math.PI * 0.85;
    root.add(crescent);
  } else if (type === 'picket') {
    // Tal'ia: o'tkir lojuvard-oltin qorovul nayzasi
    const spear = new THREE.Mesh(new THREE.OctahedronGeometry(0.105, 0), accentMat);
    spear.scale.set(0.85, 1.45, 0.85);
    spear.position.y = 1.56;
    root.add(spear);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.018, 8, 16), goldMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 1.42;
    root.add(ring);
  } else if (type === 'general') {
    // General (Farzin): yoqut-oltin halqa + 4 diagonal olmos
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.028, 8, 24), accentMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 1.28;
    root.add(ring);
    const gemGeo = new THREE.OctahedronGeometry(0.056, 0);
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const gem = new THREE.Mesh(gemGeo, accentMat);
        gem.position.set(sx * 0.25, 1.24, sz * 0.25);
        root.add(gem);
      }
    }
  } else if (type === 'vizir') {
    // Vazir: firuza koshinli toj halqasi + 4 to'g'ri oltin nuqta
    const halo = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.036, 10, 24), accentMat);
    halo.rotation.x = Math.PI / 2;
    halo.position.y = 1.38;
    root.add(halo);
    const studGeo = new THREE.OctahedronGeometry(0.05, 0);
    for (const [dx, dz] of [[0, 0.26], [0, -0.26], [0.26, 0], [-0.26, 0]]) {
      const stud = new THREE.Mesh(studGeo, goldMat);
      stud.position.set(dx, 1.38, dz);
      root.add(stud);
    }
  } else if (type === 'prince') {
    // Shahzoda: zumrad-firuza va oltin qirollik halqasi
    const halo = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.038, 10, 24), accentMat);
    halo.rotation.x = Math.PI / 2;
    halo.position.y = 1.50;
    root.add(halo);
    const gHalo = new THREE.Mesh(new THREE.TorusGeometry(0.295, 0.016, 8, 24), goldMat);
    gHalo.rotation.x = Math.PI / 2;
    gHalo.position.y = 1.50;
    root.add(gHalo);
  }
}
