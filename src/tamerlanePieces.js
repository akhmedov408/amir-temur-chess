// =========================================================================
// Amir Temur Shaxmati (Shatranji Kabir) — Yuqori Sifatli 12 ta Temuriy Lashkar 3D Donasi
// Kamoliddin Behzod miniatyuralari / Zafarnoma uslubidagi sovutli jangchilar,
// anatomik arg'umoq/tuya/zarofa/fil va old-orqasi birdek batafsil haykallar.
// Barcha figuralar mahalliy +Z tomonga qaraydi; poydevor radiusi <= 0.40.
// =========================================================================
import * as THREE from 'three';

// ---------- Yordamchi: xavfsiz qovurg'ali Timuriy kichik gumbaz ----------
function makeRibbedMiniDomeGeo(radius, height, ribs = 12, steps = 14) {
  const pts = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const bulge = Math.sin(t * Math.PI * 0.90) * 1.12;
    const rem = Math.max(0, 1 - Math.max(0, (t - 0.16) / 0.84));
    const r =
      t < 0.16
        ? radius * (0.86 + 0.18 * (t / 0.16))
        : Math.max(0.012, radius * bulge * Math.pow(rem, 0.72));
    pts.push(new THREE.Vector2(r, t * height));
  }
  const geo = new THREE.LatheGeometry(pts, ribs * 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const rXZ = Math.hypot(x, z);
    if (rXZ > 0.022) {
      const ang = Math.atan2(z, x);
      const tH = Math.min(1, y / Math.max(0.01, height));
      const fade = Math.sin(tH * Math.PI);
      const k = 1.0 + 0.075 * Math.cos(ang * ribs) * fade;
      pos.setX(i, x * k);
      pos.setZ(i, z * k);
    }
  }
  geo.computeVertexNormals();
  return geo;
}

// Konussimon torayuvchi egri bo'yin/xartum/dum (haqiqiy anatomik shakl!)
function makeTaperedTubeGeo(points, rStart, rEnd, tubularSegs = 20, radialSegs = 12) {
  const curve = new THREE.CatmullRomCurve3(points);
  const geo = new THREE.TubeGeometry(curve, tubularSegs, 1.0, radialSegs, false);
  const pos = geo.attributes.position;
  const ringCount = radialSegs + 1;
  for (let i = 0; i <= tubularSegs; i++) {
    const t = i / tubularSegs;
    const center = curve.getPointAt(t);
    const rad = rStart + (rEnd - rStart) * t;
    for (let j = 0; j < ringCount; j++) {
      const idx = i * ringCount + j;
      const vx = pos.getX(idx) - center.x;
      const vy = pos.getY(idx) - center.y;
      const vz = pos.getZ(idx) - center.z;
      pos.setXYZ(idx, center.x + vx * rad, center.y + vy * rad, center.z + vz * rad);
    }
  }
  geo.computeVertexNormals();
  return geo;
}

// Egri burmali (pleated) shohona yopinchiq — orqa tarafdan ham haykaldek!
function makePleatedCapeGeo(topR, bottomR, height, arc = Math.PI * 0.78) {
  const segR = 18;
  const segH = 12;
  const geo = new THREE.CylinderGeometry(topR, bottomR, height, segR, segH, true, Math.PI - arc / 2, arc);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const ang = Math.atan2(x, z);
    const t = 1 - (y + height * 0.5) / height; // 0 tepa -> 1 etak
    const pleat = 1.0 + Math.sin(ang * 9.0) * 0.08 * t;
    const billow = t * t * 0.065;
    pos.setXYZ(i, x * pleat, y, z * pleat - billow);
  }
  geo.computeVertexNormals();
  return geo;
}

// ---------- Umumiy keshlangan geometriyalar ----------
function makePedestalGeo(radScale = 1.0, heightScale = 1.0) {
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.39 * radScale, 0.0),
    new THREE.Vector2(0.39 * radScale, 0.052 * heightScale),
    new THREE.Vector2(0.345 * radScale, 0.095 * heightScale),
    new THREE.Vector2(0.315 * radScale, 0.135 * heightScale),
    new THREE.Vector2(0.33 * radScale, 0.17 * heightScale),
    new THREE.Vector2(0.27 * radScale, 0.21 * heightScale),
    new THREE.Vector2(0.0, 0.21 * heightScale)
  ];
  return new THREE.LatheGeometry(pts, 24);
}

const SHADOW_DISC_GEO = new THREE.PlaneGeometry(1.02, 1.02);
SHADOW_DISC_GEO.rotateX(-Math.PI / 2);

const PED_ROYAL_GEO = makePedestalGeo(1.02, 1.08);
const PED_STD_GEO = makePedestalGeo(0.96, 1.0);
const PED_PAWN_GEO = makePedestalGeo(0.86, 0.90);
const PED_LOW_GEO = makePedestalGeo(1.0, 0.72);

const RING_ROYAL_GEO = new THREE.TorusGeometry(0.365, 0.024, 10, 28);
RING_ROYAL_GEO.rotateX(Math.PI / 2);
const RING_STD_GEO = new THREE.TorusGeometry(0.345, 0.023, 10, 28);
RING_STD_GEO.rotateX(Math.PI / 2);
const RING_PAWN_GEO = new THREE.TorusGeometry(0.305, 0.022, 10, 24);
RING_PAWN_GEO.rotateX(Math.PI / 2);

const FILLET_ROYAL_GEO = new THREE.TorusGeometry(0.382, 0.012, 8, 28);
FILLET_ROYAL_GEO.rotateX(Math.PI / 2);
const FILLET_STD_GEO = new THREE.TorusGeometry(0.362, 0.011, 8, 28);
FILLET_STD_GEO.rotateX(Math.PI / 2);
const FILLET_PAWN_GEO = new THREE.TorusGeometry(0.322, 0.010, 8, 24);
FILLET_PAWN_GEO.rotateX(Math.PI / 2);

// Temuriy sovutli chopon/jubba
const ROBE_WARRIOR_GEO = new THREE.LatheGeometry([
  new THREE.Vector2(0.0, 0.0),
  new THREE.Vector2(0.285, 0.0),
  new THREE.Vector2(0.255, 0.18),
  new THREE.Vector2(0.215, 0.36),
  new THREE.Vector2(0.175, 0.48),
  new THREE.Vector2(0.225, 0.66),
  new THREE.Vector2(0.245, 0.80),
  new THREE.Vector2(0.12, 0.88),
  new THREE.Vector2(0.0, 0.88)
], 20);

const ROBE_PAWN_GEO = new THREE.LatheGeometry([
  new THREE.Vector2(0.0, 0.0),
  new THREE.Vector2(0.245, 0.0),
  new THREE.Vector2(0.215, 0.16),
  new THREE.Vector2(0.175, 0.32),
  new THREE.Vector2(0.145, 0.42),
  new THREE.Vector2(0.195, 0.57),
  new THREE.Vector2(0.205, 0.68),
  new THREE.Vector2(0.10, 0.74),
  new THREE.Vector2(0.0, 0.74)
], 18);

const PLEATED_CAPE_GEO = makePleatedCapeGeo(0.21, 0.31, 0.80, Math.PI * 0.76);
const CAPE_HEM_GEO = new THREE.TorusGeometry(0.30, 0.018, 6, 18, Math.PI * 0.76);
CAPE_HEM_GEO.rotateX(Math.PI / 2);
CAPE_HEM_GEO.rotateY(Math.PI * 0.88);

// Dubulg'a + barmitsa + soqolli bosh
const HELMET_GEO = new THREE.LatheGeometry([
  new THREE.Vector2(0.0, 0.0),
  new THREE.Vector2(0.145, 0.0),
  new THREE.Vector2(0.152, 0.055),
  new THREE.Vector2(0.132, 0.14),
  new THREE.Vector2(0.082, 0.22),
  new THREE.Vector2(0.028, 0.29),
  new THREE.Vector2(0.008, 0.36),
  new THREE.Vector2(0.0, 0.36)
], 18);
const BARMITSA_GEO = new THREE.CylinderGeometry(0.132, 0.165, 0.145, 16, 1, false, Math.PI * 0.28, Math.PI * 1.44);
const HEAD_GEO = new THREE.SphereGeometry(0.122, 16, 12);
const BEARD_GEO = new THREE.ConeGeometry(0.095, 0.165, 10);
BEARD_GEO.rotateX(Math.PI);

const TURBAN_GEO = new THREE.LatheGeometry([
  new THREE.Vector2(0.0, 0.0),
  new THREE.Vector2(0.145, 0.0),
  new THREE.Vector2(0.22, 0.075),
  new THREE.Vector2(0.24, 0.15),
  new THREE.Vector2(0.215, 0.225),
  new THREE.Vector2(0.14, 0.275),
  new THREE.Vector2(0.0, 0.285)
], 24);

const CHOHARYONA_PLATE_GEO = new THREE.BoxGeometry(0.20, 0.22, 0.042);
const PAULDRON_GEO = new THREE.SphereGeometry(0.098, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.6);
const ARM_SEG_GEO = new THREE.CylinderGeometry(0.050, 0.044, 0.25, 10);
const FOREARM_GEO = new THREE.CylinderGeometry(0.044, 0.039, 0.23, 10);
const JOINT_SPHERE_GEO = new THREE.SphereGeometry(0.048, 10, 8);
const FIST_PALM_GEO = new THREE.BoxGeometry(0.072, 0.068, 0.078);
const FIST_FINGER_GEO = new THREE.CylinderGeometry(0.015, 0.014, 0.068, 7);
FIST_FINGER_GEO.rotateX(Math.PI / 2);
const FACE_BROW_MAT = new THREE.MeshStandardMaterial({ color: 0x161210, roughness: 0.88, metalness: 0.05 });
const MOUNT_EYE_GEO = new THREE.SphereGeometry(0.016, 8, 6);
const MOUNT_STUD_GEO = new THREE.SphereGeometry(0.014, 6, 6);
const SHIELD_DOME_GEO = new THREE.SphereGeometry(0.165, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.40);
SHIELD_DOME_GEO.rotateX(Math.PI / 2);

const SHAMSHIR_GEO = (() => {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.quadraticCurveTo(0.06, 0.20, 0.13, 0.46);
  s.quadraticCurveTo(0.16, 0.62, 0.08, 0.72);
  s.quadraticCurveTo(0.08, 0.54, 0.03, 0.28);
  s.quadraticCurveTo(-0.02, 0.10, -0.022, 0);
  s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.022, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.006, bevelSegments: 1 });
  geo.translate(0, 0, -0.011);
  geo.rotateY(-Math.PI / 2);
  return geo;
})();

const BOW_GEO = new THREE.TubeGeometry(
  new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.02, 0.30, -0.04),
    new THREE.Vector3(0.05, 0.20, 0.02),
    new THREE.Vector3(0.02, 0.0, 0.04),
    new THREE.Vector3(0.05, -0.20, 0.02),
    new THREE.Vector3(-0.02, -0.30, -0.04)
  ]),
  14, 0.018, 6, false
);

const PENNANT_GEO = (() => {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.lineTo(0.28, -0.035);
  s.lineTo(0.19, -0.105);
  s.lineTo(0.28, -0.175);
  s.lineTo(0, -0.21);
  s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.016, bevelEnabled: false });
  geo.translate(0, 0, -0.008);
  geo.rotateY(Math.PI / 2);
  return geo;
})();

// Ot anatomik bo'yni, boshi, yoli va dumi
const HORSE_NECK_GEO = makeTaperedTubeGeo([
  new THREE.Vector3(0, 0.62, 0.14),
  new THREE.Vector3(0, 0.84, 0.24),
  new THREE.Vector3(0, 1.06, 0.27),
  new THREE.Vector3(0, 1.18, 0.30)
], 0.145, 0.088, 16, 12);

const HORSE_TAIL_GEO = makeTaperedTubeGeo([
  new THREE.Vector3(0, 0.64, -0.27),
  new THREE.Vector3(0, 0.54, -0.34),
  new THREE.Vector3(0, 0.36, -0.37),
  new THREE.Vector3(0, 0.24, -0.35)
], 0.048, 0.018, 12, 8);

const HORSE_MANE_GEO = (() => {
  const s = new THREE.Shape();
  s.moveTo(-0.02, 0.58);
  s.quadraticCurveTo(-0.10, 0.36, -0.05, 0.0);
  s.lineTo(0.01, 0.0);
  s.quadraticCurveTo(-0.02, 0.32, 0.04, 0.54);
  s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.042, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 1 });
  geo.translate(0, 0, -0.021);
  geo.rotateY(-Math.PI / 2);
  return geo;
})();

// Anatomik torayuvchi Fil xartumi, tishlari, Tuya bo'yni va Zarofa bo'yni
const ELEPHANT_TRUNK_GEO = makeTaperedTubeGeo([
  new THREE.Vector3(0, 0.78, 0.22),
  new THREE.Vector3(0, 0.64, 0.37),
  new THREE.Vector3(0, 0.45, 0.40),
  new THREE.Vector3(0, 0.40, 0.33),
  new THREE.Vector3(0, 0.50, 0.28)
], 0.088, 0.040, 18, 10);

const ELEPHANT_TUSK_GEO = makeTaperedTubeGeo([
  new THREE.Vector3(0, 0, 0),
  new THREE.Vector3(0, -0.04, 0.14),
  new THREE.Vector3(0, 0.05, 0.27)
], 0.032, 0.008, 10, 8);

const CAMEL_NECK_GEO = makeTaperedTubeGeo([
  new THREE.Vector3(0, 0.68, 0.16),
  new THREE.Vector3(0, 0.58, 0.30),
  new THREE.Vector3(0, 0.84, 0.36),
  new THREE.Vector3(0, 1.16, 0.31),
  new THREE.Vector3(0, 1.24, 0.37)
], 0.095, 0.046, 18, 10);

const GIRAFFE_NECK_GEO = makeTaperedTubeGeo([
  new THREE.Vector3(0, 0.74, 0.06),
  new THREE.Vector3(0, 1.06, 0.11),
  new THREE.Vector3(0, 1.38, 0.18),
  new THREE.Vector3(0, 1.66, 0.23)
], 0.086, 0.042, 18, 10);

const DABBABA_HULL_GEO = (() => {
  const s = new THREE.Shape();
  s.moveTo(-0.32, 0.0);
  s.lineTo(0.32, 0.0);
  s.lineTo(0.30, 0.26);
  s.lineTo(0.18, 0.42);
  s.lineTo(-0.18, 0.42);
  s.lineTo(-0.30, 0.26);
  s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.48, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2 });
  geo.translate(0, 0, -0.24);
  geo.rotateY(-Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
})();

const KING_DOME_GEO = makeRibbedMiniDomeGeo(0.19, 0.25, 12, 12);
const ROOK_DOME_GEO = makeRibbedMiniDomeGeo(0.18, 0.24, 10, 12);
const CRESCENT_SMALL_GEO = new THREE.TorusGeometry(0.068, 0.015, 8, 16, Math.PI * 1.35);

// =========================================================================
// Yordamchi Komponent Quruvchilar
// =========================================================================
function addBaseAssembly(g, tier, accentMat, goldMat, primaryMat) {
  const pedGeo =
    tier === 'royal' ? PED_ROYAL_GEO :
    tier === 'pawn' ? PED_PAWN_GEO :
    tier === 'low' ? PED_LOW_GEO :
    PED_STD_GEO;
  const ringGeo = tier === 'royal' ? RING_ROYAL_GEO : tier === 'pawn' ? RING_PAWN_GEO : RING_STD_GEO;
  const filletGeo = tier === 'royal' ? FILLET_ROYAL_GEO : tier === 'pawn' ? FILLET_PAWN_GEO : FILLET_STD_GEO;
  const ringY = tier === 'pawn' ? 0.058 : tier === 'low' ? 0.048 : 0.068;

  const ped = new THREE.Mesh(pedGeo, primaryMat);
  ped.castShadow = true;
  ped.receiveShadow = true;
  g.add(ped);

  const ring = new THREE.Mesh(ringGeo, accentMat);
  ring.position.y = ringY;
  g.add(ring);

  const fillet = new THREE.Mesh(filletGeo, goldMat);
  fillet.position.y = ringY - 0.022;
  g.add(fillet);
}

// Ikki bo'g'imli anatomik oyoq (son/yelka -> tizza -> boldir -> tuyoq/tovon)
function addArticulatedLeg(parent, { x, yTop, z, upperLen, lowerLen, rTop, rMid, rBot, upperTiltX = 0.0, lowerTiltX = 0.0, bodyMat, hoofMat, wideFoot = false }) {
  const lg = new THREE.Group();
  lg.position.set(x, yTop, z);
  lg.rotation.x = upperTiltX;

  const upper = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rMid, upperLen, 8), bodyMat);
  upper.position.y = -upperLen * 0.5;
  upper.castShadow = true;
  lg.add(upper);

  const knee = new THREE.Mesh(new THREE.SphereGeometry(rMid * 1.15, 8, 6), bodyMat);
  knee.position.y = -upperLen;
  lg.add(knee);

  const lowerG = new THREE.Group();
  lowerG.position.y = -upperLen;
  lowerG.rotation.x = lowerTiltX;

  const lower = new THREE.Mesh(new THREE.CylinderGeometry(rMid * 0.92, rBot, lowerLen, 8), bodyMat);
  lower.position.y = -lowerLen * 0.5;
  lower.castShadow = true;
  lowerG.add(lower);

  const footGeo = wideFoot
    ? new THREE.CylinderGeometry(rBot * 1.18, rBot * 1.38, 0.042, 10)
    : new THREE.CylinderGeometry(rBot * 1.05, rBot * 1.32, 0.042, 8);
  const foot = new THREE.Mesh(footGeo, hoofMat);
  foot.position.y = -lowerLen;
  lowerG.add(foot);

  lg.add(lowerG);
  parent.add(lg);
  return lg;
}

// Spitsali bronza g'ildirak (Dabboba)
function createSpokedWheel(goldMat, armorMat) {
  const wg = new THREE.Group();
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.132, 0.022, 8, 18), goldMat);
  rim.rotation.y = Math.PI / 2;
  rim.castShadow = true;
  wg.add(rim);

  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.072, 10), armorMat);
  hub.rotation.z = Math.PI / 2;
  wg.add(hub);

  const spokeGeo = new THREE.CylinderGeometry(0.011, 0.011, 0.24, 6);
  for (let i = 0; i < 4; i++) {
    const sp = new THREE.Mesh(spokeGeo, goldMat);
    sp.rotation.x = (i * Math.PI) / 4;
    wg.add(sp);
  }
  return wg;
}

function addCrescentFinial(parent, y, goldMat, scale = 1.0) {
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.012 * scale, 0.022 * scale, 0.14 * scale, 8), goldMat);
  stem.position.y = y + 0.07 * scale;
  parent.add(stem);
  const orb = new THREE.Mesh(new THREE.SphereGeometry(0.036 * scale, 10, 8), goldMat);
  orb.position.y = y + 0.05 * scale;
  parent.add(orb);
  const cr = new THREE.Mesh(CRESCENT_SMALL_GEO, goldMat);
  cr.scale.setScalar(scale);
  cr.position.y = y + 0.17 * scale;
  cr.rotation.z = Math.PI * 0.85;
  parent.add(cr);
}

function createQalqonShield(primaryMat, accentMat, goldMat, scale = 1.0) {
  const sg = new THREE.Group();
  sg.scale.setScalar(scale);
  const body = new THREE.Mesh(SHIELD_DOME_GEO, primaryMat);
  body.castShadow = true;
  sg.add(body);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.155, 0.020, 8, 20), accentMat);
  rim.position.z = 0.055;
  sg.add(rim);
  const inner = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.009, 6, 16), goldMat);
  inner.position.z = 0.11;
  sg.add(inner);
  const boss = new THREE.Mesh(new THREE.SphereGeometry(0.038, 10, 8), goldMat);
  boss.position.z = 0.16;
  sg.add(boss);
  return sg;
}

function createShamshir(armorMat, goldMat, scale = 1.0) {
  const wg = new THREE.Group();
  wg.scale.setScalar(scale);
  const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.024, 0.14, 8), goldMat);
  hilt.position.y = -0.05;
  wg.add(hilt);
  const guard = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.024, 0.13), goldMat);
  wg.add(guard);
  const blade = new THREE.Mesh(SHAMSHIR_GEO, armorMat);
  blade.castShadow = true;
  wg.add(blade);
  return wg;
}

function createShashparMace(goldMat, accentMat, scale = 1.0) {
  const mg = new THREE.Group();
  mg.scale.setScalar(scale);
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.56, 8), goldMat);
  shaft.position.y = 0.24;
  shaft.castShadow = true;
  mg.add(shaft);
  const head = new THREE.Mesh(new THREE.OctahedronGeometry(0.088, 1), goldMat);
  head.scale.set(1, 1.25, 1);
  head.position.y = 0.54;
  head.castShadow = true;
  mg.add(head);
  const flangeGeo = new THREE.BoxGeometry(0.022, 0.14, 0.19);
  for (let i = 0; i < 3; i++) {
    const fl = new THREE.Mesh(flangeGeo, i === 0 ? accentMat : goldMat);
    fl.position.y = 0.54;
    fl.rotation.y = (i * Math.PI) / 3;
    mg.add(fl);
  }
  return mg;
}

function createSpear(goldMat, armorMat, accentMat = null, length = 1.15, withPennant = false) {
  const sp = new THREE.Group();
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.021, length, 8), goldMat);
  shaft.position.y = length * 0.5;
  shaft.castShadow = true;
  sp.add(shaft);
  const tip = new THREE.Mesh(new THREE.OctahedronGeometry(0.046, 0), armorMat);
  tip.scale.set(0.68, 1.85, 0.68);
  tip.position.y = length + 0.06;
  sp.add(tip);
  if (withPennant && accentMat) {
    const flag = new THREE.Mesh(PENNANT_GEO, accentMat);
    flag.position.set(0, length - 0.04, 0);
    flag.castShadow = true;
    sp.add(flag);
  }
  return sp;
}

function addWarriorHead({ parent, y, scale = 1.0, primaryMat, armorMat, goldMat, accentMat, mode = 'helmet', turquoiseMat = null }) {
  const hg = new THREE.Group();
  hg.position.y = y;
  hg.scale.setScalar(scale);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.088, 0.08, 10), primaryMat);
  neck.position.y = -0.02;
  hg.add(neck);

  const skull = new THREE.Mesh(HEAD_GEO, primaryMat);
  skull.position.y = 0.08;
  skull.castShadow = true;
  hg.add(skull);

  const beard = new THREE.Mesh(BEARD_GEO, armorMat);
  beard.scale.set(0.95, 0.9, 0.72);
  beard.position.set(0, -0.01, 0.062);
  hg.add(beard);

  // Oldga qaragan aniq yuz chizgilari (+Z): qosh/soya, ko'zlar, mo'ylov
  const brow = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.022, 0.032), FACE_BROW_MAT);
  brow.position.set(0, 0.105, 0.112);
  hg.add(brow);
  const eyeGeo = new THREE.SphereGeometry(0.012, 6, 6);
  for (const sx of [-1, 1]) {
    const eye = new THREE.Mesh(eyeGeo, FACE_BROW_MAT);
    eye.position.set(sx * 0.032, 0.088, 0.116);
    hg.add(eye);
  }
  const moustache = new THREE.Mesh(new THREE.BoxGeometry(0.082, 0.018, 0.024), armorMat);
  moustache.position.set(0, 0.048, 0.114);
  hg.add(moustache);

  if (mode === 'turban') {
    const turban = new THREE.Mesh(TURBAN_GEO, primaryMat);
    turban.position.y = 0.12;
    turban.castShadow = true;
    hg.add(turban);
    for (const [dy, tilt] of [[0.18, 0.12], [0.24, -0.10]]) {
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.222, 0.020, 8, 22), goldMat);
      band.rotation.x = Math.PI / 2 + tilt;
      band.position.y = dy;
      hg.add(band);
    }
    const broach = new THREE.Mesh(new THREE.OctahedronGeometry(0.056, 0), turquoiseMat || accentMat);
    broach.scale.set(0.85, 1.2, 0.6);
    broach.position.set(0, 0.23, 0.235);
    hg.add(broach);
    const plume = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.22, 6), goldMat);
    plume.position.set(0, 0.36, 0.20);
    plume.rotation.x = -0.22;
    hg.add(plume);
  } else {
    const helm = new THREE.Mesh(HELMET_GEO, armorMat);
    helm.position.y = 0.11;
    helm.castShadow = true;
    hg.add(helm);
    const hRim = new THREE.Mesh(new THREE.TorusGeometry(0.148, 0.019, 8, 20), goldMat);
    hRim.rotation.x = Math.PI / 2;
    hRim.position.y = 0.125;
    hg.add(hRim);
    const barm = new THREE.Mesh(BARMITSA_GEO, armorMat);
    barm.position.y = 0.055;
    barm.rotation.y = 0;
    hg.add(barm);
    // Yuz chetidagi oltin yanoq himoyachilari (+Z ochiq yuzni ramkalaydi)
    const cheekGeo = new THREE.BoxGeometry(0.014, 0.105, 0.026);
    for (const sx of [-1, 1]) {
      const ch = new THREE.Mesh(cheekGeo, goldMat);
      ch.position.set(sx * 0.098, 0.068, 0.102);
      ch.rotation.y = sx * -0.45;
      hg.add(ch);
    }
    const nasal = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.12, 0.024), goldMat);
    nasal.position.set(0, 0.095, 0.142);
    hg.add(nasal);

    if (mode === 'king') {
      const dome = new THREE.Mesh(KING_DOME_GEO, turquoiseMat || accentMat);
      dome.position.y = 0.14;
      dome.castShadow = true;
      hg.add(dome);
      const gemGeo = new THREE.OctahedronGeometry(0.030, 0);
      for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2;
        const gm = new THREE.Mesh(gemGeo, i % 2 === 0 ? goldMat : (turquoiseMat || accentMat));
        gm.position.set(Math.sin(ang) * 0.165, 0.14, Math.cos(ang) * 0.165);
        hg.add(gm);
      }
      addCrescentFinial(hg, 0.37, goldMat, 1.0);
    } else if (mode === 'prince') {
      const spGeo = new THREE.ConeGeometry(0.032, 0.16, 6);
      for (let i = 0; i < 6; i++) {
        const ang = (i / 6) * Math.PI * 2;
        const sp = new THREE.Mesh(spGeo, goldMat);
        sp.position.set(Math.sin(ang) * 0.14, 0.21, Math.cos(ang) * 0.14);
        hg.add(sp);
      }
      addCrescentFinial(hg, 0.44, goldMat, 0.85);
    } else if (mode === 'plumed') {
      const plume = new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 8), accentMat);
      plume.scale.set(0.65, 1.45, 1.15);
      plume.position.set(0, 0.46, -0.02);
      hg.add(plume);
    }
  }

  parent.add(hg);
  return hg;
}

function addWarriorBody({ parent, y, scale = 1.0, primaryMat, armorMat, cloakMat, goldMat, accentMat, isPawn = false, withCape = true }) {
  const bg = new THREE.Group();
  bg.position.y = y;
  bg.scale.setScalar(scale);

  const robe = new THREE.Mesh(isPawn ? ROBE_PAWN_GEO : ROBE_WARRIOR_GEO, primaryMat);
  robe.castShadow = true;
  robe.receiveShadow = true;
  bg.add(robe);

  const beltY = isPawn ? 0.38 : 0.44;
  const beltR = isPawn ? 0.162 : 0.188;
  const belt = new THREE.Mesh(new THREE.TorusGeometry(beltR, 0.026, 8, 20), accentMat);
  belt.rotation.x = Math.PI / 2;
  belt.position.y = beltY;
  bg.add(belt);
  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.072, 0.042), goldMat);
  buckle.position.set(0, beltY, beltR + 0.008);
  bg.add(buckle);

  // Old va orqa Choharyona sovut plastinalari
  const pY = isPawn ? 0.56 : 0.65;
  const pZ = isPawn ? 0.15 : 0.185;
  const plateF = new THREE.Mesh(CHOHARYONA_PLATE_GEO, armorMat);
  plateF.position.set(0, pY, pZ);
  bg.add(plateF);
  // Old tomonda kattaroq oltin quyosh/medalyon nishoni (old va orqa yaqqol farqlanadi)
  const frontRing = new THREE.Mesh(new THREE.TorusGeometry(0.056, 0.011, 6, 16), goldMat);
  frontRing.position.set(0, pY, pZ + 0.024);
  bg.add(frontRing);
  const plateBoss = new THREE.Mesh(new THREE.OctahedronGeometry(0.056, 0), goldMat);
  plateBoss.scale.set(1, 1, 0.45);
  plateBoss.position.set(0, pY, pZ + 0.032);
  bg.add(plateBoss);

  // Oldga qaragan zirhli etik uchlari (+Z)
  const bootGeo = new THREE.SphereGeometry(0.062, 10, 8);
  for (const sx of [-1, 1]) {
    const boot = new THREE.Mesh(bootGeo, armorMat);
    boot.scale.set(0.88, 0.62, 1.38);
    boot.position.set(sx * (isPawn ? 0.082 : 0.095), 0.028, isPawn ? 0.19 : 0.22);
    bg.add(boot);
  }

  const plateB = new THREE.Mesh(CHOHARYONA_PLATE_GEO, armorMat);
  plateB.position.set(0, pY, -pZ);
  bg.add(plateB);
  const bBoss = new THREE.Mesh(new THREE.OctahedronGeometry(0.042, 0), goldMat);
  bBoss.scale.set(1, 1, 0.45);
  bBoss.position.set(0, pY, -(pZ + 0.028));
  bg.add(bBoss);

  // Xochsimon oltin kamar (orqadan chiroyli ko'rinadi!)
  for (const sx of [-1, 1]) {
    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.34, 0.025), goldMat);
    strap.position.set(0, pY, -(pZ + 0.015));
    strap.rotation.z = sx * 0.62;
    bg.add(strap);
  }

  // Yelkaliklar (pauldrons)
  for (const sx of [-1, 1]) {
    const pld = new THREE.Mesh(PAULDRON_GEO, armorMat);
    pld.position.set(sx * (isPawn ? 0.185 : 0.225), isPawn ? 0.64 : 0.76, 0);
    pld.rotation.z = sx * -0.45;
    pld.castShadow = true;
    bg.add(pld);
    const pTrim = new THREE.Mesh(new THREE.TorusGeometry(0.088, 0.014, 6, 14), goldMat);
    pTrim.position.set(sx * (isPawn ? 0.195 : 0.238), isPawn ? 0.60 : 0.72, 0);
    pTrim.rotation.y = Math.PI / 2;
    pTrim.rotation.x = 0.35;
    bg.add(pTrim);
  }

  // Piyoda orqa belida qisqa egri xanjar
  if (isPawn) {
    const dagger = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.042, 0.032), goldMat);
    dagger.position.set(-0.04, beltY - 0.02, -(beltR + 0.018));
    dagger.rotation.z = 0.28;
    bg.add(dagger);
    const dBlade = new THREE.Mesh(new THREE.ConeGeometry(0.024, 0.14, 6), armorMat);
    dBlade.rotation.z = Math.PI / 2 + 0.28;
    dBlade.position.set(-0.18, beltY - 0.06, -(beltR + 0.018));
    bg.add(dBlade);
  }

  // Burmali egri shohona yopinchiq (cape)
  if (withCape) {
    const capeMat = cloakMat.clone();
    capeMat.side = THREE.DoubleSide;
    const cape = new THREE.Mesh(PLEATED_CAPE_GEO, capeMat);
    cape.position.set(0, 0.44, -0.02);
    cape.castShadow = true;
    bg.add(cape);

    const hem = new THREE.Mesh(CAPE_HEM_GEO, goldMat);
    hem.position.set(0, 0.055, -0.075);
    bg.add(hem);

    // Yelka oltin qisqichlari
    for (const sx of [-1, 1]) {
      const clasp = new THREE.Mesh(new THREE.OctahedronGeometry(0.04, 0), goldMat);
      clasp.position.set(sx * 0.17, 0.80, -0.11);
      bg.add(clasp);
    }
  }

  parent.add(bg);
  return bg;
}

// Zirhli qo'lqop mushti — qurol dastasini zich o'rab ushlab turadi (barcha tomondan bo'shliqsiz!)
function createGauntletFist(armorMat, goldMat, scale = 1.0) {
  const fg = new THREE.Group();
  fg.scale.setScalar(scale);

  // Kaft / zirhli qo'l orqasi
  const palm = new THREE.Mesh(FIST_PALM_GEO, armorMat);
  palm.scale.set(0.82, 1.0, 0.92);
  palm.position.set(-0.012, 0, 0);
  palm.castShadow = true;
  fg.add(palm);

  // Oltin bo'g'in himoyasi (knuckle plate)
  const knuckle = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.072, 0.076), goldMat);
  knuckle.position.set(0.026, 0, 0);
  fg.add(knuckle);

  // 3 ta gorizontal halqa barmoq (vertikal qurol dastasini zich o'rab oladi)
  const fingerWrapGeo = new THREE.TorusGeometry(0.032, 0.011, 6, 12, Math.PI * 1.45);
  fingerWrapGeo.rotateX(Math.PI / 2);
  for (const dy of [-0.022, 0.0, 0.022]) {
    const f = new THREE.Mesh(fingerWrapGeo, armorMat);
    f.position.set(0, dy, 0);
    f.rotation.y = -Math.PI * 0.25;
    fg.add(f);
  }
  // Bosh barmoq (yuqori chetidan qisib turadi)
  const thumb = new THREE.Mesh(FIST_FINGER_GEO, armorMat);
  thumb.scale.set(0.85, 0.72, 0.85);
  thumb.position.set(0.008, 0.036, 0.026);
  thumb.rotation.y = 0.42;
  fg.add(thumb);

  return fg;
}

function addArmAndWeaponPivot(parent, { x, y, z, armorMat, primaryMat, goldMat, weapon, weaponOffsetY = 0.0, rotX = 0.22, rotZ = -0.10, scale = 1.0 }) {
  const pivot = new THREE.Group();
  pivot.position.set(x, y, z);

  // Yelka bo'g'imi
  const shoulder = new THREE.Mesh(JOINT_SPHERE_GEO, armorMat);
  shoulder.scale.setScalar(scale);
  pivot.add(shoulder);

  // Yelka-tirsak qismi (upper arm)
  const upper = new THREE.Mesh(ARM_SEG_GEO, primaryMat);
  upper.scale.setScalar(scale);
  upper.position.set(0, -0.08 * scale, 0.055 * scale);
  upper.rotation.x = -0.52;
  upper.castShadow = true;
  pivot.add(upper);

  // Tirsak bo'g'imi
  const elbowPos = [0, -0.165 * scale, 0.11 * scale];
  const elbow = new THREE.Mesh(JOINT_SPHERE_GEO, armorMat);
  elbow.scale.setScalar(0.86 * scale);
  elbow.position.set(elbowPos[0], elbowPos[1], elbowPos[2]);
  pivot.add(elbow);

  // Bilak zirhi (bazuband / vambrace) — mushtgacha zich ulanadi
  const gripPos = [0, -0.145 * scale, 0.295 * scale];
  const vambrace = new THREE.Mesh(FOREARM_GEO, armorMat);
  vambrace.scale.setScalar(scale);
  vambrace.position.set(0, -0.155 * scale, 0.205 * scale);
  vambrace.rotation.x = -1.46;
  vambrace.castShadow = true;
  pivot.add(vambrace);

  // Bilakdagi oltin halqa (cuff)
  const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.044 * scale, 0.011 * scale, 6, 14), goldMat || armorMat);
  cuff.position.set(0, -0.148 * scale, 0.262 * scale);
  pivot.add(cuff);

  // Musht va qurol bir guruhda — dasta aniq kaft markazidan o'tadi!
  const handGroup = new THREE.Group();
  handGroup.position.set(gripPos[0], gripPos[1], gripPos[2]);
  handGroup.rotation.set(rotX, 0, rotZ);

  const fist = createGauntletFist(armorMat, goldMat || armorMat, scale);
  handGroup.add(fist);

  if (weapon) {
    weapon.position.set(0, weaponOffsetY, 0);
    weapon.rotation.set(0, 0, 0);
    handGroup.add(weapon);
  }

  pivot.add(handGroup);
  parent.add(pivot);
  return pivot;
}

// Chap qo'l — qalqon yoki o'rama qog'ozni musht bilan ushlab turadi
function addLeftShieldArm(parent, { x, y, z, armorMat, primaryMat, goldMat, scale = 1.0, handPos = null }) {
  const g = new THREE.Group();
  g.position.set(x, y, z);

  const shoulder = new THREE.Mesh(JOINT_SPHERE_GEO, armorMat);
  shoulder.scale.setScalar(0.95 * scale);
  g.add(shoulder);

  const upper = new THREE.Mesh(ARM_SEG_GEO, primaryMat);
  upper.scale.setScalar(0.95 * scale);
  upper.position.set(-0.01 * scale, -0.09 * scale, 0.045 * scale);
  upper.rotation.x = -0.45;
  upper.rotation.z = -0.12;
  g.add(upper);

  const elbow = new THREE.Mesh(JOINT_SPHERE_GEO, armorMat);
  elbow.scale.setScalar(0.80 * scale);
  elbow.position.set(-0.02 * scale, -0.175 * scale, 0.09 * scale);
  g.add(elbow);

  const vambrace = new THREE.Mesh(FOREARM_GEO, armorMat);
  vambrace.scale.setScalar(0.92 * scale);
  vambrace.position.set(0.01 * scale, -0.185 * scale, 0.165 * scale);
  vambrace.rotation.x = -1.42;
  vambrace.rotation.z = 0.25;
  g.add(vambrace);

  const fist = createGauntletFist(armorMat, goldMat || armorMat, 0.92 * scale);
  if (handPos) {
    fist.position.set(handPos[0] - x, handPos[1] - y, handPos[2] - z);
  } else {
    fist.position.set(0.03 * scale, -0.185 * scale, 0.22 * scale);
  }
  g.add(fist);

  parent.add(g);
  return g;
}

// =========================================================================
// 12 ta Temuriy Lashkar 3D Figura Quruvchilari
// =========================================================================
function buildKing(g, m) {
  addBaseAssembly(g, 'royal', m.accentMat, m.goldMat, m.primaryMat);
  addWarriorBody({ parent: g, y: 0.20, scale: 1.14, primaryMat: m.primaryMat, armorMat: m.goldMat, cloakMat: m.cloakMat, goldMat: m.goldMat, accentMat: m.accentMat });
  const headPivot = addWarriorHead({ parent: g, y: 1.24, scale: 1.08, primaryMat: m.primaryMat, armorMat: m.armorMat, goldMat: m.goldMat, accentMat: m.accentMat, turquoiseMat: m.turquoiseMat, mode: 'king' });

  const mace = createShashparMace(m.goldMat, m.turquoiseMat, 1.05);
  const weaponPivot = addArmAndWeaponPivot(g, { x: 0.26, y: 1.02, z: 0.02, armorMat: m.goldMat, primaryMat: m.primaryMat, goldMat: m.goldMat, weapon: mace, weaponOffsetY: -0.04, rotX: 0.20, rotZ: -0.04, scale: 1.04 });

  addLeftShieldArm(g, { x: -0.26, y: 1.02, z: 0.02, armorMat: m.goldMat, primaryMat: m.primaryMat, goldMat: m.goldMat, scale: 1.04, handPos: [-0.21, 0.78, 0.16] });
  const sh = createQalqonShield(m.primaryMat, m.turquoiseMat, m.goldMat, 1.08);
  sh.position.set(-0.24, 0.78, 0.16);
  sh.rotation.y = -0.18;
  g.add(sh);
  return { weaponPivot, headPivot };
}

function buildPrince(g, m) {
  addBaseAssembly(g, 'royal', m.accentMat, m.goldMat, m.primaryMat);
  addWarriorBody({ parent: g, y: 0.20, scale: 1.02, primaryMat: m.primaryMat, armorMat: m.armorMat, cloakMat: m.accentMat, goldMat: m.goldMat, accentMat: m.accentMat });
  const headPivot = addWarriorHead({ parent: g, y: 1.12, scale: 0.98, primaryMat: m.primaryMat, armorMat: m.armorMat, goldMat: m.goldMat, accentMat: m.accentMat, mode: 'prince' });

  const sword = createShamshir(m.armorMat, m.goldMat, 0.98);
  const weaponPivot = addArmAndWeaponPivot(g, { x: 0.24, y: 0.94, z: 0.02, armorMat: m.armorMat, primaryMat: m.primaryMat, goldMat: m.goldMat, weapon: sword, weaponOffsetY: 0.04, rotX: 0.22, rotZ: -0.04, scale: 0.98 });

  addLeftShieldArm(g, { x: -0.24, y: 0.94, z: 0.02, armorMat: m.armorMat, primaryMat: m.primaryMat, goldMat: m.goldMat, scale: 0.96, handPos: [-0.20, 0.72, 0.15] });
  const sh = createQalqonShield(m.primaryMat, m.accentMat, m.goldMat, 0.96);
  sh.position.set(-0.22, 0.72, 0.15);
  sh.rotation.y = -0.18;
  g.add(sh);
  return { weaponPivot, headPivot };
}

function buildVizir(g, m) {
  addBaseAssembly(g, 'std', m.accentMat, m.goldMat, m.primaryMat);
  addWarriorBody({ parent: g, y: 0.20, scale: 0.98, primaryMat: m.primaryMat, armorMat: m.goldMat, cloakMat: m.cloakMat, goldMat: m.goldMat, accentMat: m.accentMat });
  const headPivot = addWarriorHead({ parent: g, y: 1.08, scale: 1.0, primaryMat: m.primaryMat, armorMat: m.armorMat, goldMat: m.goldMat, accentMat: m.accentMat, turquoiseMat: m.turquoiseMat, mode: 'turban' });

  const staff = createSpear(m.goldMat, m.turquoiseMat, null, 0.95, false);
  const weaponPivot = addArmAndWeaponPivot(g, { x: 0.24, y: 0.88, z: 0.02, armorMat: m.goldMat, primaryMat: m.primaryMat, goldMat: m.goldMat, weapon: staff, weaponOffsetY: -0.44, rotX: 0.04, rotZ: -0.05, scale: 0.96 });

  addLeftShieldArm(g, { x: -0.24, y: 0.88, z: 0.02, armorMat: m.goldMat, primaryMat: m.primaryMat, goldMat: m.goldMat, scale: 0.94, handPos: [-0.21, 0.76, 0.18] });
  const scroll = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.24, 10), m.goldMat);
  scroll.rotation.z = Math.PI / 2 - 0.35;
  scroll.position.set(-0.22, 0.76, 0.18);
  g.add(scroll);

  const dotGeo = new THREE.OctahedronGeometry(0.036, 0);
  for (const [dx, dz] of [[0, 0.34], [0, -0.34], [0.34, 0], [-0.34, 0]]) {
    const d = new THREE.Mesh(dotGeo, m.goldMat);
    d.position.set(dx, 0.14, dz);
    g.add(d);
  }
  return { weaponPivot, headPivot };
}

function buildGeneral(g, m) {
  addBaseAssembly(g, 'std', m.accentMat, m.goldMat, m.primaryMat);
  addWarriorBody({ parent: g, y: 0.20, scale: 1.0, primaryMat: m.primaryMat, armorMat: m.armorMat, cloakMat: m.accentMat, goldMat: m.goldMat, accentMat: m.accentMat });
  const headPivot = addWarriorHead({ parent: g, y: 1.10, scale: 0.98, primaryMat: m.primaryMat, armorMat: m.armorMat, goldMat: m.goldMat, accentMat: m.accentMat, mode: 'plumed' });

  const sword = createShamshir(m.armorMat, m.goldMat, 1.02);
  const weaponPivot = addArmAndWeaponPivot(g, { x: 0.24, y: 0.94, z: 0.02, armorMat: m.armorMat, primaryMat: m.primaryMat, goldMat: m.goldMat, weapon: sword, weaponOffsetY: 0.04, rotX: 0.20, rotZ: -0.04, scale: 0.98 });

  addLeftShieldArm(g, { x: -0.24, y: 0.94, z: 0.02, armorMat: m.armorMat, primaryMat: m.primaryMat, goldMat: m.goldMat, scale: 0.96, handPos: [-0.20, 0.72, 0.15] });
  const sh = createQalqonShield(m.primaryMat, m.accentMat, m.goldMat, 1.0);
  sh.position.set(-0.22, 0.72, 0.15);
  sh.rotation.y = -0.18;
  g.add(sh);

  const gemGeo = new THREE.OctahedronGeometry(0.038, 0);
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const gem = new THREE.Mesh(gemGeo, m.accentMat);
      gem.position.set(sx * 0.25, 0.14, sz * 0.25);
      g.add(gem);
    }
  }
  return { weaponPivot, headPivot };
}

function buildRook(g, m) {
  addBaseAssembly(g, 'std', m.accentMat, m.goldMat, m.primaryMat);
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.275, 0.78, 8), m.primaryMat);
  shaft.position.y = 0.59;
  shaft.castShadow = true;
  shaft.receiveShadow = true;
  g.add(shaft);

  const archGeo = new THREE.BoxGeometry(0.12, 0.28, 0.045);
  for (const [dx, dz, ry] of [[0, 0.235, 0], [0, -0.235, 0], [0.235, 0, Math.PI / 2], [-0.235, 0, Math.PI / 2]]) {
    const a = new THREE.Mesh(archGeo, m.turquoiseMat);
    a.position.set(dx, 0.58, dz);
    a.rotation.y = ry;
    g.add(a);
  }
  // Old va orqa kesishgan oltin nayzalar
  for (const sz of [-1, 1]) {
    for (const sx of [-1, 1]) {
      const sp = createSpear(m.goldMat, m.armorMat, null, 0.70, false);
      sp.position.set(sx * 0.13, 0.26, sz * 0.24);
      sp.rotation.z = sx * 0.24;
      g.add(sp);
    }
  }

  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.24, 0.14, 8), m.goldMat);
  collar.position.y = 1.02;
  g.add(collar);
  const parapet = new THREE.Mesh(new THREE.CylinderGeometry(0.305, 0.295, 0.14, 8), m.primaryMat);
  parapet.position.y = 1.15;
  parapet.castShadow = true;
  g.add(parapet);
  const merlonGeo = new THREE.BoxGeometry(0.095, 0.12, 0.075);
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const mk = new THREE.Mesh(merlonGeo, m.primaryMat);
    mk.position.set(Math.sin(ang) * 0.258, 1.26, Math.cos(ang) * 0.258);
    mk.rotation.y = ang;
    g.add(mk);
  }
  const miniDome = new THREE.Mesh(ROOK_DOME_GEO, m.turquoiseMat);
  miniDome.position.y = 1.20;
  miniDome.castShadow = true;
  g.add(miniDome);
  const spire = new THREE.Mesh(new THREE.ConeGeometry(0.024, 0.14, 8), m.goldMat);
  spire.position.y = 1.50;
  g.add(spire);
  return null;
}

// =========================================================================
// OT — Anatomik Turon Arg'umog'i + Drapirovkalangan Zirh + Og'ir Suvoriy!
// =========================================================================
function buildKnight(g, m) {
  addBaseAssembly(g, 'std', m.accentMat, m.goldMat, m.primaryMat);

  // Anatomik tana: ko'krak + bel + yumaloq sag'ri
  const chest = new THREE.Mesh(new THREE.SphereGeometry(0.165, 14, 12), m.primaryMat);
  chest.scale.set(0.86, 0.92, 1.05);
  chest.position.set(0, 0.60, 0.12);
  chest.castShadow = true;
  g.add(chest);
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.142, 0.148, 0.30, 14), m.primaryMat);
  barrel.rotation.x = Math.PI / 2;
  barrel.position.set(0, 0.59, -0.02);
  barrel.castShadow = true;
  g.add(barrel);
  const croup = new THREE.Mesh(new THREE.SphereGeometry(0.158, 14, 12), m.primaryMat);
  croup.scale.set(0.88, 0.90, 1.08);
  croup.position.set(0, 0.60, -0.17);
  croup.castShadow = true;
  g.add(croup);

  // Egri drapirovkalangan ot zirhi (bargustvon — tekis kub emas!)
  const clothGeo = new THREE.CylinderGeometry(0.165, 0.195, 0.34, 14, 1, true, Math.PI * 0.15, Math.PI * 1.7);
  clothGeo.rotateX(Math.PI / 2);
  const clothMat = m.cloakMat.clone();
  clothMat.side = THREE.DoubleSide;
  const bargustvon = new THREE.Mesh(clothGeo, clothMat);
  bargustvon.position.set(0, 0.59, -0.02);
  g.add(bargustvon);
  const frontMedal = new THREE.Mesh(new THREE.OctahedronGeometry(0.055, 0), m.goldMat);
  frontMedal.scale.set(1, 1, 0.45);
  frontMedal.position.set(0, 0.56, 0.28);
  g.add(frontMedal);

  // 4 ta ikki bo'g'imli jonli oyoq (o'ng oldingi oyog'i shaxdam ko'tarilgan!)
  addArticulatedLeg(g, { x: -0.10, yTop: 0.54, z: 0.16, upperLen: 0.17, lowerLen: 0.17, rTop: 0.044, rMid: 0.032, rBot: 0.024, upperTiltX: 0.04, lowerTiltX: -0.04, bodyMat: m.primaryMat, hoofMat: m.goldMat });
  addArticulatedLeg(g, { x: 0.10, yTop: 0.56, z: 0.17, upperLen: 0.16, lowerLen: 0.15, rTop: 0.044, rMid: 0.032, rBot: 0.024, upperTiltX: -0.58, lowerTiltX: 0.85, bodyMat: m.primaryMat, hoofMat: m.goldMat });
  addArticulatedLeg(g, { x: -0.10, yTop: 0.54, z: -0.19, upperLen: 0.18, lowerLen: 0.17, rTop: 0.050, rMid: 0.033, rBot: 0.025, upperTiltX: 0.10, lowerTiltX: -0.14, bodyMat: m.primaryMat, hoofMat: m.goldMat });
  addArticulatedLeg(g, { x: 0.10, yTop: 0.54, z: -0.19, upperLen: 0.18, lowerLen: 0.17, rTop: 0.050, rMid: 0.033, rBot: 0.025, upperTiltX: -0.05, lowerTiltX: 0.08, bodyMat: m.primaryMat, hoofMat: m.goldMat });

  // Yoyilgan egri ot dumi
  const tail = new THREE.Mesh(HORSE_TAIL_GEO, m.goldMat);
  tail.castShadow = true;
  g.add(tail);

  // Nafis egik ot bo'yni + qayrilma yol + bosh + oltin chamfron sovuti
  const neck = new THREE.Mesh(HORSE_NECK_GEO, m.primaryMat);
  neck.castShadow = true;
  g.add(neck);
  const mane = new THREE.Mesh(HORSE_MANE_GEO, m.goldMat);
  mane.position.set(0, 0.56, 0.12);
  mane.rotation.x = 0.24;
  g.add(mane);

  const head = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.105, 0.25), m.primaryMat);
  head.position.set(0, 1.15, 0.36);
  head.rotation.x = 0.38;
  head.castShadow = true;
  g.add(head);
  const muzzle = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.052, 0.10, 10), m.primaryMat);
  muzzle.rotation.x = Math.PI / 2 + 0.38;
  muzzle.position.set(0, 1.09, 0.48);
  g.add(muzzle);
  const earGeo = new THREE.ConeGeometry(0.024, 0.095, 6);
  for (const sx of [-1, 1]) {
    const ear = new THREE.Mesh(earGeo, m.primaryMat);
    ear.position.set(sx * 0.042, 1.26, 0.29);
    ear.rotation.x = 0.15;
    g.add(ear);
  }
  // Oltin peshona sovuti (chamfron), ko'zlar, tugmachalar va tizgin
  const chamfron = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.035, 0.22), m.goldMat);
  chamfron.position.set(0, 1.19, 0.38);
  chamfron.rotation.x = 0.38;
  g.add(chamfron);
  for (const sx of [-1, 1]) {
    const hEye = new THREE.Mesh(MOUNT_EYE_GEO, FACE_BROW_MAT);
    hEye.position.set(sx * 0.054, 1.16, 0.37);
    g.add(hEye);
    const stud = new THREE.Mesh(MOUNT_STUD_GEO, m.goldMat);
    stud.position.set(sx * 0.058, 1.11, 0.43);
    g.add(stud);
  }
  for (const sx of [-1, 1]) {
    const rein = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.38, 6), m.goldMat);
    rein.position.set(sx * 0.075, 0.99, 0.18);
    rein.rotation.x = Math.PI / 2 - 0.55;
    rein.rotation.z = sx * -0.14;
    g.add(rein);
  }

  // Baland egar + zirehli chavandoz (Temuriy og'ir suvoriysi)
  const saddle = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.09, 0.26), m.accentMat);
  saddle.position.set(0, 0.74, -0.04);
  g.add(saddle);
  const cantle = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.06, 10, 1, false, Math.PI * 0.5, Math.PI), m.goldMat);
  cantle.position.set(0, 0.80, -0.16);
  g.add(cantle);

  // Chavandoz oyoqlari
  for (const sx of [-1, 1]) {
    const rLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.034, 0.28, 8), m.armorMat);
    rLeg.position.set(sx * 0.155, 0.61, 0.02);
    rLeg.rotation.z = sx * 0.18;
    g.add(rLeg);
  }

  const riderTorso = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.11, 0.34, 12), m.armorMat);
  riderTorso.position.set(0, 0.92, -0.05);
  riderTorso.castShadow = true;
  g.add(riderTorso);
  const rBelt = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.018, 6, 14), m.goldMat);
  rBelt.rotation.x = Math.PI / 2;
  rBelt.position.set(0, 0.84, -0.05);
  g.add(rBelt);
  // Orqadagi kichik yopinchiq
  const rCape = new THREE.Mesh(makePleatedCapeGeo(0.11, 0.18, 0.36, Math.PI * 0.72), clothMat);
  rCape.position.set(0, 0.86, -0.08);
  rCape.rotation.x = 0.28;
  g.add(rCape);

  const headPivot = addWarriorHead({ parent: g, y: 1.12, scale: 0.78, primaryMat: m.primaryMat, armorMat: m.armorMat, goldMat: m.goldMat, accentMat: m.accentMat, mode: 'plumed' });

  const sword = createShamshir(m.armorMat, m.goldMat, 0.84);
  const weaponPivot = addArmAndWeaponPivot(g, { x: 0.16, y: 1.00, z: -0.02, armorMat: m.armorMat, primaryMat: m.primaryMat, goldMat: m.goldMat, weapon: sword, weaponOffsetY: 0.03, rotX: 0.18, rotZ: -0.04, scale: 0.80 });
  addLeftShieldArm(g, { x: -0.16, y: 1.00, z: -0.02, armorMat: m.armorMat, primaryMat: m.primaryMat, goldMat: m.goldMat, scale: 0.78, handPos: [-0.15, 0.86, 0.08] });
  const sh = createQalqonShield(m.primaryMat, m.accentMat, m.goldMat, 0.72);
  sh.position.set(-0.18, 0.86, 0.08);
  sh.rotation.y = -0.24;
  g.add(sh);
  return { weaponPivot, headPivot };
}

function buildElephant(g, m) {
  addBaseAssembly(g, 'std', m.accentMat, m.goldMat, m.primaryMat);

  const body = new THREE.Mesh(new THREE.SphereGeometry(0.255, 18, 14), m.primaryMat);
  body.scale.set(0.96, 0.84, 1.18);
  body.position.set(0, 0.56, -0.02);
  body.castShadow = true;
  g.add(body);

  // Keng tovonli va oltin bilakuzukli 4 oyoq
  for (const [lx, lz] of [[-0.14, 0.14], [0.14, 0.14], [-0.14, -0.16], [0.14, -0.16]]) {
    addArticulatedLeg(g, { x: lx, yTop: 0.50, z: lz, upperLen: 0.16, lowerLen: 0.14, rTop: 0.072, rMid: 0.068, rBot: 0.076, bodyMat: m.primaryMat, hoofMat: m.goldMat, wideFoot: true });
  }

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.195, 16, 12), m.primaryMat);
  head.position.set(0, 0.78, 0.18);
  head.castShadow = true;
  g.add(head);

  // Peshonasida oltin-firuza qashqa sovuti va ko'zlari
  const qashqa = new THREE.Mesh(new THREE.OctahedronGeometry(0.065, 0), m.turquoiseMat);
  qashqa.scale.set(0.9, 1.1, 0.35);
  qashqa.position.set(0, 0.87, 0.35);
  g.add(qashqa);
  for (const sx of [-1, 1]) {
    const eEye = new THREE.Mesh(MOUNT_EYE_GEO, FACE_BROW_MAT);
    eEye.scale.setScalar(1.1);
    eEye.position.set(sx * 0.135, 0.82, 0.31);
    g.add(eEye);
    const eStud = new THREE.Mesh(MOUNT_STUD_GEO, m.goldMat);
    eStud.position.set(sx * 0.145, 0.77, 0.28);
    g.add(eStud);
  }

  const earGeo = new THREE.CylinderGeometry(0.15, 0.13, 0.036, 14);
  for (const sx of [-1, 1]) {
    const ear = new THREE.Mesh(earGeo, m.primaryMat);
    ear.position.set(sx * 0.21, 0.78, 0.11);
    ear.rotation.z = Math.PI / 2 - sx * 0.22;
    ear.rotation.y = sx * -0.45;
    g.add(ear);
  }

  const trunk = new THREE.Mesh(ELEPHANT_TRUNK_GEO, m.primaryMat);
  trunk.position.y = -0.04;
  trunk.castShadow = true;
  g.add(trunk);

  for (const sx of [-1, 1]) {
    const tusk = new THREE.Mesh(ELEPHANT_TUSK_GEO, m.goldMat);
    tusk.position.set(sx * 0.105, 0.68, 0.22);
    tusk.rotation.y = sx * 0.18;
    g.add(tusk);
  }

  // Egri drapirovkalangan zirehli gilam (cube emas!)
  const clothGeo = new THREE.CylinderGeometry(0.24, 0.27, 0.36, 16, 1, true, Math.PI * 0.12, Math.PI * 1.76);
  clothGeo.rotateX(Math.PI / 2);
  const cMat = m.cloakMat.clone();
  cMat.side = THREE.DoubleSide;
  const blanket = new THREE.Mesh(clothGeo, cMat);
  blanket.position.set(0, 0.60, -0.04);
  g.add(blanket);

  // Kungurali Havdaj minorasi + 4 oltin ustuncha
  const turret = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.175, 0.22, 8), m.accentMat);
  turret.position.set(0, 0.86, -0.06);
  turret.castShadow = true;
  g.add(turret);
  for (const [tx, tz] of [[-0.13, 0.06], [0.13, 0.06], [-0.13, -0.18], [0.13, -0.18]]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.018, 0.14, 6), m.goldMat);
    post.position.set(tx, 1.01, tz);
    g.add(post);
  }
  const tRim = new THREE.Mesh(new THREE.TorusGeometry(0.195, 0.02, 8, 16), m.goldMat);
  tRim.rotation.x = Math.PI / 2;
  tRim.position.set(0, 0.97, -0.06);
  g.add(tRim);

  const headPivot = addWarriorHead({ parent: g, y: 1.00, scale: 0.72, primaryMat: m.primaryMat, armorMat: m.armorMat, goldMat: m.goldMat, accentMat: m.accentMat, mode: 'helmet' });
  const sp = createSpear(m.goldMat, m.armorMat, null, 0.72, false);
  const weaponPivot = addArmAndWeaponPivot(g, { x: 0.13, y: 0.96, z: -0.04, armorMat: m.armorMat, primaryMat: m.primaryMat, goldMat: m.goldMat, weapon: sp, weaponOffsetY: -0.16, rotX: 0.14, rotZ: -0.04, scale: 0.66 });
  return { weaponPivot, headPivot };
}

function buildCamel(g, m) {
  addBaseAssembly(g, 'std', m.accentMat, m.goldMat, m.primaryMat);

  const chest = new THREE.Mesh(new THREE.SphereGeometry(0.165, 14, 12), m.primaryMat);
  chest.scale.set(0.84, 0.88, 1.02);
  chest.position.set(0, 0.68, 0.10);
  chest.castShadow = true;
  g.add(chest);
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.145, 0.28, 14), m.primaryMat);
  barrel.rotation.x = Math.PI / 2;
  barrel.position.set(0, 0.68, -0.04);
  g.add(barrel);
  const rear = new THREE.Mesh(new THREE.SphereGeometry(0.15, 14, 12), m.primaryMat);
  rear.scale.set(0.82, 0.86, 1.0);
  rear.position.set(0, 0.66, -0.18);
  g.add(rear);

  // 2 bo'g'imli egik tuya oyoqlari
  addArticulatedLeg(g, { x: -0.11, yTop: 0.62, z: 0.13, upperLen: 0.21, lowerLen: 0.20, rTop: 0.040, rMid: 0.032, rBot: 0.034, upperTiltX: 0.05, lowerTiltX: -0.05, bodyMat: m.primaryMat, hoofMat: m.goldMat, wideFoot: true });
  addArticulatedLeg(g, { x: 0.11, yTop: 0.62, z: 0.13, upperLen: 0.21, lowerLen: 0.20, rTop: 0.040, rMid: 0.032, rBot: 0.034, upperTiltX: 0.05, lowerTiltX: -0.05, bodyMat: m.primaryMat, hoofMat: m.goldMat, wideFoot: true });
  addArticulatedLeg(g, { x: -0.11, yTop: 0.60, z: -0.19, upperLen: 0.22, lowerLen: 0.19, rTop: 0.044, rMid: 0.030, rBot: 0.034, upperTiltX: 0.18, lowerTiltX: -0.22, bodyMat: m.primaryMat, hoofMat: m.goldMat, wideFoot: true });
  addArticulatedLeg(g, { x: 0.11, yTop: 0.60, z: -0.19, upperLen: 0.22, lowerLen: 0.19, rTop: 0.044, rMid: 0.030, rBot: 0.034, upperTiltX: 0.18, lowerTiltX: -0.22, bodyMat: m.primaryMat, hoofMat: m.goldMat, wideFoot: true });

  // Drapirovkalangan gilam-yopinchiq (jul)
  const julGeo = new THREE.CylinderGeometry(0.165, 0.195, 0.30, 14, 1, true, Math.PI * 0.14, Math.PI * 1.72);
  julGeo.rotateX(Math.PI / 2);
  const jMat = m.accentMat.clone();
  jMat.side = THREE.DoubleSide;
  const jul = new THREE.Mesh(julGeo, jMat);
  jul.position.set(0, 0.69, -0.03);
  g.add(jul);

  for (const hz of [-0.14, 0.08]) {
    const hump = new THREE.Mesh(new THREE.SphereGeometry(0.12, 14, 10), m.primaryMat);
    hump.scale.set(0.85, 1.25, 0.92);
    hump.position.set(0, 0.88, hz);
    g.add(hump);
  }

  const neck = new THREE.Mesh(CAMEL_NECK_GEO, m.primaryMat);
  neck.castShadow = true;
  g.add(neck);
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.092, 0.21), m.primaryMat);
  head.position.set(0, 1.26, 0.41);
  head.rotation.x = 0.08;
  g.add(head);
  const halter = new THREE.Mesh(new THREE.TorusGeometry(0.058, 0.012, 6, 12), m.goldMat);
  halter.position.set(0, 1.25, 0.47);
  g.add(halter);
  for (const sx of [-1, 1]) {
    const cEye = new THREE.Mesh(MOUNT_EYE_GEO, FACE_BROW_MAT);
    cEye.scale.setScalar(0.9);
    cEye.position.set(sx * 0.052, 1.275, 0.43);
    g.add(cEye);
    const cStud = new THREE.Mesh(MOUNT_STUD_GEO, m.goldMat);
    cStud.scale.setScalar(0.85);
    cStud.position.set(sx * 0.056, 1.24, 0.46);
    g.add(cStud);
  }

  // Sahro suvoriysi (tuya egarida)
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.115, 0.28, 10), m.cloakMat);
  torso.position.set(0, 0.98, -0.03);
  torso.castShadow = true;
  g.add(torso);
  const headPivot = addWarriorHead({ parent: g, y: 1.14, scale: 0.68, primaryMat: m.primaryMat, armorMat: m.armorMat, goldMat: m.goldMat, accentMat: m.accentMat, mode: 'turban', turquoiseMat: m.turquoiseMat });
  const bow = new THREE.Mesh(BOW_GEO, m.goldMat);
  bow.position.set(-0.12, 1.00, -0.10);
  bow.rotation.y = 0.5;
  g.add(bow);
  const sp = createSpear(m.goldMat, m.armorMat, null, 0.95, false);
  const weaponPivot = addArmAndWeaponPivot(g, { x: 0.12, y: 1.06, z: -0.02, armorMat: m.armorMat, primaryMat: m.primaryMat, goldMat: m.goldMat, weapon: sp, weaponOffsetY: -0.34, rotX: 0.12, rotZ: -0.04, scale: 0.68 });
  return { weaponPivot, headPivot };
}

function buildGiraffe(g, m) {
  addBaseAssembly(g, 'std', m.accentMat, m.goldMat, m.primaryMat);

  // Qiya yelkali haqiqiy Zarofa anatomiyasi (old yelka balandroq!)
  const frontShoulder = new THREE.Mesh(new THREE.SphereGeometry(0.155, 14, 12), m.primaryMat);
  frontShoulder.scale.set(0.86, 1.02, 1.0);
  frontShoulder.position.set(0, 0.74, 0.08);
  frontShoulder.castShadow = true;
  g.add(frontShoulder);
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.125, 0.28, 12), m.primaryMat);
  torso.rotation.x = Math.PI / 2 - 0.24;
  torso.position.set(0, 0.70, -0.05);
  g.add(torso);
  const rear = new THREE.Mesh(new THREE.SphereGeometry(0.132, 12, 10), m.primaryMat);
  rear.position.set(0, 0.65, -0.17);
  g.add(rear);

  // 2 bo'g'imli nafis uzun oyoqlar
  addArticulatedLeg(g, { x: -0.10, yTop: 0.68, z: 0.11, upperLen: 0.24, lowerLen: 0.23, rTop: 0.036, rMid: 0.025, rBot: 0.020, bodyMat: m.primaryMat, hoofMat: m.goldMat });
  addArticulatedLeg(g, { x: 0.10, yTop: 0.68, z: 0.11, upperLen: 0.24, lowerLen: 0.23, rTop: 0.036, rMid: 0.025, rBot: 0.020, bodyMat: m.primaryMat, hoofMat: m.goldMat });
  addArticulatedLeg(g, { x: -0.095, yTop: 0.62, z: -0.17, upperLen: 0.21, lowerLen: 0.20, rTop: 0.038, rMid: 0.024, rBot: 0.020, upperTiltX: 0.14, lowerTiltX: -0.16, bodyMat: m.primaryMat, hoofMat: m.goldMat });
  addArticulatedLeg(g, { x: 0.095, yTop: 0.62, z: -0.17, upperLen: 0.21, lowerLen: 0.20, rTop: 0.038, rMid: 0.024, rBot: 0.020, upperTiltX: 0.14, lowerTiltX: -0.16, bodyMat: m.primaryMat, hoofMat: m.goldMat });

  // Drapirovkalangan nefrit-zumrad yopinchiq + oltin egar-toj
  const clothGeo = new THREE.CylinderGeometry(0.155, 0.175, 0.26, 12, 1, true, Math.PI * 0.16, Math.PI * 1.68);
  clothGeo.rotateX(Math.PI / 2 - 0.22);
  const cMat = m.accentMat.clone();
  cMat.side = THREE.DoubleSide;
  const cloth = new THREE.Mesh(clothGeo, cMat);
  cloth.position.set(0, 0.72, -0.05);
  g.add(cloth);
  const saddle = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.08, 0.18), m.goldMat);
  saddle.position.set(0, 0.85, -0.04);
  g.add(saddle);

  const neck = new THREE.Mesh(GIRAFFE_NECK_GEO, m.primaryMat);
  neck.castShadow = true;
  g.add(neck);
  const head = new THREE.Mesh(new THREE.ConeGeometry(0.068, 0.22, 10), m.primaryMat);
  head.rotation.x = Math.PI / 2 + 0.12;
  head.position.set(0, 1.67, 0.29);
  g.add(head);
  for (const sx of [-1, 1]) {
    const gEye = new THREE.Mesh(MOUNT_EYE_GEO, FACE_BROW_MAT);
    gEye.scale.setScalar(0.85);
    gEye.position.set(sx * 0.048, 1.685, 0.27);
    g.add(gEye);
  }
  // Bo'yin va yelkasidagi 5 ta oltin-bronza Zarofa naqsh medalyonlari
  const spotGeo = new THREE.OctahedronGeometry(0.032, 0);
  for (const [spX, spY, spZ] of [
    [0.065, 1.12, 0.13],
    [-0.062, 1.32, 0.17],
    [0.058, 1.44, 0.20],
    [0.125, 0.78, 0.08],
    [-0.125, 0.74, 0.06]
  ]) {
    const spot = new THREE.Mesh(spotGeo, m.goldMat);
    spot.scale.set(0.48, 1.15, 0.92);
    spot.position.set(spX, spY, spZ);
    g.add(spot);
  }

  const hornGeo = new THREE.CylinderGeometry(0.013, 0.017, 0.12, 6);
  for (const sx of [-1, 1]) {
    const h = new THREE.Mesh(hornGeo, m.goldMat);
    h.position.set(sx * 0.032, 1.76, 0.22);
    h.rotation.z = sx * -0.12;
    g.add(h);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), m.accentMat);
    tip.position.set(sx * 0.04, 1.82, 0.22);
    g.add(tip);
  }
  for (const [ny, nz] of [[0.98, 0.09], [1.24, 0.15], [1.50, 0.20]]) {
    const r = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.014, 8, 14), m.goldMat);
    r.rotation.x = Math.PI / 2 - 0.18;
    r.position.set(0, ny, nz);
    g.add(r);
  }
  return null;
}

// =========================================================================
// DABBOBA — Qo'sh tabaqali orqa qal'a eshigi, temir kamarlar, oltin mixchalar
// va 4 ta spitsali bronza g'ildirak!
// =========================================================================
function buildDabbaba(g, m) {
  addBaseAssembly(g, 'low', m.accentMat, m.goldMat, m.primaryMat);

  // 4 ta spitsali bronza g'ildirak
  for (const [wx, wz] of [[-0.27, 0.18], [0.27, 0.18], [-0.27, -0.18], [0.27, -0.18]]) {
    const wh = createSpokedWheel(m.goldMat, m.armorMat);
    wh.position.set(wx, 0.30, wz);
    g.add(wh);
  }

  // Qiya tomli mat qamal korpusi
  const hull = new THREE.Mesh(DABBABA_HULL_GEO, m.armorMat);
  hull.position.set(0, 0.32, 0);
  hull.castShadow = true;
  hull.receiveShadow = true;
  g.add(hull);

  // Yon va orqa temir kamarlar + mixchalar (rivets)
  for (const sx of [-1, 1]) {
    const sideBand = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.18, 0.44), m.accentMat);
    sideBand.position.set(sx * 0.255, 0.46, 0);
    g.add(sideBand);
  }
  // 4 burchakli oltin-bronza ustunlar
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const strut = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.28, 0.048), m.goldMat);
      strut.position.set(sx * 0.23, 0.46, sz * 0.30);
      g.add(strut);
    }
  }
  // ORQA QAL'A ESHIGI (O'yinchi ko'rinishida tekis plastina o'rniga boy detal!)
  const rearDoor = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.24, 0.032), m.primaryMat);
  rearDoor.position.set(0, 0.44, -0.325);
  g.add(rearDoor);
  const doorSeam = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.25, 0.038), m.goldMat);
  doorSeam.position.set(0, 0.44, -0.328);
  g.add(doorSeam);
  for (const by of [0.38, 0.50]) {
    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.028, 0.040), m.goldMat);
    strap.position.set(0, by, -0.326);
    g.add(strap);
  }
  const rivetGeo = new THREE.SphereGeometry(0.015, 6, 6);
  for (const rx of [-0.14, -0.06, 0.06, 0.14]) {
    for (const ry of [0.38, 0.50]) {
      const rv = new THREE.Mesh(rivetGeo, m.goldMat);
      rv.position.set(rx, ry, -0.346);
      g.add(rv);
    }
  }

  // Qiya tom plankalari
  const roofTrim = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.045, 0.40), m.goldMat);
  roofTrim.position.set(0, 0.74, 0);
  g.add(roofTrim);
  for (const rz of [-0.12, 0.0, 0.12]) {
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.018, 0.022), m.accentMat);
    rib.position.set(0, 0.768, rz);
    g.add(rib);
  }

  // Yuqori lyuk + dubulg'ali Temuriy muhandis-jangchi
  const hatch = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.175, 0.10, 8), m.primaryMat);
  hatch.position.set(0, 0.80, -0.04);
  g.add(hatch);
  const headPivot = addWarriorHead({ parent: g, y: 0.90, scale: 0.70, primaryMat: m.primaryMat, armorMat: m.armorMat, goldMat: m.goldMat, accentMat: m.accentMat, mode: 'helmet' });

  // Oldinga chiqib turgan oltin qo'chqorboshli qamal tarani
  const ram = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.066, 0.44, 10), m.goldMat);
  ram.rotation.x = Math.PI / 2;
  ram.position.set(0, 0.48, 0.26);
  ram.castShadow = true;
  g.add(ram);
  const ramHead = new THREE.Mesh(new THREE.ConeGeometry(0.080, 0.15, 8), m.accentMat);
  ramHead.rotation.x = Math.PI / 2;
  ramHead.position.set(0, 0.48, 0.50);
  g.add(ramHead);
  return { weaponPivot: null, headPivot };
}

function buildPicket(g, m) {
  addBaseAssembly(g, 'std', m.accentMat, m.goldMat, m.primaryMat);
  addWarriorBody({ parent: g, y: 0.20, scale: 0.94, primaryMat: m.primaryMat, armorMat: m.armorMat, cloakMat: m.accentMat, goldMat: m.goldMat, accentMat: m.accentMat });
  const headPivot = addWarriorHead({ parent: g, y: 1.04, scale: 0.92, primaryMat: m.primaryMat, armorMat: m.armorMat, goldMat: m.goldMat, accentMat: m.accentMat, mode: 'helmet' });

  // Orqada o'qdon (sadoq) + egri kompozit kamon
  const quiver = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.036, 0.30, 8), m.goldMat);
  quiver.position.set(0.08, 0.78, -0.22);
  quiver.rotation.z = -0.34;
  g.add(quiver);
  const bow = new THREE.Mesh(BOW_GEO, m.goldMat);
  bow.position.set(-0.14, 0.78, -0.22);
  bow.rotation.y = 0.65;
  g.add(bow);

  const flagSpear = createSpear(m.goldMat, m.armorMat, m.accentMat, 1.38, true);
  const weaponPivot = addArmAndWeaponPivot(g, { x: 0.23, y: 0.88, z: 0.02, armorMat: m.armorMat, primaryMat: m.primaryMat, goldMat: m.goldMat, weapon: flagSpear, weaponOffsetY: -0.52, rotX: 0.04, rotZ: -0.04, scale: 0.92 });

  addLeftShieldArm(g, { x: -0.22, y: 0.88, z: 0.02, armorMat: m.armorMat, primaryMat: m.primaryMat, goldMat: m.goldMat, scale: 0.90, handPos: [-0.19, 0.70, 0.14] });
  const sh = createQalqonShield(m.primaryMat, m.accentMat, m.goldMat, 0.90);
  sh.position.set(-0.21, 0.70, 0.14);
  sh.rotation.y = -0.18;
  g.add(sh);
  return { weaponPivot, headPivot };
}

function buildPawn(g, m) {
  addBaseAssembly(g, 'pawn', m.accentMat, m.goldMat, m.primaryMat);
  addWarriorBody({ parent: g, y: 0.17, scale: 0.92, primaryMat: m.primaryMat, armorMat: m.armorMat, cloakMat: m.cloakMat, goldMat: m.goldMat, accentMat: m.accentMat, isPawn: true, withCape: false });
  const headPivot = addWarriorHead({ parent: g, y: 0.86, scale: 0.82, primaryMat: m.primaryMat, armorMat: m.armorMat, goldMat: m.goldMat, accentMat: m.accentMat, mode: 'helmet' });

  const sp = createSpear(m.goldMat, m.armorMat, null, 0.92, false);
  const weaponPivot = addArmAndWeaponPivot(g, { x: 0.18, y: 0.72, z: 0.02, armorMat: m.armorMat, primaryMat: m.primaryMat, goldMat: m.goldMat, weapon: sp, weaponOffsetY: -0.42, rotX: 0.05, rotZ: -0.04, scale: 0.84 });

  addLeftShieldArm(g, { x: -0.18, y: 0.72, z: 0.02, armorMat: m.armorMat, primaryMat: m.primaryMat, goldMat: m.goldMat, scale: 0.82, handPos: [-0.16, 0.60, 0.14] });
  const sh = createQalqonShield(m.primaryMat, m.accentMat, m.goldMat, 0.86);
  sh.position.set(-0.18, 0.60, 0.14);
  sh.rotation.y = -0.18;
  g.add(sh);
  return { weaponPivot, headPivot };
}

// =========================================================================
// Asosiy Fabrika Funksiya
// =========================================================================
export function createTamerlanePieceMesh({
  type,
  primaryMat,
  armorMat,
  cloakMat,
  goldMat,
  steelMat,
  accentMat,
  turquoiseMat,
  contactShadowTex
}) {
  const root = new THREE.Group();

  const shMat = new THREE.MeshBasicMaterial({
    map: contactShadowTex,
    transparent: true,
    depthWrite: false
  });
  const shMesh = new THREE.Mesh(SHADOW_DISC_GEO, shMat);
  shMesh.position.y = 0.010;
  shMesh.raycast = () => {};
  root.add(shMesh);

  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const mats = {
    primaryMat,
    armorMat: armorMat || steelMat,
    cloakMat: cloakMat || primaryMat,
    goldMat,
    accentMat,
    turquoiseMat
  };

  let buildRes = null;
  switch (type) {
    case 'king':     buildRes = buildKing(bodyGroup, mats); break;
    case 'prince':   buildRes = buildPrince(bodyGroup, mats); break;
    case 'vizir':    buildRes = buildVizir(bodyGroup, mats); break;
    case 'general':  buildRes = buildGeneral(bodyGroup, mats); break;
    case 'rook':     buildRes = buildRook(bodyGroup, mats); break;
    case 'knight':   buildRes = buildKnight(bodyGroup, mats); break;
    case 'elephant': buildRes = buildElephant(bodyGroup, mats); break;
    case 'camel':    buildRes = buildCamel(bodyGroup, mats); break;
    case 'giraffe':  buildRes = buildGiraffe(bodyGroup, mats); break;
    case 'dabbaba':  buildRes = buildDabbaba(bodyGroup, mats); break;
    case 'picket':   buildRes = buildPicket(bodyGroup, mats); break;
    case 'pawn':
    default:         buildRes = buildPawn(bodyGroup, mats); break;
  }

  const weaponPivot = buildRes && typeof buildRes === 'object' && 'weaponPivot' in buildRes ? buildRes.weaponPivot : buildRes;
  const headPivot = buildRes && typeof buildRes === 'object' && 'headPivot' in buildRes ? buildRes.headPivot : null;

  return { root, bodyGroup, weaponPivot, headPivot };
}

// =========================================================================
// Protsedurali Animatsiyalar (Jonli nafas + tebranish + bosh burilishi + zarba)
// =========================================================================
export function updatePieceProceduralAnim(piece, dt, elapsedTotal) {
  if (!piece || !piece.bodyGroup || !piece.animState) return;
  const st = piece.animState;
  if (st.paused) return;

  st.time += dt;
  const bg = piece.bodyGroup;
  const wp = piece.weaponPivot;
  const hp = piece.headPivot;

  if (st.mode === 'idle') {
    const ph = st.phase || 0;
    const breath = Math.sin(elapsedTotal * 1.45 + ph);
    const sway = Math.sin(elapsedTotal * 0.92 + ph * 1.37);
    const nod = Math.sin(elapsedTotal * 0.68 + ph * 2.1);
    bg.position.set(0, 0, 0);
    bg.rotation.set(breath * 0.014, 0, sway * 0.022);
    bg.scale.set(1, 1 + breath * 0.012, 1);
    if (wp) {
      wp.rotation.x = breath * 0.055 + sway * 0.018;
      wp.rotation.z = sway * 0.028;
    }
    if (hp) {
      hp.rotation.y = nod * 0.085;
      hp.rotation.x = breath * 0.022;
    }
  } else if (st.mode === 'move') {
    const t = st.time;
    const bob = Math.abs(Math.sin(t * 7.2)) * 0.032;
    bg.position.set(0, bob, 0);
    bg.rotation.set(0.09, 0, Math.sin(t * 7.2) * 0.022);
    bg.scale.set(1, 1, 1);
    if (wp) {
      wp.rotation.x = 0.08 + Math.sin(t * 7.2) * 0.11;
      wp.rotation.z = 0;
    }
    if (hp) {
      hp.rotation.set(0.04, 0, 0);
    }
  } else if (st.mode === 'attack') {
    const t = st.time;
    if (t < 0.34) {
      const u = t / 0.34;
      const e = u * u;
      bg.position.set(0, e * 0.05, -e * 0.13);
      bg.rotation.set(-e * 0.22, 0, 0);
      if (wp) { wp.rotation.x = -e * 0.72; wp.rotation.z = 0; }
      if (hp) hp.rotation.set(-e * 0.10, 0, 0);
    } else if (t < 0.62) {
      const u = (t - 0.34) / 0.28;
      const e = 1 - Math.pow(1 - u, 3);
      bg.position.set(0, 0.05 * (1 - e), -0.13 + e * 0.42);
      bg.rotation.set(-0.22 + e * 0.48, 0, 0);
      if (wp) { wp.rotation.x = -0.72 + e * 1.56; wp.rotation.z = 0; }
      if (hp) hp.rotation.set(0.12 * e, 0, 0);
    } else {
      const u = Math.min(1, (t - 0.62) / 0.38);
      bg.position.set(0, 0, 0.29 * (1 - u));
      bg.rotation.set(0.26 * (1 - u), 0, 0);
      if (wp) { wp.rotation.x = 0.84 * (1 - u); wp.rotation.z = 0; }
      if (hp) hp.rotation.set(0.12 * (1 - u), 0, 0);
    }
    bg.scale.set(1, 1, 1);
  }
}
