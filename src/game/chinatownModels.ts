/**
 * GTA IV Inspired PBR Visual Style & Articulated 3D Model Factory
 * - Calibrated PBR MeshStandardMaterial & MeshPhysicalMaterial (clearcoat vehicles, weathered urban stone/brick, realistic skin & fabric)
 * - High-detail articulated characters (Tony, Syndicate Enforcers, Police, Soldiers, Divers, Rival Gangs, Clerks, Cashiers, Pilots, Civilians)
 * - Equipped Firearm + Gleaming Melee Knife meshes on characters
 * - Sculpted multi-part sports cars, SUVs/4x4s, traffic fleet, Dive Boats, Gunboats, Speedboats, Yachts, and Military/Smuggler Planes
 * - 22 distinct enterable cutaway 3D interiors (17 Miami/Havana + 5 new Side Businesses & Fort Biscayne Command Bunker)
 * - Fort Biscayne Watchtower, Underwater Reef Coral, Shipwrecks & Marine Fauna rigs
 */

import * as THREE from 'three';
import { InteriorId, MocapPoseCue } from './types';
import { ProceduralTexturePack } from './proceduralTextures';

const _shadowGeo = new THREE.CircleGeometry(0.62, 16);
_shadowGeo.rotateX(-Math.PI / 2);
const _shadowMat = new THREE.MeshBasicMaterial({
  color: 0x04050a,
  transparent: true,
  opacity: 0.44,
  depthWrite: false,
});

let _legacyGradient: THREE.DataTexture | null = null;
export function getToonGradient(): THREE.DataTexture {
  if (_legacyGradient) return _legacyGradient;
  const colors = new Uint8Array([46, 94, 146, 194, 226]);
  const tex = new THREE.DataTexture(colors, 5, 1, THREE.RedFormat);
  tex.needsUpdate = true;
  _legacyGradient = tex;
  return tex;
}

/**
 * Legacy compatibility shim: PBR realism replaces comic ink outlines.
 */
export function addComicInkOutline(mesh: THREE.Mesh, _thickness = 1.06): THREE.Mesh {
  return mesh;
}

export type CharacterRole =
  | 'tony'
  | 'syndicate'
  | 'bodyguard'
  | 'politician'
  | 'cop'
  | 'soldier'
  | 'diver'
  | 'cartel'
  | 'neon_gang'
  | 'dock_gang'
  | 'civilian'
  | 'dancer'
  | 'nightlife'
  | 'banker'
  | 'clerk'
  | 'salesman'
  | 'cashier'
  | 'pilot'
  | 'guard'
  | 'beach_bikini'
  | 'beach_trunks'
  | 'maid'
  | 'prisoner'
  | 'football_player'
  | 'bartender'
  | 'jockey'
  | 'companion';

export interface ArticulatedCharacter {
  group: THREE.Group;
  torsoGroup: THREE.Group;
  headGroup: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftElbow: THREE.Group;
  rightElbow: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  leftKnee: THREE.Group;
  rightKnee: THREE.Group;
  torsoMat: THREE.MeshPhysicalMaterial;
  legMat: THREE.MeshStandardMaterial;
  shirtMat: THREE.MeshStandardMaterial;
  gunMesh: THREE.Group;
  knifeMesh: THREE.Group;
  muzzleFlash: THREE.Mesh;
  walkPhase: number;
}

export function createArticulatedCharacter(
  role: CharacterRole,
  castShadow: boolean,
  customShirtHex?: number,
  textures?: ProceduralTexturePack,
  variantTag?: string
): ArticulatedCharacter {
  const group = new THREE.Group();

  const shadow = new THREE.Mesh(_shadowGeo, _shadowMat);
  shadow.position.y = 0.03;
  group.add(shadow);

  let jacketHex = 0xf1f5f9;
  let pantsHex = 0xe2e8f0;
  let shirtHex = 0xd90429;
  let skinHex = 0xdba07a;
  let hairHex = 0x171717;
  let shoeHex = 0x111827;
  let irisHex = 0x3b2316;
  let lipHex = 0xa85552;
  let fabricRough = 0.74;

  if (role === 'syndicate') {
    jacketHex = 0xa21caf;
    pantsHex = 0x1e1b4b;
    shirtHex = 0xfef08a;
    skinHex = 0xd99e7a;
    hairHex = 0x18181b;
    shoeHex = 0x18181b;
  } else if (role === 'bodyguard') {
    jacketHex = customShirtHex ?? 0x111827;
    pantsHex = 0x09090b;
    shirtHex = 0xf8fafc;
    skinHex = 0xd49674;
    hairHex = 0x171717;
  } else if (role === 'politician') {
    jacketHex = customShirtHex ?? 0x1e3a8a;
    pantsHex = 0x0f172a;
    shirtHex = 0xffffff;
    skinHex = 0xe0ac8b;
    hairHex = 0x64748b;
  } else if (role === 'cop') {
    jacketHex = 0x1e3a8a;
    pantsHex = 0x0f172a;
    shirtHex = 0x60a5fa;
    skinHex = 0xdba582;
    hairHex = 0x262626;
  } else if (role === 'soldier') {
    jacketHex = 0x3f4d28;
    pantsHex = 0x2f3a1e;
    shirtHex = 0x1c2114;
    skinHex = 0xd29470;
    hairHex = 0x1c1917;
    shoeHex = 0x262018;
    fabricRough = 0.84;
  } else if (role === 'diver') {
    jacketHex = 0x0f172a;
    pantsHex = 0x0f172a;
    shirtHex = 0x06b6d4;
    skinHex = 0xdba07c;
    hairHex = 0x1e293b;
    fabricRough = 0.48;
  } else if (role === 'guard') {
    jacketHex = 0x0f172a;
    pantsHex = 0x09090b;
    shirtHex = 0x38bdf8;
    skinHex = 0xdba07c;
    hairHex = 0x171717;
  } else if (role === 'cartel') {
    jacketHex = 0x7f1d1d;
    pantsHex = 0x18181b;
    shirtHex = 0xfbbf24;
    skinHex = 0xcf8e66;
    hairHex = 0x111111;
  } else if (role === 'neon_gang') {
    jacketHex = 0x0e7490;
    pantsHex = 0x0f172a;
    shirtHex = 0xf472b6;
    skinHex = 0xdca07c;
    hairHex = 0x1f2937;
  } else if (role === 'dock_gang') {
    jacketHex = 0x065f46;
    pantsHex = 0x1e293b;
    shirtHex = 0xf59e0b;
    skinHex = 0xc98b63;
    hairHex = 0x292524;
  } else if (role === 'dancer' || role === 'nightlife') {
    jacketHex = customShirtHex ?? (role === 'dancer' ? 0xdb2777 : 0x9333ea);
    pantsHex = role === 'dancer' ? 0x9d174d : 0x3b0764;
    shirtHex = 0xfef08a;
    skinHex = 0xdca583;
    hairHex = role === 'dancer' ? 0x2a1408 : 0x1e1b4b;
    shoeHex = role === 'dancer' ? 0xbe185d : 0x581c87;
    lipHex = 0xbe123c;
  } else if (role === 'banker' || role === 'salesman') {
    jacketHex = role === 'salesman' ? 0x0284c7 : 0x1e293b;
    pantsHex = 0x0f172a;
    shirtHex = 0xf8fafc;
    skinHex = 0xdba07c;
    hairHex = 0x475569;
  } else if (role === 'clerk') {
    jacketHex = 0x3f6212;
    pantsHex = 0x1c1917;
    shirtHex = 0xd97706;
    skinHex = 0xdba07c;
    hairHex = 0x292524;
  } else if (role === 'cashier') {
    jacketHex = customShirtHex ?? 0xe11d48;
    pantsHex = 0x1e293b;
    shirtHex = 0xfef08a;
    skinHex = 0xe0ac88;
    hairHex = 0x3b2316;
  } else if (role === 'pilot') {
    jacketHex = 0x475569;
    pantsHex = 0x0f172a;
    shirtHex = 0xf8fafc;
    skinHex = 0xdba07c;
    hairHex = 0x1e293b;
  } else if (role === 'civilian') {
    jacketHex = customShirtHex ?? 0x0891b2;
    pantsHex = 0xd6d3d1;
    shirtHex = 0xf8fafc;
    skinHex = 0xdba07c;
    hairHex = 0x3b2316;
  } else if (role === 'beach_bikini') {
    jacketHex = customShirtHex ?? 0xf43f5e;
    pantsHex = customShirtHex ?? 0x06b6d4;
    shirtHex = customShirtHex ?? 0xf43f5e;
    skinHex = 0xdca47e;
    hairHex = [0xfacc15, 0x3b2316, 0x171717, 0x9a3412][(customShirtHex ?? 0) % 4];
    shoeHex = 0xf43f5e;
    lipHex = 0xd9467a;
    fabricRough = 0.42;
  } else if (role === 'beach_trunks') {
    skinHex = 0xd4966e;
    jacketHex = skinHex;
    pantsHex = customShirtHex ?? 0x06b6d4;
    shirtHex = skinHex;
    hairHex = 0x262626;
    shoeHex = 0x1f2937;
    fabricRough = 0.56;
  } else if (role === 'maid') {
    jacketHex = 0x111827;
    pantsHex = 0x111827;
    shirtHex = 0xf8fafc;
    skinHex = 0xe0aa86;
    hairHex = 0x292524;
    shoeHex = 0x09090b;
    lipHex = 0xbe123c;
    fabricRough = 0.7;
  } else if (role === 'prisoner') {
    jacketHex = 0xf97316;
    pantsHex = 0xea580c;
    shirtHex = 0xfef3c7;
    skinHex = 0xd49674;
    hairHex = 0x18181b;
    fabricRough = 0.82;
  } else if (role === 'football_player') {
    jacketHex = customShirtHex ?? 0x0d9488;
    pantsHex = 0xf8fafc;
    shirtHex = 0xf97316;
    skinHex = 0xd29470;
    hairHex = 0x111827;
    shoeHex = 0x0f172a;
    fabricRough = 0.48;
  } else if (role === 'bartender') {
    jacketHex = 0x1f2937;
    pantsHex = 0x0f172a;
    shirtHex = 0xf8fafc;
    skinHex = 0xdba07c;
    hairHex = 0x292524;
  } else if (role === 'jockey') {
    jacketHex = customShirtHex ?? 0xff2a85;
    pantsHex = 0xf8fafc;
    shirtHex = 0xfacc15;
    skinHex = 0xdba07c;
    hairHex = 0x18181b;
  } else if (role === 'companion') {
    const compId = variantTag || '';
    if (compId === 'love_carmen' || customShirtHex === 0x9333ea) {
      jacketHex = customShirtHex ?? 0x9333ea;
      pantsHex = 0x6b21a8;
      shirtHex = 0xfef3c7;
      skinHex = 0xe5b18c;
      hairHex = 0xf3d07a; // Feathered 1980s blonde waves
      shoeHex = 0xfbbf24;
      irisHex = 0x0d9488;
      lipHex = 0xdb2777;
    } else if (compId === 'love_camila' || customShirtHex === 0x0ea5e9) {
      jacketHex = customShirtHex ?? 0x0ea5e9;
      pantsHex = 0x0369a1;
      shirtHex = 0xf8fafc;
      skinHex = 0xd89c74;
      hairHex = 0x4a2511; // Warm chestnut Havana bob
      shoeHex = 0x1e293b;
      irisHex = 0x713f12;
      lipHex = 0xe11d48;
    } else {
      jacketHex = customShirtHex ?? 0xe11d48;
      pantsHex = 0x9f1239;
      shirtHex = 0xfef3c7;
      skinHex = 0xdca47e;
      hairHex = 0x141218; // Raven layered waves (Valeria)
      shoeHex = 0x881337;
      irisHex = 0x78350f;
      lipHex = 0xbe123c;
    }
    fabricRough = 0.44;
  }

  const isStylizedFemale =
    role === 'dancer' || role === 'nightlife' || role === 'beach_bikini' || role === 'maid' || role === 'companion';
  const isBareUpper = role === 'beach_trunks' || role === 'beach_bikini';
  const isHeroOrElite =
    role === 'tony' ||
    role === 'bodyguard' ||
    role === 'soldier' ||
    role === 'dancer' ||
    role === 'football_player' ||
    role === 'companion';
  const seg = isHeroOrElite ? 16 : 12;

  const isCamoCloth = role === 'soldier' && textures?.camoMetalMap;
  const clothNormal = textures?.fabricWeaveNormal ?? null;
  const clothWeave = !isBareUpper && !isCamoCloth ? textures?.suitWeaveMap ?? null : null;
  const leatherNorm = textures?.leatherNormal ?? null;
  const skinNorm = textures?.skinMicroNormal ?? null;

  const torsoMat = new THREE.MeshPhysicalMaterial({
    color: jacketHex,
    map: isCamoCloth ? textures!.camoMetalMap : isBareUpper ? null : clothWeave,
    normalMap: isBareUpper ? skinNorm : clothNormal,
    normalScale: new THREE.Vector2(isBareUpper ? 0.35 : 0.72, isBareUpper ? 0.35 : 0.72),
    roughness: fabricRough,
    metalness: role === 'dancer' ? 0.32 : 0.05,
    sheen: role === 'tony' || role === 'companion' || role === 'politician' || role === 'syndicate' ? 0.62 : 0.25,
    sheenRoughness: 0.58,
  });

  const legUseSkin = isStylizedFemale || role === 'beach_trunks';
  const legMat = new THREE.MeshStandardMaterial({
    color: legUseSkin ? skinHex : pantsHex,
    map: !legUseSkin ? (isCamoCloth ? textures!.camoMetalMap : clothWeave) : null,
    normalMap: legUseSkin ? skinNorm : clothNormal,
    normalScale: new THREE.Vector2(legUseSkin ? 0.32 : 0.65, legUseSkin ? 0.32 : 0.65),
    roughness: legUseSkin ? 0.56 : fabricRough + 0.04,
    metalness: 0.04,
  });

  const skirtMat = new THREE.MeshPhysicalMaterial({
    color: pantsHex,
    map: clothWeave,
    normalMap: clothNormal,
    normalScale: new THREE.Vector2(0.55, 0.55),
    roughness: 0.45,
    metalness: role === 'dancer' ? 0.28 : 0.12,
    sheen: 0.48,
  });

  const shirtMat = new THREE.MeshStandardMaterial({
    color: shirtHex,
    map: !isBareUpper ? clothWeave : null,
    normalMap: !isBareUpper ? clothNormal : skinNorm,
    normalScale: new THREE.Vector2(0.45, 0.45),
    roughness: 0.62,
    metalness: 0.04,
  });

  const skinMat = new THREE.MeshPhysicalMaterial({
    color: skinHex,
    normalMap: skinNorm,
    normalScale: new THREE.Vector2(0.32, 0.32),
    roughness: 0.54,
    metalness: 0.02,
    sheen: 0.22,
    sheenColor: new THREE.Color(0xffb4a2),
  });

  const shoeMat = new THREE.MeshPhysicalMaterial({
    color: shoeHex,
    normalMap: leatherNorm,
    normalScale: new THREE.Vector2(0.65, 0.65),
    roughness: 0.3,
    metalness: 0.16,
    clearcoat: isStylizedFemale || role === 'tony' || role === 'politician' ? 0.52 : 0.25,
  });

  const leatherMat = new THREE.MeshStandardMaterial({
    color: 0x0b0c10,
    normalMap: leatherNorm,
    normalScale: new THREE.Vector2(0.7, 0.7),
    roughness: 0.42,
    metalness: 0.18,
  });

  const chromeMetalMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    roughness: 0.2,
    metalness: 0.92,
  });

  const silverMetalMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.2,
    metalness: 0.9,
  });

  // Multi-joint articulated legs (hip pivot -> thigh -> knee pivot -> calf + sculpted ankle cuff + detailed shoe/heel)
  const makeLeg = (xOffset: number) => {
    const legPivot = new THREE.Group();
    legPivot.position.set(xOffset, 0.78, 0);

    const thighRadius = isStylizedFemale ? 0.088 : 0.118;
    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(thighRadius, 0.25, 6, seg), legMat);
    thigh.position.y = -0.19;
    thigh.scale.set(1.0, 1.0, 1.06);
    thigh.castShadow = castShadow;
    legPivot.add(thigh);

    const kneePivot = new THREE.Group();
    kneePivot.position.set(0, -0.38, 0);
    legPivot.add(kneePivot);

    const kneeCap = new THREE.Mesh(new THREE.SphereGeometry(thighRadius * 0.84, 8, 8), legMat);
    kneePivot.add(kneeCap);

    const calf = new THREE.Mesh(
      new THREE.CapsuleGeometry(thighRadius * 0.78, 0.24, 6, seg),
      legMat
    );
    calf.position.y = -0.17;
    calf.castShadow = castShadow;
    kneePivot.add(calf);

    // Trouser cuff hem for clothed male trousers / boot top for soldier
    if (!legUseSkin) {
      const cuff = new THREE.Mesh(
        new THREE.CylinderGeometry(thighRadius * 0.88, thighRadius * 0.94, 0.055, seg),
        role === 'soldier' ? shoeMat : legMat
      );
      cuff.position.y = -0.295;
      kneePivot.add(cuff);
    }

    // Sculpted footwear: vamp + rounded toe box + heel block + sole
    const vamp = new THREE.Mesh(
      new THREE.CapsuleGeometry(isStylizedFemale ? 0.056 : 0.082, 0.15, 6, seg),
      shoeMat
    );
    vamp.rotation.x = Math.PI / 2;
    vamp.position.set(0, -0.34, 0.065);
    vamp.scale.set(1.05, 1.0, 0.72);
    kneePivot.add(vamp);

    const heel = new THREE.Mesh(
      new THREE.BoxGeometry(isStylizedFemale ? 0.048 : 0.115, isStylizedFemale ? 0.065 : 0.04, isStylizedFemale ? 0.048 : 0.095),
      shoeMat
    );
    heel.position.set(0, -0.36, -0.02);
    kneePivot.add(heel);

    const sole = new THREE.Mesh(
      new THREE.BoxGeometry(isStylizedFemale ? 0.086 : 0.125, 0.018, 0.21),
      leatherMat
    );
    sole.position.set(0, -0.376, 0.065);
    kneePivot.add(sole);

    return { legPivot, kneePivot };
  };

  const leftLegBuild = makeLeg(isStylizedFemale ? -0.125 : -0.16);
  const rightLegBuild = makeLeg(isStylizedFemale ? 0.125 : 0.16);
  const leftLeg = leftLegBuild.legPivot;
  const rightLeg = rightLegBuild.legPivot;
  const leftKnee = leftLegBuild.kneePivot;
  const rightKnee = rightLegBuild.kneePivot;
  group.add(leftLeg, rightLeg);

  const torsoGroup = new THREE.Group();
  torsoGroup.position.y = 0.8;
  group.add(torsoGroup);

  if (role === 'beach_bikini') {
    const waistSkin = new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.155, 0.34, seg), skinMat);
    waistSkin.position.y = 0.37;
    waistSkin.scale.set(1.04, 1.0, 0.72);
    torsoGroup.add(waistSkin);

    const bikiniBottom = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.14, 0.2, seg), skirtMat);
    bikiniBottom.position.y = 0.09;
    bikiniBottom.scale.set(1.06, 1.0, 0.76);
    torsoGroup.add(bikiniBottom);

    const bikiniTop = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.2, 0.18, seg), torsoMat);
    bikiniTop.position.y = 0.58;
    bikiniTop.scale.set(1.06, 1.0, 0.76);
    torsoGroup.add(bikiniTop);
  } else if (isStylizedFemale) {
    const dressPts = [
      new THREE.Vector2(0.01, -0.02),
      new THREE.Vector2(0.295, 0.02),
      new THREE.Vector2(0.235, 0.19),
      new THREE.Vector2(0.17, 0.37),
      new THREE.Vector2(0.248, 0.56),
      new THREE.Vector2(0.22, 0.72),
      new THREE.Vector2(0.085, 0.78),
      new THREE.Vector2(0.01, 0.79),
    ];
    const dress = new THREE.Mesh(new THREE.LatheGeometry(dressPts, seg), skirtMat);
    dress.scale.set(1.04, 1.0, 0.78);
    dress.castShadow = castShadow;
    torsoGroup.add(dress);

    const upperBodice = new THREE.Mesh(new THREE.CylinderGeometry(0.235, 0.172, 0.36, seg), torsoMat);
    upperBodice.position.y = 0.55;
    upperBodice.scale.set(1.06, 1.0, 0.76);
    upperBodice.castShadow = castShadow;
    torsoGroup.add(upperBodice);

    // Tailored neckline V-reveal + collar accent for Camila or evening companions
    const decoNeck = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.2, 10), skinMat);
    decoNeck.rotation.z = Math.PI;
    decoNeck.position.set(0, 0.67, 0.125);
    decoNeck.scale.set(1.0, 1.0, 0.52);
    torsoGroup.add(decoNeck);

    // Fitted 80s waist belt with metallic clasp
    const waistBelt = new THREE.Mesh(new THREE.CylinderGeometry(0.182, 0.188, 0.048, seg), leatherMat);
    waistBelt.position.y = 0.365;
    waistBelt.scale.set(1.06, 1.0, 0.79);
    torsoGroup.add(waistBelt);

    const wBuckle = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.04, 0.025), chromeMetalMat);
    wBuckle.position.set(0, 0.365, 0.15);
    torsoGroup.add(wBuckle);

    const choker = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.018, 8, 16), chromeMetalMat);
    choker.rotation.x = Math.PI / 2;
    choker.position.set(0, 0.77, 0.01);
    torsoGroup.add(choker);

    if (role === 'dancer') {
      const seqBelt = new THREE.Mesh(
        new THREE.TorusGeometry(0.19, 0.024, 8, 18),
        new THREE.MeshStandardMaterial({
          color: 0xfef08a,
          emissive: 0xca8a04,
          emissiveIntensity: 0.38,
          metalness: 0.9,
          roughness: 0.2,
        })
      );
      seqBelt.rotation.x = Math.PI / 2;
      seqBelt.scale.set(1.05, 0.76, 1);
      seqBelt.position.set(0, 0.34, 0);
      torsoGroup.add(seqBelt);
    } else if (role === 'maid') {
      const maidApron = new THREE.Mesh(
        new THREE.CylinderGeometry(0.27, 0.31, 0.36, seg, 1, false, -Math.PI * 0.35, Math.PI * 0.7),
        new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.7 })
      );
      maidApron.position.set(0, 0.2, 0.03);
      maidApron.scale.set(1.06, 1.0, 0.78);
      torsoGroup.add(maidApron);
    }
  } else {
    // Sculpted anatomical male torso (broad trapezius/pectorals -> tapered waist)
    const torsoPts = [
      new THREE.Vector2(0.01, 0.0),
      new THREE.Vector2(0.26, 0.04),
      new THREE.Vector2(0.245, 0.22),
      new THREE.Vector2(0.285, 0.44),
      new THREE.Vector2(0.328, 0.64),
      new THREE.Vector2(0.285, 0.745),
      new THREE.Vector2(0.11, 0.78),
      new THREE.Vector2(0.01, 0.785),
    ];
    const chest = new THREE.Mesh(new THREE.LatheGeometry(torsoPts, seg), torsoMat);
    chest.scale.set(1.13, 1.0, 0.68);
    chest.castShadow = castShadow;
    torsoGroup.add(chest);

    const pelvis = new THREE.Mesh(new THREE.SphereGeometry(0.268, seg, 10), legMat);
    pelvis.position.y = 0.025;
    pelvis.scale.set(1.06, 0.56, 0.72);
    torsoGroup.add(pelvis);

    const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.268, 0.268, 0.075, seg), leatherMat);
    belt.position.y = 0.06;
    belt.scale.set(1.12, 1.0, 0.73);
    torsoGroup.add(belt);

    const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.064, 0.032), chromeMetalMat);
    buckle.position.set(0, 0.06, 0.198);
    torsoGroup.add(buckle);

    // Open V-collar & shirt placket
    if (!isBareUpper) {
      const collar = new THREE.Mesh(new THREE.ConeGeometry(0.148, 0.43, 12), shirtMat);
      collar.rotation.z = Math.PI;
      collar.position.set(0, 0.58, 0.148);
      collar.scale.set(1.02, 1.0, 0.52);
      torsoGroup.add(collar);

      // Left & right crisp open collar wing points + center button placket
      [-0.075, 0.075].forEach((cx) => {
        const wing = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.12, 0.022), shirtMat);
        wing.position.set(cx, 0.72, 0.165);
        wing.rotation.z = cx > 0 ? -0.45 : 0.45;
        wing.rotation.y = cx > 0 ? 0.25 : -0.25;
        torsoGroup.add(wing);
      });

      // Tailored suit jacket front panels & notched lapels + silk pocket square
      if (
        role === 'tony' ||
        role === 'politician' ||
        role === 'banker' ||
        role === 'bodyguard' ||
        role === 'syndicate' ||
        role === 'salesman' ||
        role === 'cartel'
      ) {
        [-0.125, 0.125].forEach((lx) => {
          const frontPanel = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.48, 0.035), torsoMat);
          frontPanel.position.set(lx * 1.15, 0.34, 0.195);
          torsoGroup.add(frontPanel);

          const lapel = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.36, 0.042), torsoMat);
          lapel.position.set(lx, 0.55, 0.205);
          lapel.rotation.z = lx > 0 ? -0.26 : 0.26;
          torsoGroup.add(lapel);
        });

        const pocketSquare = new THREE.Mesh(
          new THREE.BoxGeometry(0.068, 0.036, 0.025),
          new THREE.MeshStandardMaterial({ color: role === 'tony' ? 0xd90429 : 0xf8fafc, roughness: 0.45 })
        );
        pocketSquare.position.set(-0.17, 0.52, 0.212);
        pocketSquare.rotation.z = 0.16;
        torsoGroup.add(pocketSquare);

        if (role === 'politician' || role === 'banker' || role === 'bodyguard') {
          const tie = new THREE.Mesh(
            new THREE.BoxGeometry(0.048, 0.34, 0.024),
            new THREE.MeshStandardMaterial({
              color: role === 'politician' ? 0xb91c1c : role === 'banker' ? 0x0f172a : 0x334155,
              roughness: 0.4,
            })
          );
          tie.position.set(0, 0.49, 0.185);
          torsoGroup.add(tie);
        }
      }
    }
  }

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.102, 0.15, 12), skinMat);
  neck.position.set(0, 0.77, 0);
  torsoGroup.add(neck);

  // Role-specific torso tactical rigging / holsters / accessories
  const isArmedRole =
    role === 'tony' ||
    role === 'syndicate' ||
    role === 'bodyguard' ||
    role === 'cop' ||
    role === 'soldier' ||
    role === 'guard' ||
    role === 'cartel' ||
    role === 'neon_gang' ||
    role === 'dock_gang' ||
    role === 'clerk';

  if (isArmedRole) {
    const hipHolster = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.18, 0.11), leatherMat);
    hipHolster.position.set(0.285, 0.02, 0.04);
    hipHolster.rotation.z = -0.08;
    torsoGroup.add(hipHolster);
  }

  if (role === 'cop' || role === 'guard' || role === 'bodyguard') {
    const badge = new THREE.Mesh(
      new THREE.CylinderGeometry(0.052, 0.052, 0.028, 12),
      role === 'bodyguard' ? silverMetalMat : chromeMetalMat
    );
    badge.rotation.x = Math.PI / 2;
    badge.position.set(-0.15, 0.54, 0.21);
    torsoGroup.add(badge);
  } else if (role === 'soldier') {
    const vest = new THREE.Mesh(
      new THREE.BoxGeometry(0.58, 0.44, 0.44),
      new THREE.MeshStandardMaterial({ color: 0x252d1a, normalMap: clothNormal, roughness: 0.85, metalness: 0.1 })
    );
    vest.position.set(0, 0.42, 0.01);
    torsoGroup.add(vest);
    [-0.14, 0, 0.14].forEach((px) => {
      const magPouch = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.14, 0.075), leatherMat);
      magPouch.position.set(px, 0.28, 0.245);
      torsoGroup.add(magPouch);
    });
  } else if (role === 'diver') {
    [-0.08, 0.08].forEach((tx) => {
      const tank = new THREE.Mesh(
        new THREE.CylinderGeometry(0.075, 0.075, 0.52, 12),
        new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.35, metalness: 0.55 })
      );
      tank.position.set(tx, 0.44, -0.25);
      torsoGroup.add(tank);
    });
  } else if (role === 'football_player') {
    const pads = new THREE.Mesh(
      new THREE.BoxGeometry(0.84, 0.24, 0.44),
      new THREE.MeshStandardMaterial({ color: jacketHex, roughness: 0.4 })
    );
    pads.position.set(0, 0.64, 0);
    torsoGroup.add(pads);

    const jerseyNum = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.28, 0.04),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 })
    );
    jerseyNum.position.set(0, 0.44, 0.215);
    torsoGroup.add(jerseyNum);
  } else if (role === 'cashier' || role === 'bartender') {
    const apron = new THREE.Mesh(
      new THREE.CylinderGeometry(0.27, 0.29, 0.48, seg, 1, false, -Math.PI * 0.35, Math.PI * 0.7),
      new THREE.MeshStandardMaterial({ color: role === 'bartender' ? 0x0f172a : 0xf8fafc, roughness: 0.8 })
    );
    apron.position.set(0, 0.3, 0.045);
    apron.scale.set(1.12, 1.0, 0.76);
    torsoGroup.add(apron);
  } else if (role === 'beach_trunks') {
    const swimShorts = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.28, 0.26, seg), skirtMat);
    swimShorts.position.set(0, 0.02, 0);
    swimShorts.scale.set(1.1, 1.0, 0.74);
    torsoGroup.add(swimShorts);
  } else if (role === 'tony' || role === 'syndicate' || role === 'cartel' || role === 'neon_gang' || role === 'politician') {
    const chain = new THREE.Mesh(
      new THREE.TorusGeometry(0.118, 0.017, 8, 16, Math.PI),
      new THREE.MeshStandardMaterial({
        color: role === 'politician' ? 0xe11d48 : 0xfbbf24,
        metalness: 0.9,
        roughness: 0.2,
      })
    );
    chain.rotation.z = Math.PI;
    chain.position.set(0, 0.66, 0.18);
    torsoGroup.add(chain);
  }

  // Sculpted Contemporary GTA Head, Facial Planes, Eyes, Hair & Eyewear
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.84, 0);
  torsoGroup.add(headGroup);

  const head = new THREE.Mesh(new THREE.SphereGeometry(isStylizedFemale ? 0.192 : 0.212, seg, 14), skinMat);
  head.position.y = 0.22;
  head.scale.set(0.91, 1.13, 0.96);
  head.castShadow = castShadow;
  headGroup.add(head);

  // Tapered jaw & sculpted cheekbones for modern 3D facial character structure
  const chin = new THREE.Mesh(new THREE.SphereGeometry(isStylizedFemale ? 0.108 : 0.132, 12, 10), skinMat);
  chin.position.set(0, 0.105, 0.068);
  chin.scale.set(0.84, 0.72, 0.9);
  headGroup.add(chin);

  [-0.088, 0.088].forEach((cx) => {
    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.056, 8, 8), skinMat);
    cheek.position.set(cx, 0.185, 0.145);
    cheek.scale.set(1.05, 0.75, 0.72);
    headGroup.add(cheek);
  });

  // Nose bridge & tip
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.092, 6), skinMat);
  nose.rotation.x = Math.PI * 0.42;
  nose.position.set(0, 0.205, 0.21);
  headGroup.add(nose);

  const hairMat = new THREE.MeshStandardMaterial({
    color: hairHex,
    normalMap: leatherNorm,
    normalScale: new THREE.Vector2(0.28, 0.28),
    roughness: 0.52,
    metalness: 0.06,
  });

  // Supraorbital eyebrows
  [-0.068, 0.068].forEach((bx) => {
    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.064, 0.015, 0.028), hairMat);
    brow.position.set(bx, 0.282, 0.182);
    brow.rotation.z = bx > 0 ? -0.1 : 0.1;
    headGroup.add(brow);
  });

  // Sculpted upper/lower lips for all unmasked heads
  const mouthMat = new THREE.MeshPhysicalMaterial({
    color: isStylizedFemale ? lipHex : 0x9f645c,
    roughness: isStylizedFemale ? 0.26 : 0.58,
    clearcoat: isStylizedFemale ? 0.65 : 0.05,
  });
  const lips = new THREE.Mesh(new THREE.CapsuleGeometry(0.013, 0.048, 4, 8), mouthMat);
  lips.rotation.z = Math.PI / 2;
  lips.position.set(0, 0.125, 0.175);
  headGroup.add(lips);

  // Detailed multi-part eyes (always rendered underneath or directly visible)
  const eyeZ = isStylizedFemale ? 0.178 : 0.194;
  const scleraMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.2 });
  const irisMat = new THREE.MeshStandardMaterial({ color: irisHex, roughness: 0.18, metalness: 0.15 });
  const pupilMat = new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.12 });
  [-0.068, 0.068].forEach((ex) => {
    const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 8), scleraMat);
    sclera.scale.set(1.18, 0.72, 0.65);
    sclera.position.set(ex, 0.24, eyeZ - 0.01);
    headGroup.add(sclera);

    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.0155, 8, 8), irisMat);
    iris.position.set(ex, 0.24, eyeZ + 0.002);
    headGroup.add(iris);

    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.0085, 6, 6), pupilMat);
    pupil.position.set(ex, 0.24, eyeZ + 0.009);
    headGroup.add(pupil);

    const eyelid = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.01, 0.024), skinMat);
    eyelid.position.set(ex, 0.256, eyeZ + 0.002);
    headGroup.add(eyelid);
  });

  // Sculpted ears + optional hoop/stud earrings on stylized female & companions
  [-0.195, 0.195].forEach((earX) => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), skinMat);
    ear.scale.set(0.42, 1.1, 0.75);
    ear.position.set(earX * (isStylizedFemale ? 0.92 : 1.0), 0.215, -0.01);
    headGroup.add(ear);

    if (role === 'companion' || role === 'nightlife' || role === 'dancer') {
      const earring = new THREE.Mesh(new THREE.TorusGeometry(0.02, 0.005, 6, 12), chromeMetalMat);
      earring.rotation.y = Math.PI / 2;
      earring.position.set(earX * 0.96, 0.172, -0.01);
      headGroup.add(earring);
    }
  });

  // Role-specific Hairstyles, Headgear & Facial Hair
  if (role === 'cop' || role === 'pilot' || role === 'cashier') {
    const capColor = role === 'cashier' ? 0xfacc15 : role === 'pilot' ? 0x334155 : 0x172554;
    const capCrown = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.21, 0.12, seg),
      new THREE.MeshStandardMaterial({ color: capColor, roughness: 0.62 })
    );
    capCrown.position.y = 0.42;
    headGroup.add(capCrown);

    const capEmblem = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.02, 10), chromeMetalMat);
    capEmblem.rotation.x = Math.PI / 2;
    capEmblem.position.set(0, 0.43, 0.22);
    headGroup.add(capEmblem);

    const visor = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.22, 0.035, 14, 1, false, -Math.PI * 0.35, Math.PI * 0.7),
      new THREE.MeshStandardMaterial({ color: role === 'cashier' ? 0xe11d48 : 0x090d16, roughness: 0.25 })
    );
    visor.position.set(0, 0.37, 0.08);
    headGroup.add(visor);
  } else if (role === 'soldier' || role === 'football_player' || role === 'jockey') {
    const helmetColor = role === 'soldier' ? 0x2f3a1e : role === 'football_player' ? 0x0d9488 : 0xfacc15;
    const helmet = new THREE.Mesh(
      new THREE.SphereGeometry(0.245, seg, 12, 0, Math.PI * 2, 0, Math.PI * 0.62),
      new THREE.MeshStandardMaterial({
        color: helmetColor,
        map: role === 'soldier' ? textures?.camoMetalMap ?? null : null,
        roughness: role === 'soldier' ? 0.72 : 0.24,
        metalness: 0.25,
      })
    );
    helmet.position.set(0, 0.24, -0.01);
    headGroup.add(helmet);
    if (role === 'football_player') {
      const facemask = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.1, 0.08), silverMetalMat);
      facemask.position.set(0, 0.14, 0.22);
      headGroup.add(facemask);
    }
  } else if (isStylizedFemale) {
    const hairCrown = new THREE.Mesh(
      new THREE.SphereGeometry(0.214, seg, 12, 0, Math.PI * 2, 0, Math.PI * 0.64),
      hairMat
    );
    hairCrown.position.set(0, 0.24, -0.02);
    headGroup.add(hairCrown);

    const compId = variantTag || '';
    const isBobCut = compId === 'love_camila' || customShirtHex === 0x0ea5e9;
    const isFeatheredWaves = compId === 'love_carmen' || customShirtHex === 0x9333ea;

    const backHair = new THREE.Mesh(
      new THREE.CapsuleGeometry(isFeatheredWaves ? 0.19 : 0.165, isBobCut ? 0.18 : 0.34, 6, 12),
      hairMat
    );
    backHair.position.set(0, isBobCut ? 0.17 : 0.09, -0.135);
    backHair.scale.set(isFeatheredWaves ? 1.32 : 1.18, 1.0, 0.56);
    headGroup.add(backHair);

    [-0.17, 0.17].forEach((hx) => {
      const sideLock = new THREE.Mesh(
        new THREE.CapsuleGeometry(isFeatheredWaves ? 0.072 : 0.058, isBobCut ? 0.16 : 0.25, 4, 10),
        hairMat
      );
      sideLock.position.set(hx, isBobCut ? 0.2 : 0.15, -0.02);
      sideLock.rotation.z = isFeatheredWaves ? (hx > 0 ? -0.14 : 0.14) : 0;
      headGroup.add(sideLock);
    });

    // Sculpted side-swept bangs
    const bangs = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.18, 4, 8), hairMat);
    bangs.rotation.z = Math.PI / 2 - 0.14;
    bangs.position.set(0.02, 0.34, 0.14);
    bangs.scale.set(0.85, 1.0, 0.65);
    headGroup.add(bangs);

    if (role === 'maid') {
      const frill = new THREE.Mesh(
        new THREE.TorusGeometry(0.16, 0.03, 6, 16, Math.PI),
        new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.6 })
      );
      frill.position.set(0, 0.38, 0.04);
      headGroup.add(frill);
    }
  } else {
    // 1980s Vice City slicked-back pompadour & sideburns for male leads/syndicate
    const hairDome = new THREE.Mesh(
      new THREE.SphereGeometry(0.226, seg, 12, 0, Math.PI * 2, 0, Math.PI * 0.58),
      hairMat
    );
    hairDome.position.set(0, 0.25, -0.015);
    hairDome.scale.set(0.96, 1.06, 1.04);
    headGroup.add(hairDome);

    if (role === 'tony' || role === 'syndicate' || role === 'politician' || role === 'banker') {
      const pomp = new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.14, 6, 10), hairMat);
      pomp.rotation.x = Math.PI / 2.2;
      pomp.position.set(0, 0.385, 0.085);
      pomp.scale.set(1.25, 1.0, 0.72);
      headGroup.add(pomp);
    }

    [-0.188, 0.188].forEach((sx) => {
      const sideburn = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.095, 0.055), hairMat);
      sideburn.position.set(sx, 0.215, 0.045);
      headGroup.add(sideburn);
    });
  }

  if (role === 'cartel' || role === 'dock_gang' || role === 'cop') {
    const stache = new THREE.Mesh(new THREE.CapsuleGeometry(0.014, 0.068, 4, 8), hairMat);
    stache.rotation.z = Math.PI / 2;
    stache.position.set(0, 0.155, 0.185);
    headGroup.add(stache);
  }

  // Tinted 1980s GTA Aviators / Dive Mask
  if (role === 'diver') {
    const mask = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.1, 0.06),
      new THREE.MeshPhysicalMaterial({
        color: 0x38bdf8,
        roughness: 0.12,
        metalness: 0.7,
        clearcoat: 1.0,
        transparent: true,
        opacity: 0.78,
      })
    );
    mask.position.set(0, 0.24, 0.195);
    headGroup.add(mask);
  } else if (role !== 'civilian' && role !== 'dancer' && role !== 'nightlife' && role !== 'cashier' && role !== 'companion') {
    const lensMat = new THREE.MeshPhysicalMaterial({
      color: 0x0b0f17,
      roughness: 0.08,
      metalness: 0.88,
      clearcoat: 1.0,
    });
    [-0.072, 0.072].forEach((gx) => {
      const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.054, 0.046, 0.026, 12), lensMat);
      lens.rotation.x = Math.PI / 2;
      lens.position.set(gx, 0.242, 0.19);
      headGroup.add(lens);
    });
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.014, 0.018), chromeMetalMat);
    bridge.position.set(0, 0.262, 0.198);
    headGroup.add(bridge);
  }

  // Multi-joint articulated shoulders, upper arms, elbows, forearms & sculpted 5-digit hand silhouettes
  const makeArm = (xOffset: number, isRight: boolean) => {
    const armPivot = new THREE.Group();
    armPivot.position.set(xOffset, 0.69, 0);

    const armMat = isStylizedFemale || isBareUpper || role === 'football_player' ? skinMat : torsoMat;
    const forearmMat = isBareUpper || isStylizedFemale || role === 'football_player' ? skinMat : armMat;
    const armRadius = isStylizedFemale ? 0.058 : 0.084;

    const shoulder = new THREE.Mesh(new THREE.SphereGeometry(armRadius * 1.15, 10, 10), armMat);
    armPivot.add(shoulder);

    const upperArm = new THREE.Mesh(new THREE.CapsuleGeometry(armRadius, 0.17, 6, 12), armMat);
    upperArm.position.y = -0.11;
    upperArm.castShadow = castShadow;
    armPivot.add(upperArm);

    const elbowPivot = new THREE.Group();
    elbowPivot.position.set(0, -0.23, 0);
    armPivot.add(elbowPivot);

    const elbowCap = new THREE.Mesh(new THREE.SphereGeometry(armRadius * 0.92, 8, 8), forearmMat);
    elbowPivot.add(elbowCap);

    const forearm = new THREE.Mesh(new THREE.CapsuleGeometry(armRadius * 0.86, 0.16, 6, 12), forearmMat);
    forearm.position.y = -0.1;
    forearm.castShadow = castShadow;
    elbowPivot.add(forearm);

    if (!isBareUpper && !isStylizedFemale) {
      const shirtCuff = new THREE.Mesh(
        new THREE.CylinderGeometry(armRadius * 0.82, armRadius * 0.82, 0.032, 10),
        shirtMat
      );
      shirtCuff.position.y = -0.185;
      elbowPivot.add(shirtCuff);
    }

    const watch = new THREE.Mesh(
      new THREE.TorusGeometry(armRadius * 0.9, 0.015, 6, 14),
      new THREE.MeshStandardMaterial({
        color: isStylizedFemale ? 0xf43f5e : 0xfacc15,
        metalness: 0.9,
        roughness: 0.2,
      })
    );
    watch.rotation.x = Math.PI / 2;
    watch.position.y = -0.165;
    elbowPivot.add(watch);

    // Sculpted palm + opposable thumb + curled finger cluster
    const handGroup = new THREE.Group();
    handGroup.position.set(0, -0.228, 0.01);
    const handScale = isStylizedFemale ? 0.78 : 1.0;

    const palm = new THREE.Mesh(
      new THREE.BoxGeometry(0.072 * handScale, 0.088 * handScale, 0.044 * handScale),
      skinMat
    );
    handGroup.add(palm);

    const fingers = new THREE.Mesh(
      new THREE.BoxGeometry(0.068 * handScale, 0.068 * handScale, 0.038 * handScale),
      skinMat
    );
    fingers.position.set(0, -0.056 * handScale, 0.012 * handScale);
    fingers.rotation.x = 0.28;
    handGroup.add(fingers);

    const thumb = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.015 * handScale, 0.038 * handScale, 4, 6),
      skinMat
    );
    thumb.position.set((isRight ? -0.042 : 0.042) * handScale, -0.01 * handScale, 0.025 * handScale);
    thumb.rotation.z = isRight ? -0.52 : 0.52;
    thumb.rotation.x = 0.35;
    handGroup.add(thumb);

    elbowPivot.add(handGroup);

    return { armPivot, elbowPivot };
  };

  const leftArmBuild = makeArm(isStylizedFemale ? -0.31 : -0.41, false);
  const rightArmBuild = makeArm(isStylizedFemale ? 0.31 : 0.41, true);
  const leftArm = leftArmBuild.armPivot;
  const rightArm = rightArmBuild.armPivot;
  const leftElbow = leftArmBuild.elbowPivot;
  const rightElbow = rightArmBuild.elbowPivot;
  torsoGroup.add(leftArm, rightArm);

  const gunMesh = new THREE.Group();
  gunMesh.position.set(0, -0.24, 0.11);
  const pistolGrip = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.105, 0.062), leatherMat);
  pistolGrip.position.set(0, -0.035, -0.02);
  pistolGrip.rotation.x = 0.22;
  const receiver = new THREE.Mesh(
    new THREE.BoxGeometry(0.058, 0.078, 0.28),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.88, roughness: 0.28 })
  );
  receiver.position.set(0, 0.02, 0.08);
  const barrel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.026, 0.03, 0.32, 10),
    new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.9, roughness: 0.2 })
  );
  barrel.rotation.x = Math.PI / 2;
  barrel.position.set(0, 0.022, 0.24);
  gunMesh.add(pistolGrip, receiver, barrel);
  gunMesh.visible = isArmedRole;
  rightElbow.add(gunMesh);

  // Gleaming Combat / Switchblade Knife Mesh on Right Hand
  const knifeMesh = new THREE.Group();
  knifeMesh.position.set(0, -0.24, 0.12);
  const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, 0.15, 8), leatherMat);
  hilt.rotation.x = Math.PI / 2;
  hilt.position.z = 0.04;
  knifeMesh.add(hilt);

  const guardBar = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.024, 0.024), silverMetalMat);
  guardBar.position.z = 0.12;
  knifeMesh.add(guardBar);

  const blade = new THREE.Mesh(
    new THREE.ConeGeometry(0.032, 0.36, 4),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.95, roughness: 0.14 })
  );
  blade.rotation.x = Math.PI / 2;
  blade.scale.set(0.45, 1.0, 1.15);
  blade.position.z = 0.3;
  knifeMesh.add(blade);
  knifeMesh.visible = false;
  rightElbow.add(knifeMesh);

  const muzzleFlash = new THREE.Mesh(
    new THREE.SphereGeometry(0.18, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0xfef08a })
  );
  muzzleFlash.position.set(0, 0.02, 0.44);
  muzzleFlash.visible = false;
  gunMesh.add(muzzleFlash);

  return {
    group,
    torsoGroup,
    headGroup,
    leftArm,
    rightArm,
    leftElbow,
    rightElbow,
    leftLeg,
    rightLeg,
    leftKnee,
    rightKnee,
    torsoMat,
    legMat,
    shirtMat,
    gunMesh,
    knifeMesh,
    muzzleFlash,
    walkPhase: Math.random() * Math.PI * 2,
  };
}

export function animateCharacterPose(
  rig: ArticulatedCharacter,
  speed: number,
  isAiming: boolean,
  dt: number,
  poseMode: MocapPoseCue = 'walk'
) {
  if (poseMode === 'dance') {
    rig.walkPhase += dt * 4.6;
    const sway = Math.sin(rig.walkPhase);
    rig.torsoGroup.position.y = 0.8 + Math.abs(Math.cos(rig.walkPhase * 2)) * 0.07;
    rig.torsoGroup.rotation.z = sway * 0.14;
    rig.torsoGroup.rotation.y = sway * 0.16;
    rig.leftArm.rotation.z = -0.52 - sway * 0.32;
    rig.rightArm.rotation.z = 0.52 + sway * 0.32;
    rig.leftArm.rotation.x = -0.78 + Math.cos(rig.walkPhase) * 0.36;
    rig.rightArm.rotation.x = -0.78 - Math.cos(rig.walkPhase) * 0.36;
    rig.leftElbow.rotation.x = -0.75 + Math.sin(rig.walkPhase) * 0.25;
    rig.rightElbow.rotation.x = -0.75 - Math.sin(rig.walkPhase) * 0.25;
    rig.leftLeg.rotation.x = sway * 0.24;
    rig.rightLeg.rotation.x = -sway * 0.24;
    rig.leftKnee.rotation.x = Math.max(0, -sway * 0.45);
    rig.rightKnee.rotation.x = Math.max(0, sway * 0.45);
    rig.headGroup.rotation.z = -sway * 0.1;
    return;
  }

  if (poseMode === 'swim') {
    rig.walkPhase += dt * 6.2;
    const stroke = Math.sin(rig.walkPhase);
    rig.torsoGroup.rotation.x = 0.95;
    rig.torsoGroup.rotation.y = Math.cos(rig.walkPhase) * 0.18;
    rig.leftArm.rotation.x = -1.55 + stroke * 0.72;
    rig.rightArm.rotation.x = -1.55 - stroke * 0.72;
    rig.leftElbow.rotation.x = -0.35;
    rig.rightElbow.rotation.x = -0.35;
    rig.leftLeg.rotation.x = 0.55 + stroke * 0.42;
    rig.rightLeg.rotation.x = 0.55 - stroke * 0.42;
    rig.leftKnee.rotation.x = 0.25 + Math.max(0, -stroke) * 0.35;
    rig.rightKnee.rotation.x = 0.25 + Math.max(0, stroke) * 0.35;
    return;
  }

  if (poseMode === 'slash') {
    rig.torsoGroup.rotation.x = THREE.MathUtils.damp(rig.torsoGroup.rotation.x, 0.22, 14, dt);
    rig.torsoGroup.rotation.y = THREE.MathUtils.damp(rig.torsoGroup.rotation.y, -0.38, 14, dt);
    rig.rightArm.rotation.x = -1.65;
    rig.rightArm.rotation.z = -0.5;
    rig.rightElbow.rotation.x = -0.55;
    return;
  }

  if (poseMode === 'salute' || poseMode === 'toast' || poseMode === 'point' || poseMode === 'threaten' || poseMode === 'embrace' || poseMode === 'lean') {
    rig.walkPhase += dt * 2.2;
    const breathe = Math.sin(rig.walkPhase) * 0.03;
    rig.torsoGroup.position.y = THREE.MathUtils.damp(rig.torsoGroup.position.y, 0.8 + breathe * 0.4, 8, dt);
    rig.torsoGroup.rotation.y = THREE.MathUtils.damp(rig.torsoGroup.rotation.y, poseMode === 'lean' ? 0.18 : 0, 8, dt);
    rig.torsoGroup.rotation.z = THREE.MathUtils.damp(rig.torsoGroup.rotation.z, poseMode === 'lean' ? -0.1 : 0, 8, dt);
    rig.leftLeg.rotation.x = THREE.MathUtils.damp(rig.leftLeg.rotation.x, -0.08, 8, dt);
    rig.rightLeg.rotation.x = THREE.MathUtils.damp(rig.rightLeg.rotation.x, 0.1, 8, dt);
    rig.leftKnee.rotation.x = THREE.MathUtils.damp(rig.leftKnee.rotation.x, 0.12, 8, dt);
    rig.rightKnee.rotation.x = THREE.MathUtils.damp(rig.rightKnee.rotation.x, 0.05, 8, dt);

    if (poseMode === 'salute') {
      rig.rightArm.rotation.x = THREE.MathUtils.damp(rig.rightArm.rotation.x, -1.25, 10, dt);
      rig.rightArm.rotation.z = THREE.MathUtils.damp(rig.rightArm.rotation.z, 0.35, 10, dt);
      rig.rightElbow.rotation.x = THREE.MathUtils.damp(rig.rightElbow.rotation.x, -1.7, 10, dt);
    } else if (poseMode === 'toast') {
      rig.rightArm.rotation.x = THREE.MathUtils.damp(rig.rightArm.rotation.x, -1.05 + breathe, 10, dt);
      rig.rightElbow.rotation.x = THREE.MathUtils.damp(rig.rightElbow.rotation.x, -0.75, 10, dt);
    } else if (poseMode === 'point' || poseMode === 'threaten') {
      rig.rightArm.rotation.x = THREE.MathUtils.damp(rig.rightArm.rotation.x, -1.45, 12, dt);
      rig.rightElbow.rotation.x = THREE.MathUtils.damp(rig.rightElbow.rotation.x, -0.15, 12, dt);
    } else if (poseMode === 'embrace') {
      rig.leftArm.rotation.x = THREE.MathUtils.damp(rig.leftArm.rotation.x, -0.85, 10, dt);
      rig.rightArm.rotation.x = THREE.MathUtils.damp(rig.rightArm.rotation.x, -0.85, 10, dt);
      rig.leftElbow.rotation.x = THREE.MathUtils.damp(rig.leftElbow.rotation.x, -0.95, 10, dt);
      rig.rightElbow.rotation.x = THREE.MathUtils.damp(rig.rightElbow.rotation.x, -0.95, 10, dt);
    }
    return;
  }

  const aimingPose = isAiming || poseMode === 'aim';
  rig.torsoGroup.rotation.x = THREE.MathUtils.damp(
    rig.torsoGroup.rotation.x,
    poseMode === 'sprint' || speed > 8 ? 0.14 : 0,
    10,
    dt
  );
  rig.rightArm.rotation.z = THREE.MathUtils.damp(rig.rightArm.rotation.z, 0, 12, dt);
  rig.leftArm.rotation.z = THREE.MathUtils.damp(rig.leftArm.rotation.z, 0, 12, dt);

  if (speed > 0.4) {
    // Procedural mocap-inspired locomotion cycle with pelvic twist, counter-arm swing, and knee/elbow flexion
    rig.walkPhase += dt * Math.min(14.5, speed * 1.48);
    const s = Math.sin(rig.walkPhase);
    const c = Math.cos(rig.walkPhase);
    const amp = poseMode === 'nightlife' ? 0.46 : Math.min(0.82, 0.42 + speed * 0.032);
    const swing = s * amp;

    rig.leftLeg.rotation.x = swing;
    rig.rightLeg.rotation.x = -swing;
    // Knee bends smoothly during leg pass-through
    rig.leftKnee.rotation.x = Math.max(0.05, -c * 0.58 + 0.25);
    rig.rightKnee.rotation.x = Math.max(0.05, c * 0.58 + 0.25);

    rig.leftArm.rotation.x = -swing * 0.72;
    rig.leftElbow.rotation.x = -0.35 - Math.max(0, s) * 0.42;

    if (aimingPose) {
      rig.rightArm.rotation.x = THREE.MathUtils.damp(rig.rightArm.rotation.x, -Math.PI / 2.25, 14, dt);
      rig.rightElbow.rotation.x = THREE.MathUtils.damp(rig.rightElbow.rotation.x, -0.22, 14, dt);
    } else {
      rig.rightArm.rotation.x = swing * 0.72;
      rig.rightElbow.rotation.x = -0.35 - Math.max(0, -s) * 0.42;
    }

    rig.torsoGroup.position.y = 0.8 + Math.abs(c) * 0.055;
    rig.torsoGroup.rotation.y = -s * 0.11;
    rig.torsoGroup.rotation.z = poseMode === 'nightlife' ? s * 0.065 : s * 0.025;
    rig.headGroup.rotation.y = s * 0.06;
  } else {
    // Natural breathing mocap idle stance
    rig.walkPhase += dt * 1.65;
    const breath = Math.sin(rig.walkPhase);
    rig.leftLeg.rotation.x = THREE.MathUtils.damp(rig.leftLeg.rotation.x, -0.05, 10, dt);
    rig.rightLeg.rotation.x = THREE.MathUtils.damp(rig.rightLeg.rotation.x, 0.06, 10, dt);
    rig.leftKnee.rotation.x = THREE.MathUtils.damp(rig.leftKnee.rotation.x, 0.06, 10, dt);
    rig.rightKnee.rotation.x = THREE.MathUtils.damp(rig.rightKnee.rotation.x, 0.04, 10, dt);
    rig.leftArm.rotation.x = THREE.MathUtils.damp(rig.leftArm.rotation.x, breath * 0.025, 10, dt);
    rig.leftElbow.rotation.x = THREE.MathUtils.damp(rig.leftElbow.rotation.x, -0.18, 10, dt);
    rig.rightArm.rotation.x = THREE.MathUtils.damp(
      rig.rightArm.rotation.x,
      aimingPose ? -Math.PI / 2.2 : -breath * 0.025,
      12,
      dt
    );
    rig.rightElbow.rotation.x = THREE.MathUtils.damp(
      rig.rightElbow.rotation.x,
      aimingPose ? -0.18 : -0.18,
      12,
      dt
    );
    rig.torsoGroup.position.y = THREE.MathUtils.damp(rig.torsoGroup.position.y, 0.8 + breath * 0.012, 10, dt);
    rig.torsoGroup.rotation.y = THREE.MathUtils.damp(rig.torsoGroup.rotation.y, 0, 10, dt);
    rig.torsoGroup.rotation.z = THREE.MathUtils.damp(rig.torsoGroup.rotation.z, 0, 10, dt);
    rig.headGroup.rotation.y = THREE.MathUtils.damp(rig.headGroup.rotation.y, Math.sin(rig.walkPhase * 0.5) * 0.06, 6, dt);
  }
}

export interface VehicleRig {
  root: THREE.Group;
  chassis: THREE.Group;
  bodyMat: THREE.MeshPhysicalMaterial;
  brakeLightMat: THREE.MeshBasicMaterial;
  frontWheels: THREE.Mesh[];
  allWheels: THREE.Mesh[];
  beaconRedMat?: THREE.MeshBasicMaterial;
  beaconBlueMat?: THREE.MeshBasicMaterial;
  lightRed?: THREE.PointLight;
  lightBlue?: THREE.PointLight;
}

export function createChinatownSportsCar(castShadow: boolean): VehicleRig {
  const root = new THREE.Group();
  const chassis = new THREE.Group();
  root.add(chassis);

  const carShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(2.75, 5.25),
    new THREE.MeshBasicMaterial({ color: 0x04050a, transparent: true, opacity: 0.45, depthWrite: false })
  );
  carShadow.rotation.x = -Math.PI / 2;
  carShadow.position.y = 0.04;
  root.add(carShadow);

  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: 0xd90429,
    metalness: 0.42,
    roughness: 0.25,
    clearcoat: 0.72,
    clearcoatRoughness: 0.16,
  });

  const lowerChassis = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.56, 4.72), bodyMat);
  lowerChassis.position.y = 0.5;
  lowerChassis.castShadow = castShadow;
  chassis.add(lowerChassis);

  // Sculpted sloped nose + fender haunches
  const nose = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.24, 1.48), bodyMat);
  nose.position.set(0, 0.76, 1.56);
  nose.rotation.x = 0.11;
  chassis.add(nose);

  const rearDeck = new THREE.Mesh(new THREE.BoxGeometry(2.08, 0.22, 1.3), bodyMat);
  rearDeck.position.set(0, 0.8, -1.6);
  chassis.add(rearDeck);

  // Tinted aerodynamic greenhouse cabin + pillars
  const cabin = new THREE.Mesh(
    new THREE.BoxGeometry(1.66, 0.5, 2.15),
    new THREE.MeshStandardMaterial({ color: 0x0b1220, roughness: 0.14, metalness: 0.88 })
  );
  cabin.position.set(0, 1.04, -0.24);
  chassis.add(cabin);

  const roofCap = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.08, 1.5), bodyMat);
  roofCap.position.set(0, 1.3, -0.32);
  chassis.add(roofCap);

  // Side intake strakes (Testarossa / 1986 wedge DNA)
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.45, metalness: 0.4 });
  [-1.08, 1.08].forEach((xOff) => {
    const strake = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.32, 1.75), trimMat);
    strake.position.set(xOff, 0.54, -0.15);
    chassis.add(strake);

    const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.1, 0.14), bodyMat);
    mirror.position.set(xOff * 0.9, 0.96, 0.55);
    chassis.add(mirror);
  });

  // Front grille + rear bumper
  const grille = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.18, 0.08), trimMat);
  grille.position.set(0, 0.42, 2.38);
  chassis.add(grille);

  const spoiler = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.09, 0.44), bodyMat);
  spoiler.position.set(0, 1.08, -2.12);
  chassis.add(spoiler);

  const exhaustGeo = new THREE.CylinderGeometry(0.085, 0.085, 0.34, 8);
  exhaustGeo.rotateX(Math.PI / 2);
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.94, roughness: 0.14 });
  [-0.65, 0.65].forEach((ex) => {
    const pipe = new THREE.Mesh(exhaustGeo, chromeMat);
    pipe.position.set(ex, 0.28, -2.42);
    chassis.add(pipe);
  });

  const brakeLightMat = new THREE.MeshBasicMaterial({ color: 0xc21e1e });
  const tailLights = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.15, 0.06), brakeLightMat);
  tailLights.position.set(0, 0.64, -2.37);
  chassis.add(tailLights);

  const headLensMat = new THREE.MeshBasicMaterial({ color: 0xfef3c7 });
  [-0.72, 0.72].forEach((hx) => {
    const lens = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.14, 0.06), headLensMat);
    lens.position.set(hx, 0.56, 2.37);
    chassis.add(lens);
  });

  const wheelGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.38, 16);
  wheelGeo.rotateZ(Math.PI / 2);
  const wheelMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.82 });
  const rimGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.4, 10);
  rimGeo.rotateZ(Math.PI / 2);

  const frontWheels: THREE.Mesh[] = [];
  const allWheels: THREE.Mesh[] = [];
  const wheelPositions = [
    [-1.06, 0.42, 1.44, true],
    [1.06, 0.42, 1.44, true],
    [-1.06, 0.42, -1.44, false],
    [1.06, 0.42, -1.44, false],
  ] as const;

  wheelPositions.forEach(([wx, wy, wz, isFront]) => {
    const w = new THREE.Mesh(wheelGeo, wheelMat);
    w.position.set(wx, wy, wz);
    w.castShadow = castShadow;
    const rim = new THREE.Mesh(rimGeo, chromeMat);
    w.add(rim);
    root.add(w);
    allWheels.push(w);
    if (isFront) frontWheels.push(w);
  });

  return { root, chassis, bodyMat, brakeLightMat, frontWheels, allWheels };
}

export function createSuvOrMilitaryRig(
  variant: 'suv' | 'military_4x4',
  colorHex: number,
  castShadow: boolean
): VehicleRig {
  const root = new THREE.Group();
  const chassis = new THREE.Group();
  root.add(chassis);

  const carShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(2.85, 5.3),
    new THREE.MeshBasicMaterial({ color: 0x04050a, transparent: true, opacity: 0.44, depthWrite: false })
  );
  carShadow.rotation.x = -Math.PI / 2;
  carShadow.position.y = 0.04;
  root.add(carShadow);

  const isMil = variant === 'military_4x4';
  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: isMil ? 0x3b4628 : colorHex,
    roughness: isMil ? 0.72 : 0.3,
    metalness: isMil ? 0.22 : 0.35,
    clearcoat: isMil ? 0.05 : 0.55,
  });

  const lower = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.8, 4.85), bodyMat);
  lower.position.y = 0.72;
  lower.castShadow = castShadow;
  chassis.add(lower);

  const cab = new THREE.Mesh(new THREE.BoxGeometry(2.12, 0.7, 2.85), bodyMat);
  cab.position.set(0, 1.42, -0.45);
  cab.castShadow = castShadow;
  chassis.add(cab);

  const windshield = new THREE.Mesh(
    new THREE.BoxGeometry(1.94, 0.44, 2.5),
    new THREE.MeshStandardMaterial({ color: 0x0b1220, roughness: 0.16, metalness: 0.82 })
  );
  windshield.position.set(0, 1.45, -0.35);
  chassis.add(windshield);

  const bullBar = new THREE.Mesh(
    new THREE.BoxGeometry(2.0, 0.48, 0.24),
    new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.48, metalness: 0.65 })
  );
  bullBar.position.set(0, 0.72, 2.52);
  chassis.add(bullBar);

  if (isMil) {
    const turretRing = new THREE.Mesh(
      new THREE.CylinderGeometry(0.55, 0.55, 0.18, 14),
      new THREE.MeshStandardMaterial({ color: 0x262e1a, roughness: 0.75 })
    );
    turretRing.position.set(0, 1.84, -0.35);
    chassis.add(turretRing);
  }

  const brakeLightMat = new THREE.MeshBasicMaterial({ color: 0xdc2626 });
  const tail = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.16, 0.06), brakeLightMat);
  tail.position.set(0, 0.84, -2.44);
  chassis.add(tail);

  const headLensMat = new THREE.MeshBasicMaterial({ color: 0xfef3c7 });
  [-0.74, 0.74].forEach((hx) => {
    const hl = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.08, 10), headLensMat);
    hl.rotation.x = Math.PI / 2;
    hl.position.set(hx, 0.78, 2.45);
    chassis.add(hl);
  });

  const wheelGeo = new THREE.CylinderGeometry(0.52, 0.52, 0.44, 14);
  wheelGeo.rotateZ(Math.PI / 2);
  const wheelMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.86 });
  const rimMat = new THREE.MeshStandardMaterial({
    color: isMil ? 0x3b4628 : 0xcbd5e1,
    metalness: isMil ? 0.3 : 0.85,
    roughness: isMil ? 0.65 : 0.22,
  });
  const rimGeo = new THREE.CylinderGeometry(0.26, 0.26, 0.46, 10);
  rimGeo.rotateZ(Math.PI / 2);

  const frontWheels: THREE.Mesh[] = [];
  const allWheels: THREE.Mesh[] = [];
  [
    [-1.16, 0.52, 1.58, true],
    [1.16, 0.52, 1.58, true],
    [-1.16, 0.52, -1.52, false],
    [1.16, 0.52, -1.52, false],
  ].forEach(([wx, wy, wz, isFront]) => {
    const w = new THREE.Mesh(wheelGeo, wheelMat);
    w.position.set(wx as number, wy as number, wz as number);
    w.castShadow = castShadow;
    w.add(new THREE.Mesh(rimGeo, rimMat));
    root.add(w);
    allWheels.push(w);
    if (isFront) frontWheels.push(w);
  });

  return { root, chassis, bodyMat, brakeLightMat, frontWheels, allWheels };
}

export function createTrafficVehicle(
  variant: 'sedan' | 'muscle' | 'taxi',
  colorHex: number,
  castShadow: boolean
): VehicleRig {
  const root = new THREE.Group();
  const chassis = new THREE.Group();
  root.add(chassis);

  const carShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(2.4, 4.8),
    new THREE.MeshBasicMaterial({ color: 0x04050a, transparent: true, opacity: 0.38, depthWrite: false })
  );
  carShadow.rotation.x = -Math.PI / 2;
  carShadow.position.y = 0.04;
  root.add(carShadow);

  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: variant === 'taxi' ? 0xd99b16 : colorHex,
    roughness: 0.29,
    metalness: 0.28,
    clearcoat: 0.5,
  });

  const bodyLen = variant === 'muscle' ? 4.55 : 4.35;
  const body = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.66, bodyLen), bodyMat);
  body.position.y = 0.54;
  body.castShadow = castShadow;
  chassis.add(body);

  const chromeBumper = new THREE.Mesh(
    new THREE.BoxGeometry(2.04, 0.14, 0.14),
    new THREE.MeshStandardMaterial({ color: 0xd4d4d8, metalness: 0.9, roughness: 0.2 })
  );
  chromeBumper.position.set(0, 0.34, bodyLen / 2 + 0.04);
  chassis.add(chromeBumper);

  const cabin = new THREE.Mesh(
    new THREE.BoxGeometry(1.66, 0.52, variant === 'muscle' ? 1.9 : 2.2),
    new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.18, metalness: 0.82 })
  );
  cabin.position.set(0, 1.04, -0.15);
  chassis.add(cabin);

  const roofCap = new THREE.Mesh(
    new THREE.BoxGeometry(1.58, 0.08, variant === 'muscle' ? 1.5 : 1.75),
    bodyMat
  );
  roofCap.position.set(0, 1.32, -0.18);
  chassis.add(roofCap);

  if (variant === 'taxi') {
    const sign = new THREE.Mesh(
      new THREE.BoxGeometry(0.62, 0.22, 0.32),
      new THREE.MeshBasicMaterial({ color: 0xfef08a })
    );
    sign.position.set(0, 1.46, -0.1);
    chassis.add(sign);
  }

  const headLensMat = new THREE.MeshBasicMaterial({ color: 0xfef3c7 });
  [-0.65, 0.65].forEach((hx) => {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.14, 0.06), headLensMat);
    hl.position.set(hx, 0.58, bodyLen / 2 + 0.02);
    chassis.add(hl);
  });

  const brakeLightMat = new THREE.MeshBasicMaterial({ color: 0xdc2626 });
  const tail = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.14, 0.06), brakeLightMat);
  tail.position.set(0, 0.6, -bodyLen / 2 - 0.02);
  chassis.add(tail);

  const wheelGeo = new THREE.CylinderGeometry(0.38, 0.38, 0.32, 12);
  wheelGeo.rotateZ(Math.PI / 2);
  const wheelMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.82 });
  const frontWheels: THREE.Mesh[] = [];
  const allWheels: THREE.Mesh[] = [];

  [
    [-1.0, 0.38, 1.35, true],
    [1.0, 0.38, 1.35, true],
    [-1.0, 0.38, -1.35, false],
    [1.0, 0.38, -1.35, false],
  ].forEach(([wx, wy, wz, isFront]) => {
    const w = new THREE.Mesh(wheelGeo, wheelMat);
    w.position.set(wx as number, wy as number, wz as number);
    root.add(w);
    allWheels.push(w);
    if (isFront) frontWheels.push(w);
  });

  return { root, chassis, bodyMat, brakeLightMat, frontWheels, allWheels };
}

export function createChinatownPoliceCruiser(castShadow: boolean): VehicleRig {
  const root = new THREE.Group();
  const chassis = new THREE.Group();
  root.add(chassis);

  const carShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(2.6, 5.1),
    new THREE.MeshBasicMaterial({ color: 0x04050a, transparent: true, opacity: 0.42, depthWrite: false })
  );
  carShadow.rotation.x = -Math.PI / 2;
  carShadow.position.y = 0.04;
  root.add(carShadow);

  const bodyMat = new THREE.MeshPhysicalMaterial({ color: 0xf1f5f9, roughness: 0.28, clearcoat: 0.55 });
  const body = new THREE.Mesh(new THREE.BoxGeometry(2.12, 0.74, 4.65), bodyMat);
  body.position.y = 0.55;
  body.castShadow = castShadow;
  chassis.add(body);

  const stripe = new THREE.Mesh(
    new THREE.BoxGeometry(2.15, 0.24, 4.67),
    new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.36, metalness: 0.22 })
  );
  stripe.position.y = 0.56;
  chassis.add(stripe);

  const cabin = new THREE.Mesh(
    new THREE.BoxGeometry(1.74, 0.54, 2.2),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.16, metalness: 0.84 })
  );
  cabin.position.set(0, 1.08, -0.15);
  chassis.add(cabin);

  const roof = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.08, 1.75), bodyMat);
  roof.position.set(0, 1.36, -0.15);
  chassis.add(roof);

  const bullbar = new THREE.Mesh(
    new THREE.BoxGeometry(1.5, 0.42, 0.22),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.45, metalness: 0.65 })
  );
  bullbar.position.set(0, 0.52, 2.42);
  chassis.add(bullbar);

  const lightbar = new THREE.Mesh(
    new THREE.BoxGeometry(1.45, 0.18, 0.36),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.38, metalness: 0.4 })
  );
  lightbar.position.set(0, 1.48, 0);
  chassis.add(lightbar);

  // Use HDR emissive beacon meshes instead of PointLights (keeps total WebGL active lights <= 4!)
  const beaconRedMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
  const beaconR = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.18, 0.38), beaconRedMat);
  beaconR.position.set(-0.42, 1.49, 0);
  chassis.add(beaconR);

  const beaconBlueMat = new THREE.MeshBasicMaterial({ color: 0x3b82f6 });
  const beaconB = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.18, 0.38), beaconBlueMat);
  beaconB.position.set(0.42, 1.49, 0);
  chassis.add(beaconB);

  const brakeLightMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });

  const wheelGeo = new THREE.CylinderGeometry(0.4, 0.4, 0.34, 12);
  wheelGeo.rotateZ(Math.PI / 2);
  const wheelMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.82 });
  const frontWheels: THREE.Mesh[] = [];
  const allWheels: THREE.Mesh[] = [];
  [
    [-1.05, 0.4, 1.4, true],
    [1.05, 0.4, 1.4, true],
    [-1.05, 0.4, -1.4, false],
    [1.05, 0.4, -1.4, false],
  ].forEach(([wx, wy, wz, isFront]) => {
    const w = new THREE.Mesh(wheelGeo, wheelMat);
    w.position.set(wx as number, wy as number, wz as number);
    root.add(w);
    allWheels.push(w);
    if (isFront) frontWheels.push(w);
  });

  return {
    root,
    chassis,
    bodyMat,
    brakeLightMat,
    frontWheels,
    allWheels,
    beaconRedMat,
    beaconBlueMat,
  };
}

export interface BoatRig {
  root: THREE.Group;
  hull: THREE.Group;
  wakeMesh: THREE.Mesh;
}

export function createSpeedboatRig(accentHex: number, castShadow: boolean): BoatRig {
  const root = new THREE.Group();
  const hull = new THREE.Group();
  root.add(hull);

  const hullMat = new THREE.MeshPhysicalMaterial({
    color: 0xf1f5f9,
    roughness: 0.28,
    metalness: 0.18,
    clearcoat: 0.6,
  });

  const mainHull = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.9, 6.4), hullMat);
  mainHull.position.y = 0.45;
  mainHull.castShadow = castShadow;
  hull.add(mainHull);

  const bow = new THREE.Mesh(new THREE.ConeGeometry(1.5, 2.5, 4), hullMat);
  bow.rotation.x = Math.PI / 2;
  bow.rotation.y = Math.PI / 4;
  bow.scale.set(1.22, 1, 0.55);
  bow.position.set(0, 0.48, 4.2);
  hull.add(bow);

  const stripe = new THREE.Mesh(
    new THREE.BoxGeometry(2.66, 0.24, 6.0),
    new THREE.MeshStandardMaterial({ color: accentHex, roughness: 0.35 })
  );
  stripe.position.set(0, 0.72, 0.1);
  hull.add(stripe);

  const windshield = new THREE.Mesh(
    new THREE.BoxGeometry(1.9, 0.45, 0.9),
    new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.12, metalness: 0.85 })
  );
  windshield.position.set(0, 1.08, 0.8);
  windshield.rotation.x = -0.35;
  hull.add(windshield);

  [-0.55, 0.55].forEach((mx) => {
    const motor = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.75, 0.55),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45, metalness: 0.55 })
    );
    motor.position.set(mx, 0.7, -3.35);
    hull.add(motor);
  });

  const wakeMesh = new THREE.Mesh(
    new THREE.RingGeometry(1.4, 2.3, 14),
    new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.4, side: THREE.DoubleSide })
  );
  wakeMesh.rotation.x = -Math.PI / 2;
  wakeMesh.position.set(0, 0.08, -3.5);
  root.add(wakeMesh);

  return { root, hull, wakeMesh };
}

export function createDiveBoatRig(castShadow: boolean): BoatRig {
  const rig = createSpeedboatRig(0x06b6d4, castShadow);
  // Scuba tank rack + canopy bar + boarding platform
  [-0.75, 0.75].forEach((tx) => {
    const tank = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.14, 0.75, 10),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.35, metalness: 0.55 })
    );
    tank.position.set(tx, 1.15, -1.6);
    rig.hull.add(tank);
  });
  const arch = new THREE.Mesh(
    new THREE.TorusGeometry(1.1, 0.06, 8, 16, Math.PI),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.88, roughness: 0.22 })
  );
  arch.position.set(0, 1.0, -2.5);
  rig.hull.add(arch);
  return rig;
}

export function createMilitaryGunboatRig(castShadow: boolean): BoatRig {
  const root = new THREE.Group();
  const hull = new THREE.Group();
  root.add(hull);

  const navyMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.55, metalness: 0.45 });
  const mainHull = new THREE.Mesh(new THREE.BoxGeometry(3.0, 1.05, 7.6), navyMat);
  mainHull.position.y = 0.52;
  mainHull.castShadow = castShadow;
  hull.add(mainHull);

  const bow = new THREE.Mesh(new THREE.ConeGeometry(1.7, 2.8, 4), navyMat);
  bow.rotation.x = Math.PI / 2;
  bow.rotation.y = Math.PI / 4;
  bow.scale.set(1.22, 1, 0.55);
  bow.position.set(0, 0.54, 5.1);
  hull.add(bow);

  const armoredCab = new THREE.Mesh(
    new THREE.BoxGeometry(2.1, 1.1, 2.5),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.48, metalness: 0.5 })
  );
  armoredCab.position.set(0, 1.5, -0.3);
  hull.add(armoredCab);

  // Twin deck gun mount on bow
  const turret = new THREE.Mesh(
    new THREE.CylinderGeometry(0.45, 0.55, 0.42, 12),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4, metalness: 0.72 })
  );
  turret.position.set(0, 1.25, 2.4);
  hull.add(turret);

  const barrel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.08, 1.5, 8),
    new THREE.MeshStandardMaterial({ color: 0x18181b, metalness: 0.85, roughness: 0.25 })
  );
  barrel.rotation.x = Math.PI / 2;
  barrel.position.set(0, 1.32, 3.2);
  hull.add(barrel);

  const wakeMesh = new THREE.Mesh(
    new THREE.RingGeometry(1.6, 2.7, 14),
    new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.42, side: THREE.DoubleSide })
  );
  wakeMesh.rotation.x = -Math.PI / 2;
  wakeMesh.position.set(0, 0.08, -4.1);
  root.add(wakeMesh);

  return { root, hull, wakeMesh };
}

export function createYachtRig(castShadow: boolean): BoatRig {
  const root = new THREE.Group();
  const hull = new THREE.Group();
  root.add(hull);

  const whiteHullMat = new THREE.MeshPhysicalMaterial({
    color: 0xf1f5f9,
    roughness: 0.26,
    metalness: 0.14,
    clearcoat: 0.65,
  });

  const lowerHull = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.35, 9.6), whiteHullMat);
  lowerHull.position.y = 0.65;
  lowerHull.castShadow = castShadow;
  hull.add(lowerHull);

  const bow = new THREE.Mesh(new THREE.ConeGeometry(2.1, 3.0, 4), whiteHullMat);
  bow.rotation.x = Math.PI / 2;
  bow.rotation.y = Math.PI / 4;
  bow.scale.set(1.25, 1, 0.72);
  bow.position.set(0, 0.65, 6.2);
  hull.add(bow);

  const teakDeck = new THREE.Mesh(
    new THREE.BoxGeometry(3.4, 0.14, 9.0),
    new THREE.MeshStandardMaterial({ color: 0x7c3e18, roughness: 0.72 })
  );
  teakDeck.position.set(0, 1.36, -0.1);
  hull.add(teakDeck);

  const cabin = new THREE.Mesh(new THREE.BoxGeometry(2.9, 1.25, 4.8), whiteHullMat);
  cabin.position.set(0, 1.98, 0.4);
  hull.add(cabin);

  const cabinGlass = new THREE.Mesh(
    new THREE.BoxGeometry(2.96, 0.55, 4.1),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.14, metalness: 0.85 })
  );
  cabinGlass.position.set(0, 2.08, 0.55);
  hull.add(cabinGlass);

  const flybridge = new THREE.Mesh(
    new THREE.BoxGeometry(2.2, 0.55, 2.6),
    new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.4 })
  );
  flybridge.position.set(0, 2.85, -0.2);
  hull.add(flybridge);

  const radarArch = new THREE.Mesh(
    new THREE.TorusGeometry(1.15, 0.08, 6, 14, Math.PI),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.85, roughness: 0.25 })
  );
  radarArch.position.set(0, 3.15, -1.1);
  hull.add(radarArch);

  const wakeMesh = new THREE.Mesh(
    new THREE.RingGeometry(1.9, 3.1, 16),
    new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.36, side: THREE.DoubleSide })
  );
  wakeMesh.rotation.x = -Math.PI / 2;
  wakeMesh.position.set(0, 0.08, -5.2);
  root.add(wakeMesh);

  return { root, hull, wakeMesh };
}

export function createSkiffRig(accentHex: number, castShadow: boolean): BoatRig {
  const root = new THREE.Group();
  const hull = new THREE.Group();
  root.add(hull);

  const hullMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.62, metalness: 0.18 });
  const mainHull = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.72, 5.4), hullMat);
  mainHull.position.y = 0.36;
  mainHull.castShadow = castShadow;
  hull.add(mainHull);

  const bow = new THREE.Mesh(new THREE.ConeGeometry(1.28, 2.1, 4), hullMat);
  bow.rotation.x = Math.PI / 2;
  bow.rotation.y = Math.PI / 4;
  bow.scale.set(1.2, 1, 0.52);
  bow.position.set(0, 0.38, 3.6);
  hull.add(bow);

  const trim = new THREE.Mesh(
    new THREE.BoxGeometry(2.26, 0.18, 5.0),
    new THREE.MeshStandardMaterial({ color: accentHex, roughness: 0.4 })
  );
  trim.position.set(0, 0.62, 0);
  hull.add(trim);

  const consoleBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.9, 1.05, 0.9),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.45 })
  );
  consoleBox.position.set(0, 0.95, 0.2);
  hull.add(consoleBox);

  const wakeMesh = new THREE.Mesh(
    new THREE.RingGeometry(1.1, 1.9, 12),
    new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.38, side: THREE.DoubleSide })
  );
  wakeMesh.rotation.x = -Math.PI / 2;
  wakeMesh.position.set(0, 0.08, -2.9);
  root.add(wakeMesh);

  return { root, hull, wakeMesh };
}

export function createCustomsPatrolBoatRig(castShadow: boolean): BoatRig {
  const rig = createSpeedboatRig(0xef4444, castShadow);
  const beacon = new THREE.Mesh(
    new THREE.BoxGeometry(0.6, 0.28, 0.3),
    new THREE.MeshBasicMaterial({ color: 0xf97316 })
  );
  beacon.position.set(0, 1.48, 0.5);
  rig.hull.add(beacon);
  return rig;
}

export interface PlaneRig {
  root: THREE.Group;
  props: THREE.Mesh[];
}

function createLatheHullGeometry(profile: Array<[number, number]>, radialSegments = 18): THREE.LatheGeometry {
  const pts = profile.map(([r, z]) => new THREE.Vector2(Math.max(0.001, r), z));
  const geo = new THREE.LatheGeometry(pts, radialSegments);
  // Orient Lathe Y-axis along +Z (forward)
  geo.rotateX(Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

function createSweptWingGeometry(
  halfSpan: number,
  rootLeadingZ: number,
  rootTrailingZ: number,
  tipLeadingZ: number,
  tipTrailingZ: number,
  thickness = 0.16,
  dihedral = 0.25
): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(-halfSpan, tipTrailingZ);
  shape.lineTo(-halfSpan, tipLeadingZ);
  shape.lineTo(0, rootLeadingZ);
  shape.lineTo(halfSpan, tipLeadingZ);
  shape.lineTo(halfSpan, tipTrailingZ);
  shape.lineTo(0, rootTrailingZ);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: 0.045,
    bevelSize: 0.06,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -thickness * 0.5);
  geo.rotateX(Math.PI / 2);

  // Subtle wing dihedral & spanwise thickness taper
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const spanNorm = Math.min(1, Math.abs(x) / Math.max(0.1, halfSpan));
    pos.setY(i, y * (1 - spanNorm * 0.45) + spanNorm * dihedral);
  }
  geo.computeVertexNormals();
  return geo;
}

function createSweptFinGeometry(height: number, rootChord: number, tipChord: number, sweepBack: number, thickness = 0.14): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.lineTo(-rootChord, 0);
  shape.lineTo(-rootChord - sweepBack, height);
  shape.lineTo(-rootChord - sweepBack + tipChord, height);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.03,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -thickness * 0.5);
  // Rotate so X->Z (chord along Z, forward is +), Y stays Y
  geo.rotateY(-Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

function add3BladeProp(parent: THREE.Group, x: number, y: number, z: number, radius: number): THREE.Mesh {
  const hubMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, metalness: 0.85, roughness: 0.18 });
  const bladeMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35, metalness: 0.4 });
  const spinner = new THREE.Mesh(new THREE.ConeGeometry(radius * 0.2, radius * 0.42, 12), hubMat);
  spinner.rotation.x = Math.PI / 2;
  spinner.position.set(x, y, z + radius * 0.16);
  parent.add(spinner);

  const propGroup = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.12, radius * 0.12, 0.08, 10), bladeMat);
  propGroup.rotation.x = Math.PI / 2;
  propGroup.position.set(x, y, z);

  for (let b = 0; b < 3; b++) {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.11, radius, 0.028), bladeMat);
    const angle = (b / 3) * Math.PI * 2;
    blade.position.set(Math.sin(angle) * (radius * 0.48), 0, Math.cos(angle) * (radius * 0.48));
    blade.rotation.y = -angle;
    propGroup.add(blade);
  }
  parent.add(propGroup);
  return propGroup;
}

export function createSmugglerPlaneRig(castShadow: boolean): PlaneRig {
  const root = new THREE.Group();
  const props: THREE.Mesh[] = [];

  const bodyMat = new THREE.MeshPhysicalMaterial({ color: 0xf8fafc, roughness: 0.24, metalness: 0.32, clearcoat: 0.65 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xec4899, roughness: 0.32, metalness: 0.25 });
  const tealMat = new THREE.MeshStandardMaterial({ color: 0x06b6d4, roughness: 0.28, metalness: 0.35 });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x0f172a,
    roughness: 0.08,
    metalness: 0.4,
    clearcoat: 0.9,
    transparent: true,
    opacity: 0.84,
  });
  const darkMetalMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.4, metalness: 0.7 });

  // Streamlined twin-engine Aero Commander / Cessna 310 contoured fuselage
  const fuselageGeo = createLatheHullGeometry(
    [
      [0.01, -4.9],
      [0.22, -4.3],
      [0.44, -2.8],
      [0.76, -1.0],
      [0.92, 1.4],
      [0.86, 2.7],
      [0.52, 4.1],
      [0.24, 4.75],
      [0.01, 4.95],
    ],
    18
  );
  fuselageGeo.scale(1.06, 0.96, 1.0);
  const fuselage = new THREE.Mesh(fuselageGeo, bodyMat);
  fuselage.position.set(0, 1.55, 0);
  fuselage.castShadow = castShadow;
  root.add(fuselage);

  // Racing livery cheek stripe
  const stripe = new THREE.Mesh(new THREE.CylinderGeometry(0.93, 0.78, 5.8, 16), trimMat);
  stripe.rotation.x = Math.PI / 2;
  stripe.scale.set(1.02, 1, 0.24);
  stripe.position.set(0, 1.55, 0.2);
  root.add(stripe);

  // Sculpted glazed canopy cockpit dome
  const canopy = new THREE.Mesh(new THREE.SphereGeometry(0.78, 16, 12), glassMat);
  canopy.scale.set(0.96, 0.68, 2.15);
  canopy.position.set(0, 2.08, 1.95);
  root.add(canopy);

  // Swept tapered airfoil main wings + teal wingtips + nav lights
  const wing = new THREE.Mesh(createSweptWingGeometry(6.6, 1.35, -0.85, 0.55, -0.75, 0.18, 0.38), bodyMat);
  wing.position.set(0, 1.72, 0.35);
  wing.castShadow = castShadow;
  root.add(wing);

  [-6.55, 6.55].forEach((tx, idx) => {
    const tipTank = new THREE.Mesh(
      createLatheHullGeometry(
        [
          [0.01, -0.95],
          [0.22, -0.6],
          [0.24, 0.55],
          [0.01, 1.0],
        ],
        12
      ),
      tealMat
    );
    tipTank.position.set(tx, 2.08, 0.28);
    root.add(tipTank);

    const nav = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 8, 8),
      new THREE.MeshBasicMaterial({ color: idx === 0 ? 0xef4444 : 0x22c55e })
    );
    nav.position.set(tx + (idx === 0 ? -0.18 : 0.18), 2.1, 0.45);
    root.add(nav);
  });

  // Swept vertical fin + horizontal tailplane
  const vFin = new THREE.Mesh(createSweptFinGeometry(2.1, 1.85, 0.85, 0.95, 0.12), trimMat);
  vFin.position.set(0, 1.85, -2.9);
  vFin.castShadow = castShadow;
  root.add(vFin);

  const hStab = new THREE.Mesh(createSweptWingGeometry(2.5, 0.72, -0.5, 0.15, -0.6, 0.1, 0.08), bodyMat);
  hStab.position.set(0, 1.92, -4.1);
  root.add(hStab);

  // Twin streamlined engine nacelles + 3-blade spinning props
  [-2.45, 2.45].forEach((ex) => {
    const nacelle = new THREE.Mesh(
      createLatheHullGeometry(
        [
          [0.01, -1.5],
          [0.24, -1.0],
          [0.42, 0.2],
          [0.4, 1.15],
          [0.24, 1.38],
        ],
        14
      ),
      darkMetalMat
    );
    nacelle.position.set(ex, 1.72, 0.78);
    root.add(nacelle);
    props.push(add3BladeProp(root, ex, 1.72, 2.2, 1.05));
  });

  // Grounded tricycle landing gear at y = 0
  [
    [0, 0.34, 3.3],
    [-1.45, 0.34, -0.35],
    [1.45, 0.34, -0.35],
  ].forEach(([gx, gy, gz]) => {
    const wheel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.32, 0.24, 14),
      new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.85 })
    );
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(gx, gy, gz);
    root.add(wheel);

    const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.1, 8), darkMetalMat);
    strut.position.set(gx, gy + 0.56, gz);
    root.add(strut);
  });

  return { root, props };
}

export function createSeaplaneRig(castShadow: boolean): PlaneRig {
  const root = new THREE.Group();
  const props: THREE.Mesh[] = [];

  const hullMat = new THREE.MeshPhysicalMaterial({ color: 0x0284c7, roughness: 0.28, clearcoat: 0.55 });
  const creamMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.36 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.35 });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x0f172a,
    roughness: 0.08,
    metalness: 0.45,
    clearcoat: 0.9,
    transparent: true,
    opacity: 0.84,
  });
  const strutMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.7, roughness: 0.32 });

  // Tapered DHC-2 Beaver style cabin fuselage
  const fuselageGeo = createLatheHullGeometry(
    [
      [0.01, -4.3],
      [0.24, -3.5],
      [0.52, -1.8],
      [0.86, 0.2],
      [0.9, 1.8],
      [0.78, 3.1],
      [0.58, 3.85],
      [0.01, 4.1],
    ],
    16
  );
  fuselageGeo.scale(0.96, 1.06, 1.0);
  const fuselage = new THREE.Mesh(fuselageGeo, hullMat);
  fuselage.position.set(0, 2.02, 0.1);
  fuselage.castShadow = castShadow;
  root.add(fuselage);

  // Radial engine cowling ring
  const cowl = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.72, 0.85, 16), trimMat);
  cowl.rotation.x = Math.PI / 2;
  cowl.position.set(0, 2.02, 3.72);
  root.add(cowl);

  // Wrap-around floatplane greenhouse canopy
  const cockpit = new THREE.Mesh(new THREE.SphereGeometry(0.84, 14, 12), glassMat);
  cockpit.scale.set(0.94, 0.72, 1.55);
  cockpit.position.set(0, 2.45, 1.6);
  root.add(cockpit);

  // Braced high tapered airfoil wing
  const highWing = new THREE.Mesh(createSweptWingGeometry(6.1, 1.15, -0.85, 0.8, -0.65, 0.16, 0.24), creamMat);
  highWing.position.set(0, 2.9, 0.45);
  highWing.castShadow = castShadow;
  root.add(highWing);

  [-5.75, 5.75].forEach((wx, idx) => {
    const nav = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 8, 8),
      new THREE.MeshBasicMaterial({ color: idx === 0 ? 0xef4444 : 0x22c55e })
    );
    nav.position.set(wx + (idx === 0 ? -0.35 : 0.35), 3.12, 0.65);
    root.add(nav);

    const wingStrut = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 2.15, 8), strutMat);
    wingStrut.position.set(wx * 0.42, 2.12, 0.55);
    wingStrut.rotation.z = idx === 0 ? -0.52 : 0.52;
    root.add(wingStrut);
  });

  // Swept vertical tail & horizontal stabilizer
  const tailFin = new THREE.Mesh(createSweptFinGeometry(1.95, 1.55, 0.72, 0.55, 0.11), trimMat);
  tailFin.position.set(0, 2.18, -2.6);
  root.add(tailFin);

  const hStab = new THREE.Mesh(createSweptWingGeometry(2.15, 0.65, -0.45, 0.2, -0.5, 0.09, 0), creamMat);
  hStab.position.set(0, 2.25, -3.5);
  root.add(hStab);

  props.push(add3BladeProp(root, 0, 2.02, 4.25, 1.18));

  // Twin hydrodynamic LatheGeometry pontoons grounded at y = 0
  const floatGeo = createLatheHullGeometry(
    [
      [0.01, -3.1],
      [0.18, -2.5],
      [0.34, -0.8],
      [0.38, 1.8],
      [0.24, 3.0],
      [0.01, 3.55],
    ],
    14
  );
  floatGeo.scale(0.95, 0.88, 1.0);
  [-1.28, 1.28].forEach((fx) => {
    const floatHull = new THREE.Mesh(floatGeo, creamMat);
    floatHull.position.set(fx, 0.34, 0.55);
    floatHull.castShadow = castShadow;
    root.add(floatHull);

    const floatTip = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.55, 10), trimMat);
    floatTip.rotation.x = Math.PI / 2;
    floatTip.position.set(fx, 0.36, 3.8);
    root.add(floatTip);

    [1.45, -0.65].forEach((sz) => {
      const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 1.42, 8), strutMat);
      strut.position.set(fx * 0.8, 1.05, sz);
      strut.rotation.z = fx > 0 ? 0.24 : -0.24;
      root.add(strut);
    });
  });

  return { root, props };
}

export function createLearjetRig(castShadow: boolean): PlaneRig {
  const root = new THREE.Group();
  const props: THREE.Mesh[] = [];

  const jetMat = new THREE.MeshPhysicalMaterial({
    color: 0xf8fafc,
    roughness: 0.18,
    metalness: 0.42,
    clearcoat: 0.85,
  });
  const accentMat = new THREE.MeshStandardMaterial({ color: 0xff2a85, roughness: 0.28, metalness: 0.35 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.32, metalness: 0.65 });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x090d16,
    roughness: 0.08,
    metalness: 0.5,
    clearcoat: 0.92,
    transparent: true,
    opacity: 0.86,
  });

  // Sleek needle-nosed Learjet 35 pressure fuselage
  const fuselageGeo = createLatheHullGeometry(
    [
      [0.01, -5.8],
      [0.24, -4.9],
      [0.58, -3.1],
      [0.86, -0.8],
      [0.88, 2.9],
      [0.72, 4.4],
      [0.42, 5.75],
      [0.16, 6.65],
      [0.01, 7.15],
    ],
    20
  );
  const fuselage = new THREE.Mesh(fuselageGeo, jetMat);
  fuselage.position.set(0, 1.48, 0.1);
  fuselage.castShadow = castShadow;
  root.add(fuselage);

  // Glossy hot-pink executive livery band
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.89, 0.89, 6.2, 18), accentMat);
  band.rotation.x = Math.PI / 2;
  band.scale.set(1.01, 1, 0.18);
  band.position.set(0, 1.48, 0.6);
  root.add(band);

  // Flush curved jet windshield canopy + cabin oval ports
  const cockpit = new THREE.Mesh(new THREE.SphereGeometry(0.74, 16, 12), glassMat);
  cockpit.scale.set(0.92, 0.64, 2.2);
  cockpit.position.set(0, 1.92, 4.0);
  root.add(cockpit);

  [-0.86, 0.86].forEach((wx) => {
    for (let p = 0; p < 4; p++) {
      const win = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.08, 10), glassMat);
      win.rotation.z = Math.PI / 2;
      win.position.set(wx, 1.62, 2.1 - p * 1.1);
      root.add(win);
    }
  });

  // Swept supercritical airfoil wings + wingtip auxiliary fuel tanks
  const wings = new THREE.Mesh(createSweptWingGeometry(6.3, 1.25, -1.1, -0.95, -2.55, 0.15, 0.28), jetMat);
  wings.position.set(0, 1.28, 0.25);
  wings.castShadow = castShadow;
  root.add(wings);

  const tankGeo = createLatheHullGeometry(
    [
      [0.01, -1.45],
      [0.2, -0.95],
      [0.24, 0.75],
      [0.14, 1.35],
      [0.01, 1.65],
    ],
    14
  );
  [-6.25, 6.25].forEach((tx, idx) => {
    const tipTank = new THREE.Mesh(tankGeo, accentMat);
    tipTank.position.set(tx, 1.54, -1.45);
    root.add(tipTank);

    const nav = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 8, 8),
      new THREE.MeshBasicMaterial({ color: idx === 0 ? 0xef4444 : 0x22c55e })
    );
    nav.position.set(tx + (idx === 0 ? -0.22 : 0.22), 1.54, -0.5);
    root.add(nav);
  });

  // High swept T-tail
  const tailFin = new THREE.Mesh(createSweptFinGeometry(2.55, 1.95, 1.05, 1.35, 0.13), darkMat);
  tailFin.position.set(0, 1.82, -3.5);
  tailFin.castShadow = castShadow;
  root.add(tailFin);

  const hStab = new THREE.Mesh(createSweptWingGeometry(2.45, 0.65, -0.45, -0.35, -1.25, 0.1, 0), accentMat);
  hStab.position.set(0, 4.35, -5.05);
  root.add(hStab);

  // Twin rear pylon-mounted turbofans
  const podGeo = createLatheHullGeometry(
    [
      [0.24, -1.45],
      [0.36, -0.6],
      [0.4, 0.9],
      [0.34, 1.4],
    ],
    14
  );
  [-1.18, 1.18].forEach((jx) => {
    const pod = new THREE.Mesh(podGeo, darkMat);
    pod.position.set(jx, 1.92, -3.15);
    root.add(pod);

    const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.12, 1.4), jetMat);
    pylon.position.set(jx * 0.62, 1.82, -3.1);
    root.add(pylon);

    const exhaust = new THREE.Mesh(
      new THREE.ConeGeometry(0.24, 0.9, 12),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
    );
    exhaust.rotation.x = -Math.PI / 2;
    exhaust.position.set(jx, 1.92, -4.95);
    root.add(exhaust);

    const fan = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.08, 10), accentMat);
    fan.rotation.x = Math.PI / 2;
    fan.position.set(jx, 1.92, -1.8);
    root.add(fan);
    props.push(fan);
  });

  // Grounded tricycle landing gear at y = 0
  [
    [0, 5.1],
    [-1.4, -0.5],
    [1.4, -0.5],
  ].forEach(([gx, gz]) => {
    const wheel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.28, 0.22, 14),
      new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.85 })
    );
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(gx, 0.28, gz);
    root.add(wheel);

    const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.82, 8), darkMat);
    strut.position.set(gx, 0.68, gz);
    root.add(strut);
  });

  return { root, props };
}

export function createMilitaryJetRig(castShadow: boolean): PlaneRig {
  const root = new THREE.Group();
  const props: THREE.Mesh[] = [];

  const stealthMat = new THREE.MeshStandardMaterial({
    color: 0x64748b,
    roughness: 0.38,
    metalness: 0.62,
  });
  const darkTrimMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45, metalness: 0.62 });
  const canopyMat = new THREE.MeshPhysicalMaterial({
    color: 0xfbbf24,
    roughness: 0.08,
    metalness: 0.6,
    clearcoat: 0.95,
    transparent: true,
    opacity: 0.85,
  });

  // Supersonic F-16 Falcon sculpted area-ruled fuselage & sharp radome nose
  const fuselageGeo = createLatheHullGeometry(
    [
      [0.44, -5.8],
      [0.64, -4.4],
      [0.84, -1.8],
      [0.92, 1.2],
      [0.76, 3.8],
      [0.48, 5.9],
      [0.2, 7.25],
      [0.01, 8.1],
    ],
    18
  );
  fuselageGeo.scale(1.12, 0.84, 1.0);
  const fuselage = new THREE.Mesh(fuselageGeo, stealthMat);
  fuselage.position.set(0, 1.46, 0.2);
  fuselage.castShadow = castShadow;
  root.add(fuselage);

  // Blended wing-body spine strakes & ventral chin air intake
  const intake = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.52, 3.8, 14), darkTrimMat);
  intake.rotation.x = Math.PI / 2;
  intake.scale.set(1.25, 1, 0.68);
  intake.position.set(0, 1.02, 2.35);
  root.add(intake);

  // Gold-tinted teardrop bubble canopy
  const canopy = new THREE.Mesh(new THREE.SphereGeometry(0.68, 18, 12), canopyMat);
  canopy.scale.set(0.84, 0.72, 2.75);
  canopy.position.set(0, 2.04, 2.95);
  root.add(canopy);

  // Swept cropped-delta fighter wings + wingtip Sidewinder missiles
  const deltaWings = new THREE.Mesh(createSweptWingGeometry(6.1, 2.2, -2.0, -1.1, -3.15, 0.12, 0.05), stealthMat);
  deltaWings.position.set(0, 1.44, -0.45);
  deltaWings.castShadow = castShadow;
  root.add(deltaWings);

  // Rear stabilators
  const stabs = new THREE.Mesh(createSweptWingGeometry(3.15, 0.85, -0.7, -0.65, -1.75, 0.09, -0.1), stealthMat);
  stabs.position.set(0, 1.38, -4.45);
  root.add(stabs);

  const missileGeo = createLatheHullGeometry(
    [
      [0.06, -1.2],
      [0.08, 0.95],
      [0.01, 1.28],
    ],
    10
  );
  [-6.12, 6.12].forEach((mx, idx) => {
    const missile = new THREE.Mesh(missileGeo, new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.35 }));
    missile.position.set(mx, 1.48, -2.2);
    root.add(missile);

    const warhead = new THREE.Mesh(
      new THREE.CylinderGeometry(0.085, 0.085, 0.24, 8),
      new THREE.MeshBasicMaterial({ color: 0xef4444 })
    );
    warhead.rotation.x = Math.PI / 2;
    warhead.position.set(mx, 1.48, -1.4);
    root.add(warhead);

    const navPod = new THREE.Mesh(
      new THREE.SphereGeometry(0.09, 8, 8),
      new THREE.MeshBasicMaterial({ color: idx === 0 ? 0xef4444 : 0x22c55e })
    );
    navPod.position.set(mx + (idx === 0 ? -0.14 : 0.14), 1.48, -2.85);
    root.add(navPod);
  });

  // Swept central vertical tail fin + afterburner exhaust plume
  const fin = new THREE.Mesh(createSweptFinGeometry(2.65, 2.35, 0.9, 1.35, 0.12), darkTrimMat);
  fin.position.set(0, 1.85, -3.55);
  fin.castShadow = castShadow;
  root.add(fin);

  const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.56, 1.15, 16), darkTrimMat);
  nozzle.rotation.x = Math.PI / 2;
  nozzle.position.set(0, 1.46, -5.95);
  root.add(nozzle);

  const burner = new THREE.Mesh(
    new THREE.ConeGeometry(0.42, 1.9, 14),
    new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.88 })
  );
  burner.rotation.x = -Math.PI / 2;
  burner.position.set(0, 1.46, -7.25);
  root.add(burner);

  // Tricycle fighter gear at y = 0
  [
    [0, 5.1],
    [-1.35, -0.8],
    [1.35, -0.8],
  ].forEach(([gx, gz]) => {
    const wheel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.28, 0.22, 14),
      new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.85 })
    );
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(gx, 0.28, gz);
    root.add(wheel);

    const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.92, 8), darkTrimMat);
    strut.position.set(gx, 0.72, gz);
    root.add(strut);
  });

  return { root, props };
}

export interface HeliRig {
  root: THREE.Group;
  body: THREE.Group;
  mainRotor: THREE.Group;
  tailRotor: THREE.Group;
  searchlightCone: THREE.Mesh;
}

export function createHelicopterRig(variant: 'police' | 'syndicate' | 'military', castShadow: boolean): HeliRig {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);

  const primaryHex = variant === 'police' ? 0x1d4ed8 : variant === 'military' ? 0x3b4628 : 0x0f172a;
  const accentHex = variant === 'police' ? 0xf8fafc : variant === 'military' ? 0x1f2937 : 0xff2a85;
  const hullMat = new THREE.MeshPhysicalMaterial({
    color: primaryHex,
    roughness: variant === 'military' ? 0.62 : 0.26,
    metalness: 0.42,
    clearcoat: variant === 'military' ? 0.12 : 0.72,
  });
  const accentMat = new THREE.MeshStandardMaterial({ color: accentHex, roughness: 0.35, metalness: 0.45 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.5, metalness: 0.7 });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x0ea5e9,
    roughness: 0.08,
    metalness: 0.35,
    clearcoat: 0.92,
    transparent: true,
    opacity: 0.76,
  });

  // Teardrop cabin pod via LatheGeometry
  const podGeo = createLatheHullGeometry(
    [
      [0.12, -2.4],
      [0.65, -1.65],
      [1.12, -0.35],
      [1.16, 1.05],
      [0.92, 2.25],
      [0.44, 3.05],
      [0.01, 3.35],
    ],
    18
  );
  podGeo.scale(0.95, 1.08, 1.0);
  const pod = new THREE.Mesh(podGeo, hullMat);
  pod.position.set(0, 1.65, 0.3);
  pod.castShadow = castShadow;
  body.add(pod);

  // Wrap-around helicopter observation bubble windshield
  const glass = new THREE.Mesh(new THREE.SphereGeometry(1.04, 16, 12), glassMat);
  glass.scale.set(0.92, 0.78, 1.52);
  glass.position.set(0, 1.85, 1.72);
  body.add(glass);

  // Overhead twin-turbine housing + exhausts
  const cowl = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.72, 2.4, 14), accentMat);
  cowl.rotation.x = Math.PI / 2;
  cowl.position.set(0, 2.75, -0.2);
  body.add(cowl);

  // Tapered tailboom + vertical fin + horizontal stabilizers
  const boom = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.42, 4.9, 12), hullMat);
  boom.rotation.x = Math.PI / 2;
  boom.position.set(0, 1.92, -3.55);
  boom.castShadow = castShadow;
  body.add(boom);

  const fin = new THREE.Mesh(createSweptFinGeometry(1.55, 0.95, 0.45, 0.42, 0.1), accentMat);
  fin.position.set(0, 1.92, -5.4);
  body.add(fin);

  const hStab = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.08, 0.55), accentMat);
  hStab.position.set(0, 1.92, -4.6);
  body.add(hStab);

  // Twin tubular landing skids resting cleanly at y = 0
  [-0.98, 0.98].forEach((sx) => {
    const skid = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 4.6, 8), darkMat);
    skid.rotation.x = Math.PI / 2;
    skid.position.set(sx, 0.07, 0.45);
    body.add(skid);

    [-0.95, 1.45].forEach((sz) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.9, 8), darkMat);
      leg.position.set(sx * 0.85, 0.46, sz);
      leg.rotation.z = sx > 0 ? 0.25 : -0.25;
      body.add(leg);
    });
  });

  if (variant === 'military') {
    [-1.45, 1.45].forEach((px) => {
      const stubWing = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.12, 0.8), accentMat);
      stubWing.position.set(px * 0.72, 1.55, 0.35);
      body.add(stubWing);

      const rocketPod = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 1.5, 12), darkMat);
      rocketPod.rotation.x = Math.PI / 2;
      rocketPod.position.set(px, 1.38, 0.45);
      body.add(rocketPod);
    });
  } else if (variant === 'police') {
    const strobe = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.14, 0.25), new THREE.MeshBasicMaterial({ color: 0x3b82f6 }));
    strobe.position.set(0, 1.0, 2.75);
    body.add(strobe);
  }

  // Main 4-blade rotor mast
  const mainRotor = new THREE.Group();
  mainRotor.position.set(0, 3.25, 0.15);
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.5, 10), darkMat);
  mast.position.y = -0.18;
  mainRotor.add(mast);
  for (let b = 0; b < 4; b++) {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.04, 0.26), darkMat);
    blade.rotation.y = (b / 4) * Math.PI;
    mainRotor.add(blade);
  }
  body.add(mainRotor);

  // Tail rotor
  const tailRotor = new THREE.Group();
  tailRotor.position.set(0.24, 2.25, -5.85);
  for (let b = 0; b < 2; b++) {
    const tBlade = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.45, 0.14), darkMat);
    tBlade.rotation.x = (b / 2) * Math.PI;
    tailRotor.add(tBlade);
  }
  body.add(tailRotor);

  // Nose searchlight lens & volumetric beam cone
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 10), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
  lamp.position.set(0, 0.92, 3.1);
  body.add(lamp);

  const searchlightCone = new THREE.Mesh(
    new THREE.ConeGeometry(4.2, 24, 16, 1, true),
    new THREE.MeshBasicMaterial({
      color: 0xfef9c3,
      transparent: true,
      opacity: 0.11,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  searchlightCone.rotation.x = Math.PI * 0.66;
  searchlightCone.position.set(0, -5.5, 11.5);
  searchlightCone.visible = false;
  body.add(searchlightCone);

  return { root, body, mainRotor, tailRotor, searchlightCone };
}

export interface SubmarineRig {
  root: THREE.Group;
  hull: THREE.Group;
  prop: THREE.Group;
  floodBeam: THREE.Mesh;
}

export function createSubmarineRig(variant: 'narco' | 'military', castShadow: boolean): SubmarineRig {
  const root = new THREE.Group();
  const hull = new THREE.Group();
  root.add(hull);

  const isMil = variant === 'military';
  const hullMat = new THREE.MeshPhysicalMaterial({
    color: isMil ? 0x1e293b : 0x0f172a,
    roughness: isMil ? 0.52 : 0.3,
    metalness: 0.45,
    clearcoat: isMil ? 0.2 : 0.65,
  });
  const stripeMat = new THREE.MeshStandardMaterial({
    color: isMil ? 0xf59e0b : 0x00f0ff,
    roughness: 0.35,
    metalness: 0.4,
  });

  // Hydrodynamic tear-drop LatheGeometry submarine pressure hull
  const bodyGeo = createLatheHullGeometry(
    [
      [0.02, -5.2],
      [0.32, -4.4],
      [0.78, -2.9],
      [1.12, -1.0],
      [1.18, 1.4],
      [1.06, 2.9],
      [0.74, 4.1],
      [0.34, 4.75],
      [0.02, 5.05],
    ],
    22
  );
  bodyGeo.scale(1.05, 0.96, 1.0);
  const pressureHull = new THREE.Mesh(bodyGeo, hullMat);
  pressureHull.position.y = 0.2;
  pressureHull.castShadow = castShadow;
  hull.add(pressureHull);

  // Accent band & illuminated observation portholes
  const band = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 0.35, 20), stripeMat);
  band.rotation.x = Math.PI / 2;
  band.position.set(0, 0.2, 2.35);
  hull.add(band);

  [-1.08, 1.08].forEach((px) => {
    for (let i = 0; i < 3; i++) {
      const port = new THREE.Mesh(
        new THREE.SphereGeometry(0.14, 10, 10),
        new THREE.MeshBasicMaterial({ color: isMil ? 0xfacc15 : 0x22d3ee })
      );
      port.position.set(px, 0.35, 1.2 - i * 1.4);
      hull.add(port);
    }
  });

  // Fairwater sail / conning tower + dual hydroplanes + periscopes
  const sail = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.6, 1.45, 14), hullMat);
  sail.scale.set(0.85, 1, 2.2);
  sail.position.set(0, 1.48, 0.6);
  hull.add(sail);

  const hydroplanes = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.08, 0.65), stripeMat);
  hydroplanes.position.set(0, 1.65, 0.75);
  hull.add(hydroplanes);

  [-0.14, 0.14].forEach((mx, idx) => {
    const mast = new THREE.Mesh(
      new THREE.CylinderGeometry(0.04, 0.04, idx === 0 ? 1.15 : 0.85, 8),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.88, roughness: 0.2 })
    );
    mast.position.set(mx, 2.55, 0.85 - idx * 0.35);
    hull.add(mast);
  });

  // Stern cruciform stabilizers & brass 5-blade shrouded screw
  const sternVert = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.1, 1.1), stripeMat);
  sternVert.position.set(0, 0.2, -4.35);
  hull.add(sternVert);

  const sternHoriz = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.1, 1.1), hullMat);
  sternHoriz.position.set(0, 0.2, -4.35);
  hull.add(sternHoriz);

  const shroud = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.06, 8, 16), stripeMat);
  shroud.position.set(0, 0.2, -5.22);
  hull.add(shroud);

  const prop = new THREE.Group();
  prop.position.set(0, 0.2, -5.22);
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.88, roughness: 0.22 });
  for (let b = 0; b < 5; b++) {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.68, 0.03), brassMat);
    blade.rotation.z = (b / 5) * Math.PI * 2;
    prop.add(blade);
  }
  hull.add(prop);

  // Bow floodlight lens & underwater beam cone
  const noseLamp = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 12), new THREE.MeshBasicMaterial({ color: 0xe0f2fe }));
  noseLamp.position.set(0, 0.2, 4.98);
  hull.add(noseLamp);

  const floodBeam = new THREE.Mesh(
    new THREE.ConeGeometry(4.5, 22, 18, 1, true),
    new THREE.MeshBasicMaterial({
      color: 0x67e8f9,
      transparent: true,
      opacity: 0.15,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  floodBeam.rotation.x = -Math.PI / 2;
  floodBeam.position.set(0, 0.2, 16.0);
  hull.add(floodBeam);

  return { root, hull, prop, floodBeam };
}

export interface TankRig {
  root: THREE.Group;
  turret: THREE.Group;
  muzzlePoint: THREE.Object3D;
}

export function createTankRig(castShadow: boolean): TankRig {
  const root = new THREE.Group();
  const oliveMat = new THREE.MeshStandardMaterial({ color: 0x46543a, roughness: 0.72, metalness: 0.25 });
  const darkOliveMat = new THREE.MeshStandardMaterial({ color: 0x2f3a27, roughness: 0.78, metalness: 0.22 });
  const trackMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.88, metalness: 0.35 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.42, metalness: 0.68 });

  // Heavy lower & upper sloped armored hull
  const lowerHull = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.9, 6.2), darkOliveMat);
  lowerHull.position.set(0, 0.85, 0);
  lowerHull.castShadow = castShadow;
  root.add(lowerHull);

  const upperDeck = new THREE.Mesh(new THREE.BoxGeometry(3.55, 0.55, 6.5), oliveMat);
  upperDeck.position.set(0, 1.48, -0.05);
  upperDeck.castShadow = castShadow;
  root.add(upperDeck);

  // Sloped front glacis plate + twin headlights
  const glacis = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.45, 1.55), oliveMat);
  glacis.rotation.x = 0.42;
  glacis.position.set(0, 1.18, 2.75);
  root.add(glacis);

  [-1.18, 1.18].forEach((hx) => {
    const lamp = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.14, 0.16, 10),
      new THREE.MeshBasicMaterial({ color: 0xfef08a })
    );
    lamp.rotation.x = Math.PI / 2;
    lamp.position.set(hx, 1.48, 3.24);
    root.add(lamp);
  });

  // Armored side track skirts + 5 road wheels per side
  [-1.95, 1.95].forEach((sx) => {
    const tread = new THREE.Mesh(new THREE.BoxGeometry(0.75, 1.05, 6.65), trackMat);
    tread.position.set(sx, 0.56, 0);
    tread.castShadow = castShadow;
    root.add(tread);

    const skirt = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.62, 6.45), oliveMat);
    skirt.position.set(sx + (sx > 0 ? 0.36 : -0.36), 0.92, 0);
    root.add(skirt);

    for (let w = 0; w < 5; w++) {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.28, 12), steelMat);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(sx + (sx > 0 ? 0.22 : -0.22), 0.42, -2.35 + w * 1.18);
      root.add(wheel);
    }
  });

  // Rear engine louver grille
  const grille = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.1, 1.45), steelMat);
  grille.position.set(0, 1.78, -2.25);
  root.add(grille);

  // Rotating composite turret + 120mm main cannon + cupola HMG
  const turret = new THREE.Group();
  turret.position.set(0, 1.78, 0.15);
  root.add(turret);

  const turretCore = new THREE.Mesh(new THREE.BoxGeometry(2.75, 0.95, 3.45), oliveMat);
  turretCore.position.set(0, 0.48, -0.15);
  turretCore.castShadow = castShadow;
  turret.add(turretCore);

  const cheekL = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.88, 1.35), darkOliveMat);
  cheekL.rotation.y = 0.28;
  cheekL.position.set(-0.82, 0.48, 1.32);
  turret.add(cheekL);

  const cheekR = cheekL.clone();
  cheekR.rotation.y = -0.28;
  cheekR.position.x = 0.82;
  turret.add(cheekR);

  const mantlet = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.52, 0.72), steelMat);
  mantlet.position.set(0, 0.48, 1.88);
  turret.add(mantlet);

  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 4.45, 12), oliveMat);
  barrel.rotation.x = Math.PI / 2;
  barrel.position.set(0, 0.48, 4.05);
  barrel.castShadow = castShadow;
  turret.add(barrel);

  const boreEvac = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.65, 12), darkOliveMat);
  boreEvac.rotation.x = Math.PI / 2;
  boreEvac.position.set(0, 0.48, 3.4);
  turret.add(boreEvac);

  const cupola = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.46, 0.34, 12), steelMat);
  cupola.position.set(0.55, 1.08, -0.35);
  turret.add(cupola);

  const pintleGun = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.16, 1.05), trackMat);
  pintleGun.position.set(0.55, 1.34, 0.1);
  turret.add(pintleGun);

  const muzzlePoint = new THREE.Object3D();
  muzzlePoint.position.set(0, 0.48, 6.35);
  turret.add(muzzlePoint);

  return { root, turret, muzzlePoint };
}

export function createCastilloMorroRig(castShadow: boolean): THREE.Group {
  const g = new THREE.Group();
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0xc8b59b, roughness: 0.9, metalness: 0.04 });
  const darkStoneMat = new THREE.MeshStandardMaterial({ color: 0x8b7b66, roughness: 0.92, metalness: 0.05 });
  const roofTileMat = new THREE.MeshStandardMaterial({ color: 0x9a3412, roughness: 0.78 });
  const bronzeMat = new THREE.MeshStandardMaterial({ color: 0x292524, metalness: 0.78, roughness: 0.35 });

  // Star-bastion stone seawall plinth
  const baseBastion = new THREE.Mesh(new THREE.BoxGeometry(28, 7.5, 24), stoneMat);
  baseBastion.position.set(0, 3.75, 0);
  baseBastion.castShadow = castShadow;
  g.add(baseBastion);

  // Crenellated battlements & bartizan corner turrets
  [
    [-13.2, -11.2],
    [13.2, -11.2],
    [-13.2, 11.2],
    [13.2, 11.2],
  ].forEach(([tx, tz]) => {
    const turret = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.4, 9.8, 12), darkStoneMat);
    turret.position.set(tx, 5.2, tz);
    turret.castShadow = castShadow;
    g.add(turret);

    const dome = new THREE.Mesh(new THREE.SphereGeometry(1.72, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), roofTileMat);
    dome.position.set(tx, 10.1, tz);
    g.add(dome);
  });

  // Historic coastal bronze cannons overlooking Florida Straits
  [-6, 0, 6].forEach((cz) => {
    const cannon = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.38, 2.8, 10), bronzeMat);
    cannon.rotation.z = Math.PI / 2;
    cannon.position.set(-14.2, 7.9, cz);
    g.add(cannon);
  });

  // Towering 26m El Morro Lighthouse + amber beacon lamp
  const tower = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 3.2, 22, 16), stoneMat);
  tower.position.set(2, 18.0, -2);
  tower.castShadow = castShadow;
  g.add(tower);

  const stripe = new THREE.Mesh(new THREE.CylinderGeometry(2.55, 2.8, 3.2, 16), roofTileMat);
  stripe.position.set(2, 19.5, -2);
  g.add(stripe);

  const lanternRoom = new THREE.Mesh(
    new THREE.CylinderGeometry(2.35, 2.35, 2.6, 12),
    new THREE.MeshBasicMaterial({ color: 0xfef08a })
  );
  lanternRoom.position.set(2, 30.2, -2);
  g.add(lanternRoom);

  const cap = new THREE.Mesh(new THREE.ConeGeometry(2.6, 2.2, 12), darkStoneMat);
  cap.position.set(2, 32.5, -2);
  g.add(cap);

  return g;
}

export function createCapitolioDomeRig(castShadow: boolean): THREE.Group {
  const g = new THREE.Group();
  const marbleMat = new THREE.MeshStandardMaterial({ color: 0xe7dfd1, roughness: 0.65, metalness: 0.08 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xd6c7b2, roughness: 0.72 });
  const goldDomeMat = new THREE.MeshStandardMaterial({ color: 0xd4a437, metalness: 0.78, roughness: 0.24 });

  // Monumental limestone steps & podium
  const podium = new THREE.Mesh(new THREE.BoxGeometry(36, 2.4, 24), trimMat);
  podium.position.set(0, 1.2, 0);
  g.add(podium);

  // Twin Neoclassical wings
  const mainWing = new THREE.Mesh(new THREE.BoxGeometry(32, 9.6, 18), marbleMat);
  mainWing.position.set(0, 7.2, 0);
  mainWing.castShadow = castShadow;
  g.add(mainWing);

  // Grand pediment portico with fluted pillars
  for (let i = -3; i <= 3; i++) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.52, 8.8, 12), marbleMat);
    col.position.set(i * 2.1, 6.8, 10.2);
    col.castShadow = castShadow;
    g.add(col);
  }
  const pediment = new THREE.Mesh(new THREE.ConeGeometry(8.6, 3.2, 4), trimMat);
  pediment.rotation.y = Math.PI / 4;
  pediment.scale.set(1.2, 1, 0.35);
  pediment.position.set(0, 12.6, 10.2);
  g.add(pediment);

  // Colonnaded rotunda drum + ribbed golden-bronze Capitolio dome
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(6.2, 6.5, 7.5, 20), marbleMat);
  drum.position.set(0, 15.6, 0);
  g.add(drum);

  const dome = new THREE.Mesh(new THREE.SphereGeometry(5.9, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2), goldDomeMat);
  dome.scale.set(1, 1.35, 1);
  dome.position.set(0, 19.2, 0);
  dome.castShadow = castShadow;
  g.add(dome);

  const cupola = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.35, 2.6, 10), goldDomeMat);
  cupola.position.set(0, 28.0, 0);
  g.add(cupola);

  return g;
}

export function createColonialTownhouseRig(
  w: number,
  d: number,
  h: number,
  wallHex: number,
  shutterHex: number,
  roofHex: number,
  textures: ProceduralTexturePack,
  castShadow: boolean
): THREE.Group {
  const g = new THREE.Group();
  const wallMat = new THREE.MeshStandardMaterial({
    color: wallHex,
    map: textures.facadeMap,
    normalMap: textures.facadeNormal,
    normalScale: new THREE.Vector2(0.85, 0.85),
    roughness: 0.76,
    metalness: 0.06,
  });
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.45, metalness: 0.72 });
  const shutterMat = new THREE.MeshStandardMaterial({ color: shutterHex, roughness: 0.65 });
  const roofMat = new THREE.MeshStandardMaterial({ color: roofHex, roughness: 0.78 });

  const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wallMat);
  body.position.y = h / 2;
  body.castShadow = castShadow;
  g.add(body);

  // Ground-floor arched arcade columns
  const colCount = Math.max(3, Math.floor(w / 4.2));
  for (let i = 0; i < colCount; i++) {
    const cx = -w * 0.42 + (i / Math.max(1, colCount - 1)) * (w * 0.84);
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 3.8, 10), wallMat);
    col.position.set(cx, 1.9, d / 2 + 1.05);
    g.add(col);
  }
  const arcadeDeck = new THREE.Mesh(new THREE.BoxGeometry(w + 0.6, 0.35, 2.4), wallMat);
  arcadeDeck.position.set(0, 3.9, d / 2 + 1.15);
  g.add(arcadeDeck);

  // Upper wrought-iron balcony railing & louvered shutters
  const rail = new THREE.Mesh(new THREE.BoxGeometry(w + 0.4, 0.85, 0.12), ironMat);
  rail.position.set(0, 4.45, d / 2 + 2.25);
  g.add(rail);

  for (let bx = -w * 0.36; bx <= w * 0.36 + 0.1; bx += 2.4) {
    const shutterL = new THREE.Mesh(new THREE.BoxGeometry(0.45, 2.1, 0.14), shutterMat);
    shutterL.position.set(bx - 0.65, Math.min(h - 1.8, 5.9), d / 2 + 0.08);
    const shutterR = new THREE.Mesh(new THREE.BoxGeometry(0.45, 2.1, 0.14), shutterMat);
    shutterR.position.set(bx + 0.65, Math.min(h - 1.8, 5.9), d / 2 + 0.08);
    g.add(shutterL, shutterR);
  }

  // Overhanging terracotta hip roof
  const roof = new THREE.Mesh(new THREE.ConeGeometry(Math.max(w, d) * 0.78, 2.6, 4), roofMat);
  roof.rotation.y = Math.PI / 4;
  roof.scale.set(w / Math.max(w, d), 1, d / Math.max(w, d));
  roof.position.y = h + 1.25;
  roof.castShadow = castShadow;
  g.add(roof);

  return g;
}

export function createRaceRunnerRig(kind: 'horse' | 'dog', coatHex: number): {
  group: THREE.Group;
  legs: THREE.Mesh[];
} {
  const group = new THREE.Group();
  const coatMat = new THREE.MeshStandardMaterial({ color: coatHex, roughness: 0.65 });
  const legs: THREE.Mesh[] = [];
  const scale = kind === 'horse' ? 1.0 : 0.48;

  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.42 * scale, 1.35 * scale, 6, 10), coatMat);
  torso.rotation.x = Math.PI / 2;
  torso.position.y = 1.15 * scale;
  group.add(torso);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.16 * scale, 0.24 * scale, 0.78 * scale, 8), coatMat);
  neck.position.set(0, 1.62 * scale, 0.82 * scale);
  neck.rotation.x = 0.42;
  group.add(neck);

  const head = new THREE.Mesh(new THREE.BoxGeometry(0.24 * scale, 0.26 * scale, 0.52 * scale), coatMat);
  head.position.set(0, 1.92 * scale, 1.14 * scale);
  group.add(head);

  const legOffsets: Array<[number, number]> = [
    [-0.22 * scale, 0.55 * scale],
    [0.22 * scale, 0.55 * scale],
    [-0.22 * scale, -0.55 * scale],
    [0.22 * scale, -0.55 * scale],
  ];
  legOffsets.forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.08 * scale, 0.06 * scale, 0.9 * scale, 6), coatMat);
    leg.position.set(lx, 0.48 * scale, lz);
    group.add(leg);
    legs.push(leg);
  });

  if (kind === 'horse') {
    const saddle = new THREE.Mesh(
      new THREE.BoxGeometry(0.48, 0.16, 0.52),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.4 })
    );
    saddle.position.set(0, 1.46, 0);
    group.add(saddle);
  }

  return { group, legs };
}

export interface WatchtowerRig {
  group: THREE.Group;
  conePivot: THREE.Group;
}

export function createWatchtowerRig(castShadow: boolean): WatchtowerRig {
  const group = new THREE.Group();
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x3f4d28, roughness: 0.65, metalness: 0.4 });
  const deckMat = new THREE.MeshStandardMaterial({ color: 0x262e1a, roughness: 0.72, metalness: 0.35 });

  // 4 steel lattice legs
  [
    [-1.4, -1.4],
    [1.4, -1.4],
    [-1.4, 1.4],
    [1.4, 1.4],
  ].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 13.5, 8), steelMat);
    leg.position.set(lx, 6.75, lz);
    leg.castShadow = castShadow;
    group.add(leg);
  });

  const deck = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.45, 4.4), deckMat);
  deck.position.y = 13.4;
  deck.castShadow = castShadow;
  group.add(deck);

  const cabin = new THREE.Mesh(
    new THREE.BoxGeometry(3.4, 2.6, 3.4),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35, metalness: 0.6 })
  );
  cabin.position.y = 14.9;
  group.add(cabin);

  const roof = new THREE.Mesh(new THREE.ConeGeometry(3.1, 1.4, 4), deckMat);
  roof.rotation.y = Math.PI / 4;
  roof.position.y = 16.9;
  group.add(roof);

  // Rotating searchlight cone (zero PointLights, HDR emissive + volumetric cone)
  const conePivot = new THREE.Group();
  conePivot.position.set(0, 14.0, 0);
  group.add(conePivot);

  const lamp = new THREE.Mesh(
    new THREE.SphereGeometry(0.42, 10, 10),
    new THREE.MeshBasicMaterial({ color: 0xfef08a })
  );
  lamp.position.set(0, 0, 1.8);
  conePivot.add(lamp);

  const beamCone = new THREE.Mesh(
    new THREE.ConeGeometry(6.5, 28, 16, 1, true),
    new THREE.MeshBasicMaterial({
      color: 0xfef9c3,
      transparent: true,
      opacity: 0.13,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  beamCone.rotation.x = Math.PI * 0.62;
  beamCone.position.set(0, -5.8, 13.5);
  conePivot.add(beamCone);

  return { group, conePivot };
}

export function createCoralCluster(seed: number): THREE.Group {
  const g = new THREE.Group();
  const palette = [0xf43f5e, 0xf97316, 0x06b6d4, 0xa855f7, 0xfacc15, 0x10b981];
  const baseCol = palette[seed % palette.length];
  const mat = new THREE.MeshStandardMaterial({ color: baseCol, roughness: 0.72, metalness: 0.08 });

  const rock = new THREE.Mesh(
    new THREE.DodecahedronGeometry(0.95, 0),
    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.88 })
  );
  rock.scale.set(1.2, 0.6, 1.1);
  g.add(rock);

  for (let i = 0; i < 4; i++) {
    const branch = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.24, 1.2 + (i % 2) * 0.6, 7), mat);
    const angle = (i / 4) * Math.PI * 2 + seed;
    branch.position.set(Math.cos(angle) * 0.45, 0.7, Math.sin(angle) * 0.45);
    branch.rotation.z = (i % 2 === 0 ? 1 : -1) * 0.28;
    g.add(branch);
  }
  return g;
}

export function createShipwreckRig(): THREE.Group {
  const g = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x3e2c21, roughness: 0.9, metalness: 0.05 });
  const rustMat = new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.85, metalness: 0.3 });

  const hull = new THREE.Mesh(new THREE.BoxGeometry(5.2, 2.2, 13.5), woodMat);
  hull.position.y = 1.0;
  hull.rotation.z = 0.24;
  hull.rotation.x = -0.08;
  g.add(hull);

  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.34, 7.2, 8), rustMat);
  mast.position.set(-0.4, 3.8, 1.2);
  mast.rotation.z = 0.32;
  g.add(mast);

  return g;
}

export function createMarineCreature(kind: 'fish' | 'shark', seed = 0): THREE.Group {
  const g = new THREE.Group();
  const isShark = kind === 'shark';
  const bodyMat = new THREE.MeshStandardMaterial({
    color: isShark ? 0x64748b : [0xfacc15, 0x06b6d4, 0xf97316, 0xec4899][seed % 4],
    roughness: 0.35,
    metalness: 0.22,
  });

  const body = new THREE.Mesh(
    new THREE.CapsuleGeometry(isShark ? 0.36 : 0.14, isShark ? 2.1 : 0.42, 6, 10),
    bodyMat
  );
  body.rotation.x = Math.PI / 2;
  g.add(body);

  const tail = new THREE.Mesh(new THREE.ConeGeometry(isShark ? 0.38 : 0.16, isShark ? 0.75 : 0.25, 4), bodyMat);
  tail.rotation.x = -Math.PI / 2;
  tail.position.z = isShark ? -1.45 : -0.38;
  g.add(tail);

  if (isShark) {
    const dorsal = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.65, 4), bodyMat);
    dorsal.position.set(0, 0.48, 0.1);
    dorsal.rotation.x = -0.25;
    g.add(dorsal);
  }
  return g;
}

export interface TrafficLightRig {
  group: THREE.Group;
  nsRedMat: THREE.MeshBasicMaterial;
  nsAmberMat: THREE.MeshBasicMaterial;
  nsGreenMat: THREE.MeshBasicMaterial;
  ewRedMat: THREE.MeshBasicMaterial;
  ewAmberMat: THREE.MeshBasicMaterial;
  ewGreenMat: THREE.MeshBasicMaterial;
}

export function createTrafficLightRig(): TrafficLightRig {
  const group = new THREE.Group();
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.7, roughness: 0.35 });
  const housingMat = new THREE.MeshStandardMaterial({ color: 0xd99b16, roughness: 0.45 });

  const makeMast = (px: number, pz: number, armDirX: number, armDirZ: number) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 6.4, 8), poleMat);
    post.position.set(px, 3.2, pz);
    group.add(post);

    const armLen = 5.4;
    const arm = new THREE.Mesh(
      new THREE.BoxGeometry(armDirX !== 0 ? armLen : 0.18, 0.18, armDirZ !== 0 ? armLen : 0.18),
      poleMat
    );
    arm.position.set(px + armDirX * (armLen / 2), 6.2, pz + armDirZ * (armLen / 2));
    group.add(arm);

    const head = new THREE.Mesh(new THREE.BoxGeometry(0.58, 1.35, 0.58), housingMat);
    head.position.set(px + armDirX * (armLen - 0.6), 5.85, pz + armDirZ * (armLen - 0.6));
    group.add(head);
    return head.position.clone();
  };

  const nsPos = makeMast(-9.2, -9.2, 1, 0);
  const ewPos = makeMast(9.2, 9.2, 0, -1);

  const nsRedMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
  const nsAmberMat = new THREE.MeshBasicMaterial({ color: 0x3f2e08 });
  const nsGreenMat = new THREE.MeshBasicMaterial({ color: 0x052e16 });

  const ewRedMat = new THREE.MeshBasicMaterial({ color: 0x450a0a });
  const ewAmberMat = new THREE.MeshBasicMaterial({ color: 0x3f2e08 });
  const ewGreenMat = new THREE.MeshBasicMaterial({ color: 0x22c55e });

  const lensGeo = new THREE.SphereGeometry(0.16, 8, 8);
  const attachLenses = (
    pos: THREE.Vector3,
    red: THREE.MeshBasicMaterial,
    amb: THREE.MeshBasicMaterial,
    grn: THREE.MeshBasicMaterial,
    zSide: boolean
  ) => {
    [
      [0.36, red],
      [0, amb],
      [-0.36, grn],
    ].forEach(([dy, mat]) => {
      const l1 = new THREE.Mesh(lensGeo, mat as THREE.Material);
      const l2 = new THREE.Mesh(lensGeo, mat as THREE.Material);
      if (zSide) {
        l1.position.set(pos.x, pos.y + (dy as number), pos.z + 0.3);
        l2.position.set(pos.x, pos.y + (dy as number), pos.z - 0.3);
      } else {
        l1.position.set(pos.x + 0.3, pos.y + (dy as number), pos.z);
        l2.position.set(pos.x - 0.3, pos.y + (dy as number), pos.z);
      }
      group.add(l1, l2);
    });
  };

  attachLenses(nsPos, nsRedMat, nsAmberMat, nsGreenMat, true);
  attachLenses(ewPos, ewRedMat, ewAmberMat, ewGreenMat, false);

  return { group, nsRedMat, nsAmberMat, nsGreenMat, ewRedMat, ewAmberMat, ewGreenMat };
}

export function createStopSignRig(stopTex: THREE.CanvasTexture): THREE.Group {
  const group = new THREE.Group();
  const post = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.08, 3.0, 6),
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.7, roughness: 0.3 })
  );
  post.position.y = 1.5;
  group.add(post);

  const plate = new THREE.Mesh(
    new THREE.CylinderGeometry(0.65, 0.65, 0.08, 8),
    new THREE.MeshBasicMaterial({ map: stopTex })
  );
  plate.rotation.x = Math.PI / 2;
  plate.rotation.y = Math.PI / 8;
  plate.position.y = 2.85;
  group.add(plate);

  return group;
}

export interface InteriorStation {
  id: string;
  label: string;
  floor?: 1 | 2;
  action:
    | 'casino'
    | 'poker'
    | 'empire'
    | 'stocks'
    | 'heal'
    | 'bedroom'
    | 'strip_club'
    | 'politics'
    | 'bodyguards'
    | 'fast_travel_miami'
    | 'fast_travel_havana'
    | 'bank_heist'
    | 'gun_shop'
    | 'car_dealer'
    | 'diner'
    | 'enforcement'
    | 'smuggle_sea'
    | 'tip_performer'
    | 'vip_lounge'
    | 'dive_gear'
    | 'military_raid'
    | 'side_business'
    | 'wardrobe_boutique'
    | 'floor_up'
    | 'floor_down'
    | 'bowling'
    | 'darts'
    | 'roller_skate'
    | 'gun_range'
    | 'race_bet'
    | 'football_bet'
    | 'bar_drink'
    | 'jail_desk'
    | 'tv_watch'
    | 'hangar'
    | 'cuba_palace'
    | 'exit';
  position: THREE.Vector3;
  marker: THREE.Mesh;
}

export interface InteriorWallBox {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  floor?: 1 | 2;
}

export interface InteriorSceneData {
  id: InteriorId;
  name: string;
  root: THREE.Group;
  floor1Group: THREE.Group;
  floor2Group: THREE.Group;
  origin: THREE.Vector3;
  spawnPoint: THREE.Vector3;
  floor2SpawnPoint?: THREE.Vector3;
  bounds: { halfW: number; halfD: number };
  floors?: 1 | 2;
  wallBoxes?: InteriorWallBox[];
  stations: InteriorStation[];
  exitStreetPos: THREE.Vector3;
}

export function buildAllInteriors(textures: ProceduralTexturePack): Record<InteriorId, InteriorSceneData> {
  const makeRoomShell = (
    id: InteriorId,
    name: string,
    origin: THREE.Vector3,
    exitStreetPos: THREE.Vector3,
    floorColor: number,
    wallColor: number,
    neonColor: number,
    floorMap?: THREE.Texture
  ): InteriorSceneData => {
    const root = new THREE.Group();
    root.position.copy(origin);

    const floor1Group = new THREE.Group();
    const floor2Group = new THREE.Group();
    floor2Group.visible = false;
    root.add(floor1Group, floor2Group);

    const w = 24;
    const d = 19;
    const h = 6.8;

    const floorNormalMap =
      floorMap === textures.vaultMetalMap
        ? textures.vaultMetalNormal
        : floorMap === textures.marbleMap
          ? textures.marbleNormal
          : floorMap === textures.boardwalkMap
            ? textures.boardwalkNormal
            : floorMap === textures.camoMetalMap
              ? textures.camoMetalNormal
              : textures.terrazzoNormal;

    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(w, d),
      new THREE.MeshStandardMaterial({
        color: floorColor,
        map: floorMap || null,
        normalMap: floorNormalMap,
        normalScale: new THREE.Vector2(0.55, 0.55),
        roughness: 0.42,
        metalness: 0.12,
      })
    );
    floor.rotation.x = -Math.PI / 2;
    floor1Group.add(floor);

    const wallMat = new THREE.MeshStandardMaterial({
      color: wallColor,
      normalMap: textures.facadeNormal,
      normalScale: new THREE.Vector2(0.32, 0.32),
      roughness: 0.78,
      metalness: 0.08,
    });
    const trimMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.48,
      metalness: 0.35,
    });
    const brassTrimMat = new THREE.MeshStandardMaterial({
      color: 0xd97706,
      roughness: 0.3,
      metalness: 0.8,
    });
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.5), wallMat);
    backWall.position.set(0, h / 2, -d / 2);
    floor1Group.add(backWall);

    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.5, h, d + 0.5), wallMat);
    leftWall.position.set(-w / 2, h / 2, 0);
    floor1Group.add(leftWall);

    const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.5, h, d + 0.5), wallMat);
    rightWall.position.set(w / 2, h / 2, 0);
    floor1Group.add(rightWall);

    // Front perimeter wall segments flanking the 3.7m doorway plus transom header above it
    const frontSideW = (w - 3.7) / 2;
    const frontLeftWall = new THREE.Mesh(new THREE.BoxGeometry(frontSideW, h, 0.5), wallMat);
    frontLeftWall.position.set(-w / 2 + frontSideW / 2, h / 2, d / 2);
    const frontRightWall = new THREE.Mesh(new THREE.BoxGeometry(frontSideW, h, 0.5), wallMat);
    frontRightWall.position.set(w / 2 - frontSideW / 2, h / 2, d / 2);
    const frontTransom = new THREE.Mesh(new THREE.BoxGeometry(3.8, h - 3.4, 0.5), wallMat);
    frontTransom.position.set(0, 3.4 + (h - 3.4) / 2, d / 2);
    floor1Group.add(frontLeftWall, frontRightWall, frontTransom);

    // Architectural ceiling slab, beams, and baseboards
    const ceiling = new THREE.Mesh(
      new THREE.PlaneGeometry(w, d),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.85, metalness: 0.1 })
    );
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.y = h - 0.02;
    floor1Group.add(ceiling);

    [-6.0, 0, 6.0].forEach((bx) => {
      const beam = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.36, d - 0.4), trimMat);
      beam.position.set(bx, h - 0.18, 0);
      floor1Group.add(beam);
    });

    // Baseboard wainscoting trim & four corner Art Deco pilasters
    const baseBack = new THREE.Mesh(new THREE.BoxGeometry(w - 0.4, 0.42, 0.14), trimMat);
    baseBack.position.set(0, 0.21, -d / 2 + 0.26);
    const baseL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.42, d - 0.4), trimMat);
    baseL.position.set(-w / 2 + 0.26, 0.21, 0);
    const baseR = baseL.clone();
    baseR.position.x = w / 2 - 0.26;
    floor1Group.add(baseBack, baseL, baseR);

    [
      [-w / 2 + 0.35, -d / 2 + 0.35],
      [w / 2 - 0.35, -d / 2 + 0.35],
      [-w / 2 + 0.35, d / 2 - 0.35],
      [w / 2 - 0.35, d / 2 - 0.35],
    ].forEach(([px, pz]) => {
      const pilaster = new THREE.Mesh(new THREE.BoxGeometry(0.48, h, 0.48), trimMat);
      pilaster.position.set(px, h / 2, pz);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.22, 0.58), brassTrimMat);
      cap.position.set(px, h - 0.25, pz);
      floor1Group.add(pilaster, cap);
    });

    // Framed illuminated twilight windows along side walls
    [-4.2, 3.2].forEach((wz) => {
      [-1, 1].forEach((side) => {
        const winFrame = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.4, 3.4), trimMat);
        winFrame.position.set(side * (w / 2 - 0.28), 3.3, wz);
        const winPane = new THREE.Mesh(
          new THREE.PlaneGeometry(3.0, 2.05),
          new THREE.MeshBasicMaterial({ color: id.startsWith('havana') ? 0xfb923c : 0x0ea5e9, transparent: true, opacity: 0.32 })
        );
        winPane.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2;
        winPane.position.set(side * (w / 2 - 0.37), 3.3, wz);
        floor1Group.add(winFrame, winPane);
      });
    });

    const neonStrip = new THREE.Mesh(
      new THREE.BoxGeometry(w - 2, 0.28, 0.22),
      new THREE.MeshBasicMaterial({ color: neonColor })
    );
    neonStrip.position.set(0, h - 0.85, -d / 2 + 0.35);
    floor1Group.add(neonStrip);

    // Front entrance doorway & decorative transom arch
    const frontDoorFrame = new THREE.Mesh(
      new THREE.BoxGeometry(3.8, 3.4, 0.42),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 })
    );
    frontDoorFrame.position.set(0, 1.7, d / 2 - 0.16);
    floor1Group.add(frontDoorFrame);

    const exitRing = new THREE.Mesh(
      new THREE.RingGeometry(0.95, 1.3, 24),
      new THREE.MeshBasicMaterial({ color: 0x00f0ff, side: THREE.DoubleSide })
    );
    exitRing.rotation.x = -Math.PI / 2;
    exitRing.position.set(0, 0.05, d / 2 - 1.5);
    floor1Group.add(exitRing);

    const stations: InteriorStation[] = [
      {
        id: `${id}_exit`,
        label: 'Exit to Street',
        action: 'exit',
        position: new THREE.Vector3(origin.x, origin.y, origin.z + d / 2 - 1.5),
        marker: exitRing,
      },
    ];

    return {
      id,
      name,
      root,
      floor1Group,
      floor2Group,
      origin,
      spawnPoint: new THREE.Vector3(origin.x, origin.y + 0.05, origin.z + d / 2 - 3.6),
      bounds: { halfW: w / 2 - 1.2, halfD: d / 2 - 1.2 },
      stations,
      exitStreetPos,
    };
  };

  const addRingMarker = (
    room: InteriorSceneData,
    id: string,
    label: string,
    action: InteriorStation['action'],
    localX: number,
    localZ: number,
    colorHex: number,
    floor: 1 | 2 = 1
  ) => {
    const floorY = floor === 2 ? 6.6 : 0;
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.85, 1.18, 22),
      new THREE.MeshBasicMaterial({ color: colorHex, side: THREE.DoubleSide })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(localX, floorY + 0.05, localZ);
    if (floor === 2) {
      room.floor2Group.add(ring);
    } else {
      room.floor1Group.add(ring);
    }

    room.stations.push({
      id,
      label,
      floor,
      action,
      position: new THREE.Vector3(room.origin.x + localX, room.origin.y + floorY, room.origin.z + localZ),
      marker: ring,
    });
  };

  const woodMat = new THREE.MeshStandardMaterial({ color: 0x5c2e14, roughness: 0.72 });
  const darkMetalMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.42, metalness: 0.6 });
  const feltMat = new THREE.MeshStandardMaterial({ color: 0x057a55, roughness: 0.85 });
  const crimsonVelvetMat = new THREE.MeshStandardMaterial({ color: 0x9f1239, roughness: 0.78 });

  // Reusable architectural furniture & multi-floor kit
  const addFurniture = (
    room: InteriorSceneData,
    kind: 'bed' | 'desk' | 'fireplace' | 'dining' | 'tv' | 'kitchen' | 'partition',
    lx: number,
    ly: number,
    lz: number,
    rotY = 0
  ) => {
    const g = new THREE.Group();
    g.position.set(lx, ly, lz);
    g.rotation.y = rotY;
    if (kind === 'bed') {
      const frame = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.55, 4.2), woodMat);
      frame.position.y = 0.28;
      const mattress = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.38, 3.9), crimsonVelvetMat);
      mattress.position.y = 0.66;
      const head = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.5, 0.22), woodMat);
      head.position.set(0, 0.82, -2.0);
      const pillowL = new THREE.Mesh(
        new THREE.BoxGeometry(1.0, 0.22, 0.6),
        new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.8 })
      );
      pillowL.position.set(-0.65, 0.92, -1.55);
      const pillowR = pillowL.clone();
      pillowR.position.x = 0.65;
      g.add(frame, mattress, head, pillowL, pillowR);
      room.wallBoxes = room.wallBoxes || [];
      room.wallBoxes.push({ minX: lx - 1.6, maxX: lx + 1.6, minZ: lz - 2.1, maxZ: lz + 2.1, floor: ly > 3 ? 2 : 1 });
    } else if (kind === 'desk') {
      const top = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.16, 1.5), woodMat);
      top.position.y = 0.95;
      const baseL = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.9, 1.3), darkMetalMat);
      baseL.position.set(-1.1, 0.45, 0);
      const baseR = baseL.clone();
      baseR.position.x = 1.1;
      const lamp = new THREE.Mesh(
        new THREE.ConeGeometry(0.24, 0.32, 10),
        new THREE.MeshBasicMaterial({ color: 0xfef08a })
      );
      lamp.position.set(0.95, 1.28, -0.35);
      g.add(top, baseL, baseR, lamp);
      room.wallBoxes = room.wallBoxes || [];
      room.wallBoxes.push({ minX: lx - 1.5, maxX: lx + 1.5, minZ: lz - 0.8, maxZ: lz + 0.8, floor: ly > 3 ? 2 : 1 });
    } else if (kind === 'fireplace') {
      const hearth = new THREE.Mesh(
        new THREE.BoxGeometry(3.2, 2.8, 1.1),
        new THREE.MeshStandardMaterial({ color: 0x7f1d1d, roughness: 0.85 })
      );
      hearth.position.y = 1.4;
      const firebox = new THREE.Mesh(
        new THREE.BoxGeometry(1.7, 1.15, 0.5),
        new THREE.MeshBasicMaterial({ color: 0xf97316 })
      );
      firebox.position.set(0, 0.65, 0.34);
      const mantel = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.24, 1.35), woodMat);
      mantel.position.set(0, 2.05, 0.1);
      g.add(hearth, firebox, mantel);
      room.wallBoxes = room.wallBoxes || [];
      room.wallBoxes.push({ minX: lx - 1.6, maxX: lx + 1.6, minZ: lz - 0.6, maxZ: lz + 0.6, floor: ly > 3 ? 2 : 1 });
    } else if (kind === 'dining') {
      const table = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.16, 1.9), woodMat);
      table.position.y = 0.92;
      const ped = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.9, 0.6), woodMat);
      ped.position.y = 0.45;
      g.add(table, ped);
      [-1.1, 1.1].forEach((cx) => {
        [-1.15, 1.15].forEach((cz) => {
          const chair = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.55, 0.62), crimsonVelvetMat);
          chair.position.set(cx, 0.28, cz);
          g.add(chair);
        });
      });
      room.wallBoxes = room.wallBoxes || [];
      room.wallBoxes.push({ minX: lx - 1.9, maxX: lx + 1.9, minZ: lz - 1.0, maxZ: lz + 1.0, floor: ly > 3 ? 2 : 1 });
    } else if (kind === 'tv') {
      const cabinet = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.2, 0.85), woodMat);
      cabinet.position.y = 0.6;
      const crt = new THREE.Mesh(
        new THREE.BoxGeometry(1.2, 0.78, 0.12),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
      );
      crt.position.set(0, 0.72, 0.42);
      g.add(cabinet, crt);
    } else if (kind === 'kitchen') {
      const counter = new THREE.Mesh(
        new THREE.BoxGeometry(4.8, 1.05, 1.2),
        new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.45 })
      );
      counter.position.y = 0.52;
      const fridge = new THREE.Mesh(
        new THREE.BoxGeometry(1.2, 2.5, 1.2),
        new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.35 })
      );
      fridge.position.set(3.2, 1.25, 0);
      g.add(counter, fridge);
      room.wallBoxes = room.wallBoxes || [];
      room.wallBoxes.push({ minX: lx - 2.4, maxX: lx + 3.8, minZ: lz - 0.65, maxZ: lz + 0.65, floor: ly > 3 ? 2 : 1 });
    } else if (kind === 'partition') {
      const divider = new THREE.Mesh(
        new THREE.BoxGeometry(5.6, 5.2, 0.35),
        new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.72 })
      );
      divider.position.y = 2.6;
      g.add(divider);
      room.wallBoxes = room.wallBoxes || [];
      const halfX = Math.abs(Math.cos(rotY)) * 2.8 + Math.abs(Math.sin(rotY)) * 0.25;
      const halfZ = Math.abs(Math.sin(rotY)) * 2.8 + Math.abs(Math.cos(rotY)) * 0.25;
      room.wallBoxes.push({ minX: lx - halfX, maxX: lx + halfX, minZ: lz - halfZ, maxZ: lz + halfZ, floor: ly > 3 ? 2 : 1 });
    }
    if (ly > 3) {
      room.floor2Group.add(g);
    } else {
      room.floor1Group.add(g);
    }
  };

  const addInteriorDoor = (
    room: InteriorSceneData,
    kind: 'wood' | 'bars' | 'glass',
    lx: number,
    ly: number,
    lz: number,
    rotY = 0,
    doorAjar = 0.4
  ) => {
    const doorGroup = new THREE.Group();
    doorGroup.position.set(lx, ly, lz);
    doorGroup.rotation.y = rotY;

    // Doorway frame (jambs & header)
    const frameMat = kind === 'bars' ? darkMetalMat : woodMat;
    const postGeo = new THREE.BoxGeometry(0.18, 2.7, 0.22);
    const postL = new THREE.Mesh(postGeo, frameMat);
    postL.position.set(-1.05, 1.35, 0);
    const postR = new THREE.Mesh(postGeo, frameMat);
    postR.position.set(1.05, 1.35, 0);
    const header = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.22, 0.24), frameMat);
    header.position.set(0, 2.7, 0);
    doorGroup.add(postL, postR, header);

    // Door leaf pivoting from left post
    const leafPivot = new THREE.Group();
    leafPivot.position.set(-0.95, 0, 0);
    leafPivot.rotation.y = doorAjar;

    if (kind === 'bars') {
      const barFrame = new THREE.Mesh(new THREE.BoxGeometry(1.85, 2.5, 0.08), darkMetalMat);
      barFrame.position.set(0.92, 1.25, 0);
      leafPivot.add(barFrame);
      for (let b = 0; b < 6; b++) {
        const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 2.4, 8), darkMetalMat);
        bar.position.set(0.2 + b * 0.28, 1.25, 0);
        leafPivot.add(bar);
      }
    } else if (kind === 'glass') {
      const gDoor = new THREE.Mesh(
        new THREE.BoxGeometry(1.85, 2.5, 0.06),
        new THREE.MeshStandardMaterial({
          color: 0x38bdf8,
          transparent: true,
          opacity: 0.45,
          roughness: 0.1,
          metalness: 0.85,
        })
      );
      gDoor.position.set(0.92, 1.25, 0);
      const brassHandle = new THREE.Mesh(
        new THREE.CylinderGeometry(0.025, 0.025, 0.5, 8),
        new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.9, roughness: 0.2 })
      );
      brassHandle.position.set(1.7, 1.15, 0.06);
      leafPivot.add(gDoor, brassHandle);
    } else {
      const wDoor = new THREE.Mesh(new THREE.BoxGeometry(1.85, 2.5, 0.08), woodMat);
      wDoor.position.set(0.92, 1.25, 0);
      const handle = new THREE.Mesh(
        new THREE.BoxGeometry(0.06, 0.14, 0.18),
        new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.9, roughness: 0.2 })
      );
      handle.position.set(1.68, 1.15, 0.06);
      leafPivot.add(wDoor, handle);
    }

    doorGroup.add(leafPivot);
    if (ly > 3) {
      room.floor2Group.add(doorGroup);
    } else {
      room.floor1Group.add(doorGroup);
    }
  };

  // Builds a true room partition wall with left & right solid segments, overhead transom, hinged door, AND matching colliders
  const addWallWithDoorway = (
    room: InteriorSceneData,
    floor: 1 | 2,
    axis: 'x' | 'z',
    fixedCoord: number,
    spanStart: number,
    spanEnd: number,
    doorCenter: number,
    kind: 'wood' | 'bars' | 'glass',
    wallColor: number,
    doorAjar = 0.45
  ) => {
    const ly = floor === 2 ? 6.6 : 0;
    const h = floor === 2 ? 6.2 : 6.8;
    const thickness = 0.36;
    const doorHalfW = 1.1;
    const wallMat = new THREE.MeshStandardMaterial({ color: wallColor, roughness: 0.78 });
    const targetGroup = floor === 2 ? room.floor2Group : room.floor1Group;
    room.wallBoxes = room.wallBoxes || [];

    // Snap partition outer ends flush into perimeter walls (X in [-12, 12], Z in [-9.5, 9.5]) so zero edge slits remain
    const minRim = axis === 'x' ? -12.0 : -9.5;
    const maxRim = axis === 'x' ? 12.0 : 9.5;
    const snappedStart = Math.abs(spanStart - minRim) <= 1.2 ? minRim - 0.05 : spanStart - 0.08;
    const snappedEnd = Math.abs(spanEnd - maxRim) <= 1.2 ? maxRim + 0.05 : spanEnd + 0.08;

    const segAStart = snappedStart;
    const segAEnd = doorCenter - doorHalfW + 0.04;
    const segBStart = doorCenter + doorHalfW - 0.04;
    const segBEnd = snappedEnd;

    const addSeg = (s0: number, s1: number) => {
      const len = s1 - s0;
      if (len < 0.25) return;
      const mid = (s0 + s1) / 2;
      if (axis === 'x') {
        // Wall runs parallel to X axis (North-South room divider at Z = fixedCoord)
        const mesh = new THREE.Mesh(new THREE.BoxGeometry(len, h, thickness), wallMat);
        mesh.position.set(mid, ly + h / 2, fixedCoord);
        targetGroup.add(mesh);
        room.wallBoxes!.push({
          minX: s0,
          maxX: s1,
          minZ: fixedCoord - thickness / 2,
          maxZ: fixedCoord + thickness / 2,
          floor,
        });
      } else {
        // Wall runs parallel to Z axis (East-West room divider at X = fixedCoord)
        const mesh = new THREE.Mesh(new THREE.BoxGeometry(thickness, h, len), wallMat);
        mesh.position.set(fixedCoord, ly + h / 2, mid);
        targetGroup.add(mesh);
        room.wallBoxes!.push({
          minX: fixedCoord - thickness / 2,
          maxX: fixedCoord + thickness / 2,
          minZ: s0,
          maxZ: s1,
          floor,
        });
      }
    };

    addSeg(segAStart, segAEnd);
    addSeg(segBStart, segBEnd);

    // Solid transom wall header above the doorway up to ceiling rim
    const headerH = h - 2.75;
    if (headerH > 0.1) {
      const headerMesh = new THREE.Mesh(
        axis === 'x'
          ? new THREE.BoxGeometry(doorHalfW * 2 + 0.12, headerH, thickness)
          : new THREE.BoxGeometry(thickness, headerH, doorHalfW * 2 + 0.12),
        wallMat
      );
      headerMesh.position.set(
        axis === 'x' ? doorCenter : fixedCoord,
        ly + 2.75 + headerH / 2,
        axis === 'x' ? fixedCoord : doorCenter
      );
      targetGroup.add(headerMesh);
    }

    if (axis === 'x') {
      addInteriorDoor(room, kind, doorCenter, ly, fixedCoord, 0, doorAjar);
    } else {
      addInteriorDoor(room, kind, fixedCoord, ly, doorCenter, Math.PI / 2, doorAjar);
    }
  };

  const addSecondFloor = (
    room: InteriorSceneData,
    floorColor: number,
    wallColor: number,
    neonColor: number,
    floorMap?: THREE.Texture
  ) => {
    room.floors = 2;
    const fY = 6.6;
    const w = 24;
    const d = 19;
    const h = 6.2;
    const floor2 = new THREE.Mesh(
      new THREE.PlaneGeometry(w, d),
      new THREE.MeshStandardMaterial({
        color: floorColor,
        map: floorMap || null,
        roughness: 0.45,
        metalness: 0.1,
      })
    );
    floor2.rotation.x = -Math.PI / 2;
    floor2.position.y = fY;
    room.floor2Group.add(floor2);

    const wallMat = new THREE.MeshStandardMaterial({ color: wallColor, roughness: 0.76 });
    const bWall = new THREE.Mesh(new THREE.BoxGeometry(w + 0.5, h, 0.5), wallMat);
    bWall.position.set(0, fY + h / 2, -d / 2);
    const lWall = new THREE.Mesh(new THREE.BoxGeometry(0.5, h, d + 0.5), wallMat);
    lWall.position.set(-w / 2, fY + h / 2, 0);
    const rWall = new THREE.Mesh(new THREE.BoxGeometry(0.5, h, d + 0.5), wallMat);
    rWall.position.set(w / 2, fY + h / 2, 0);
    const fWall = new THREE.Mesh(new THREE.BoxGeometry(w + 0.5, h, 0.5), wallMat);
    fWall.position.set(0, fY + h / 2, d / 2);
    const ceil2 = new THREE.Mesh(
      new THREE.PlaneGeometry(w, d),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.85 })
    );
    ceil2.rotation.x = Math.PI / 2;
    ceil2.position.y = fY + h - 0.02;
    const neon2 = new THREE.Mesh(
      new THREE.BoxGeometry(w - 2, 0.25, 0.2),
      new THREE.MeshBasicMaterial({ color: neonColor })
    );
    neon2.position.set(0, fY + h - 0.7, -d / 2 + 0.35);
    room.floor2Group.add(bWall, lWall, rWall, fWall, ceil2, neon2);

    // Visual staircase steps + brass handrail on ground floor right side
    const railMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.85, roughness: 0.25 });
    for (let s = 0; s < 6; s++) {
      const step = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.45, 0.9), woodMat);
      step.position.set(9.4, 0.25 + s * 0.62, 5.5 - s * 0.8);
      room.floor1Group.add(step);
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.95, 6), railMat);
      post.position.set(8.3, 0.85 + s * 0.62, 5.5 - s * 0.8);
      room.floor1Group.add(post);
    }

    room.floor2SpawnPoint = new THREE.Vector3(room.origin.x + 8.6, room.origin.y + fY + 0.05, room.origin.z + 5.0);
    addRingMarker(room, `${room.id}_up`, 'Stairs Up (2nd Floor Suite)', 'floor_up', 9.2, 6.2, 0x00f0ff, 1);
    addRingMarker(room, `${room.id}_down`, 'Stairs Down (Ground Floor)', 'floor_down', 9.2, 6.2, 0xfacc15, 2);
  };

  const brassAccentMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.88, roughness: 0.22 });
  const palmLeafMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.65 });
  const terracottaMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.75 });
  const vinylStoolMat = new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.4, metalness: 0.15 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.92, roughness: 0.16 });

  type ArchDetailKind =
    | 'chandelier'
    | 'potted_palm'
    | 'art_frame'
    | 'velvet_sofa'
    | 'bar_stools'
    | 'speaker_stack'
    | 'mirrorball'
    | 'marble_column'
    | 'teller_grille'
    | 'jukebox'
    | 'garment_rack'
    | 'bottle_shelf'
    | 'vault_lockers'
    | 'stained_glass'
    | 'gold_plaques';

  const addArchitecturalDetail = (
    room: InteriorSceneData,
    kind: ArchDetailKind,
    lx: number,
    ly: number,
    lz: number,
    rotY = 0
  ) => {
    const g = new THREE.Group();
    g.position.set(lx, ly, lz);
    g.rotation.y = rotY;
    const targetGroup = ly > 3 ? room.floor2Group : room.floor1Group;
    const floorNum: 1 | 2 = ly > 3 ? 2 : 1;

    if (kind === 'chandelier') {
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.35, 8), brassAccentMat);
      rod.position.y = -0.65;
      const ring = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.07, 8, 20), brassAccentMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = -1.3;
      g.add(rod, ring);
      for (let i = 0; i < 6; i++) {
        const ang = (i / 6) * Math.PI * 2;
        const bulb = new THREE.Mesh(
          new THREE.SphereGeometry(0.11, 8, 8),
          new THREE.MeshBasicMaterial({ color: 0xfef08a })
        );
        bulb.position.set(Math.cos(ang) * 1.15, -1.16, Math.sin(ang) * 1.15);
        g.add(bulb);
      }
    } else if (kind === 'potted_palm') {
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.34, 0.72, 10), terracottaMat);
      pot.position.y = 0.36;
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.14, 1.25, 8), woodMat);
      stem.position.y = 1.15;
      g.add(pot, stem);
      for (let i = 0; i < 6; i++) {
        const frond = new THREE.Mesh(new THREE.ConeGeometry(0.24, 1.15, 5), palmLeafMat);
        const a = (i / 6) * Math.PI * 2;
        frond.position.set(Math.cos(a) * 0.42, 1.85, Math.sin(a) * 0.42);
        frond.rotation.z = -Math.cos(a) * 0.85;
        frond.rotation.x = Math.sin(a) * 0.85;
        g.add(frond);
      }
    } else if (kind === 'art_frame') {
      const frame = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.45, 0.1), brassAccentMat);
      const canvas = new THREE.Mesh(
        new THREE.BoxGeometry(1.85, 1.2, 0.12),
        new THREE.MeshBasicMaterial({ color: lx < 0 ? 0xf43f5e : 0x06b6d4 })
      );
      g.add(frame, canvas);
    } else if (kind === 'velvet_sofa') {
      const base = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.52, 1.25), crimsonVelvetMat);
      base.position.y = 0.26;
      const back = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.95, 0.32), crimsonVelvetMat);
      back.position.set(0, 0.72, -0.48);
      const table = new THREE.Mesh(
        new THREE.BoxGeometry(1.6, 0.38, 0.95),
        new THREE.MeshStandardMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.55, roughness: 0.1, metalness: 0.8 })
      );
      table.position.set(0, 0.22, 1.35);
      g.add(base, back, table);
      room.wallBoxes = room.wallBoxes || [];
      room.wallBoxes.push({ minX: lx - 1.5, maxX: lx + 1.5, minZ: lz - 0.65, maxZ: lz + 0.65, floor: floorNum });
    } else if (kind === 'bar_stools') {
      [-1.8, -0.6, 0.6, 1.8].forEach((sx) => {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.72, 8), chromeMat);
        leg.position.set(sx, 0.36, 0);
        const cushion = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.14, 12), vinylStoolMat);
        cushion.position.set(sx, 0.75, 0);
        g.add(leg, cushion);
      });
    } else if (kind === 'speaker_stack') {
      const box = new THREE.Mesh(new THREE.BoxGeometry(1.15, 2.2, 0.9), darkMetalMat);
      box.position.y = 1.1;
      const woofer = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.1, 14), chromeMat);
      woofer.rotation.x = Math.PI / 2;
      woofer.position.set(0, 0.72, 0.45);
      const tweeter = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.1, 14), chromeMat);
      tweeter.rotation.x = Math.PI / 2;
      tweeter.position.set(0, 1.56, 0.45);
      g.add(box, woofer, tweeter);
    } else if (kind === 'mirrorball') {
      const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.6, 6), chromeMat);
      cable.position.y = -0.8;
      const ball = new THREE.Mesh(
        new THREE.IcosahedronGeometry(0.68, 1),
        new THREE.MeshStandardMaterial({ color: 0xf8fafc, metalness: 0.96, roughness: 0.08 })
      );
      ball.position.y = -1.65;
      g.add(cable, ball);
    } else if (kind === 'marble_column') {
      const colMat = new THREE.MeshStandardMaterial({ color: 0xf5f5f4, roughness: 0.28, metalness: 0.08 });
      const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.45, 0.95), colMat);
      plinth.position.y = 0.22;
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.38, 5.9, 14), colMat);
      shaft.position.y = 3.3;
      const capital = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.45, 1.0), brassAccentMat);
      capital.position.y = 6.35;
      g.add(plinth, shaft, capital);
    } else if (kind === 'teller_grille') {
      const glass = new THREE.Mesh(
        new THREE.BoxGeometry(9.2, 1.75, 0.1),
        new THREE.MeshStandardMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.32, roughness: 0.12 })
      );
      glass.position.y = 2.05;
      g.add(glass);
      for (let bx = -4.2; bx <= 4.2; bx += 0.6) {
        const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.8, 6), brassAccentMat);
        bar.position.set(bx, 2.05, 0);
        g.add(bar);
      }
    } else if (kind === 'jukebox') {
      const body = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.75, 0.85), woodMat);
      body.position.y = 0.88;
      const arch = new THREE.Mesh(
        new THREE.CylinderGeometry(0.65, 0.65, 0.85, 14),
        new THREE.MeshBasicMaterial({ color: 0xf43f5e })
      );
      arch.rotation.x = Math.PI / 2;
      arch.position.set(0, 1.68, 0);
      const neonRim = new THREE.Mesh(
        new THREE.BoxGeometry(1.0, 0.95, 0.1),
        new THREE.MeshBasicMaterial({ color: 0x00f0ff })
      );
      neonRim.position.set(0, 1.1, 0.42);
      g.add(body, arch, neonRim);
    } else if (kind === 'garment_rack') {
      const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 3.0, 8), chromeMat);
      rail.rotation.z = Math.PI / 2;
      rail.position.y = 1.65;
      const postL = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 1.7, 8), chromeMat);
      postL.position.set(-1.45, 0.85, 0);
      const postR = postL.clone();
      postR.position.x = 1.45;
      g.add(rail, postL, postR);
      [0xff2a85, 0x00f0ff, 0xfacc15, 0xf8fafc, 0xa855f7].forEach((c, idx) => {
        const suit = new THREE.Mesh(
          new THREE.BoxGeometry(0.32, 1.05, 0.55),
          new THREE.MeshStandardMaterial({ color: c, roughness: 0.55 })
        );
        suit.position.set(-1.0 + idx * 0.5, 1.1, 0);
        g.add(suit);
      });
    } else if (kind === 'bottle_shelf') {
      const rack = new THREE.Mesh(new THREE.BoxGeometry(5.6, 2.4, 0.45), woodMat);
      rack.position.y = 1.4;
      g.add(rack);
      for (let row = 0; row < 2; row++) {
        for (let b = -2.2; b <= 2.2; b += 0.55) {
          const btl = new THREE.Mesh(
            new THREE.CylinderGeometry(0.08, 0.1, 0.42, 8),
            new THREE.MeshStandardMaterial({
              color: (row + Math.round(b)) % 2 === 0 ? 0xf59e0b : 0x22c55e,
              transparent: true,
              opacity: 0.85,
              roughness: 0.15,
            })
          );
          btl.position.set(b, 1.0 + row * 0.9, 0.15);
          g.add(btl);
        }
      }
    } else if (kind === 'vault_lockers') {
      const bank = new THREE.Mesh(new THREE.BoxGeometry(4.2, 3.2, 0.6), darkMetalMat);
      bank.position.y = 1.6;
      g.add(bank);
      for (let gx = -1.6; gx <= 1.6; gx += 0.8) {
        for (let gy = 0.6; gy <= 2.6; gy += 0.65) {
          const door = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.52, 0.08), chromeMat);
          door.position.set(gx, gy, 0.32);
          g.add(door);
        }
      }
    } else if (kind === 'stained_glass') {
      const arch = new THREE.Mesh(
        new THREE.BoxGeometry(1.9, 3.8, 0.16),
        new THREE.MeshBasicMaterial({ color: lx < 0 ? 0x38bdf8 : 0xf59e0b, transparent: true, opacity: 0.75 })
      );
      arch.position.y = 3.1;
      const border = new THREE.Mesh(new THREE.BoxGeometry(2.15, 4.05, 0.12), darkMetalMat);
      border.position.y = 3.1;
      g.add(border, arch);
    } else if (kind === 'gold_plaques') {
      [-1.3, 0, 1.3].forEach((dx) => {
        const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.08, 16), brassAccentMat);
        disc.rotation.x = Math.PI / 2;
        disc.position.set(dx, 2.5, 0);
        g.add(disc);
      });
    }

    targetGroup.add(g);
  };

  // 1. Little Havana Safehouse & Bodega (Walled Bedroom + Main Office · exit at (-50, 62))
  const havana = makeRoomShell(
    'havana_bodega',
    'Little Havana Safehouse',
    new THREE.Vector3(-420, 0, 0),
    new THREE.Vector3(-50, 0.05, 62),
    0x3f2e21,
    0x44403c,
    0x22c55e,
    textures.terrazzoMap
  );
  addFurniture(havana, 'desk', -5.5, 0, -5.8);
  addFurniture(havana, 'bed', 7.2, 0, -5.4);
  addFurniture(havana, 'kitchen', -4.2, 0, -8.3);
  addFurniture(havana, 'tv', -0.4, 0, -8.2);
  addArchitecturalDetail(havana, 'potted_palm', -9.8, 0, 7.2);
  addArchitecturalDetail(havana, 'art_frame', -5.5, 3.2, -9.15);
  addArchitecturalDetail(havana, 'bottle_shelf', -9.8, 0, -8.8);
  addWallWithDoorway(havana, 1, 'z', 2.4, -9.2, 9.0, 2.5, 'wood', 0x57534e, 0.45);
  addWallWithDoorway(havana, 1, 'x', -1.8, 2.4, 11.6, 6.8, 'wood', 0x57534e, 0.35);

  addRingMarker(havana, 'havana_empire', 'Open Stash & Empire Vault', 'empire', -5.5, -2.5, 0xfbbf24);
  addRingMarker(havana, 'havana_bedroom', 'Bedroom Suite (Sleep, Wardrobe & Romance)', 'bedroom', 7.2, -1.0, 0xff2a85);
  addRingMarker(havana, 'havana_tv', 'Watch 1986 Vice TV (Action · Romance · Sports · Weather)', 'tv_watch', -0.4, -6.2, 0x00f0ff);
  addRingMarker(havana, 'havana_enforce', 'Local Police Payoff & Patrols', 'enforcement', -2.0, 2.5, 0x38bdf8);

  // 2. The Babylon Nightclub & VIP Casino (2 Floors · Walled Backroom & 2F Suite · exit at (65, -0.5))
  const babylon = makeRoomShell(
    'babylon_club',
    'The Babylon VIP Lounge',
    new THREE.Vector3(-490, 0, 0),
    new THREE.Vector3(65, 0.05, -0.5),
    0x180a26,
    0x2e1065,
    0xff2a85,
    textures.clubCarpetMap
  );
  const danceFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(7.5, 5.5),
    new THREE.MeshBasicMaterial({ color: 0xbe185d, transparent: true, opacity: 0.42 })
  );
  danceFloor.rotation.x = -Math.PI / 2;
  danceFloor.position.set(0, 0.04, -1.2);
  babylon.floor1Group.add(danceFloor);

  const bjTable = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 1.6, 1.0, 14), feltMat);
  bjTable.position.set(-7.5, 0.5, -4.0);
  babylon.floor1Group.add(bjTable);

  const pokerTable = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 1.9, 1.0, 16), feltMat);
  pokerTable.position.set(7.5, 0.5, -4.0);
  babylon.floor1Group.add(pokerTable);

  const barCounter = new THREE.Mesh(new THREE.BoxGeometry(6.5, 1.2, 1.4), darkMetalMat);
  barCounter.position.set(0, 0.6, -7.2);
  babylon.floor1Group.add(barCounter);
  addArchitecturalDetail(babylon, 'bottle_shelf', 0, 0, -9.0);
  addArchitecturalDetail(babylon, 'bar_stools', 0, 0, -6.0);
  addArchitecturalDetail(babylon, 'speaker_stack', -3.3, 0, -7.8);
  addArchitecturalDetail(babylon, 'speaker_stack', 3.3, 0, -7.8);
  addArchitecturalDetail(babylon, 'mirrorball', 0, 6.7, -1.2);
  addArchitecturalDetail(babylon, 'potted_palm', -10.5, 0, 7.5);
  addArchitecturalDetail(babylon, 'potted_palm', 10.5, 0, 7.5);

  addWallWithDoorway(babylon, 1, 'z', -4.2, -9.2, 3.0, -2.5, 'wood', 0x3b0764, 0.4);
  addWallWithDoorway(babylon, 1, 'z', 4.2, -9.2, 3.0, -2.5, 'glass', 0x3b0764, 0.4);

  addRingMarker(babylon, 'babylon_casino', 'Play Blackjack, Slots & Craps', 'casino', -7.5, -0.5, 0xff2a85);
  addRingMarker(babylon, 'babylon_poker', "Play Texas Hold'em vs 3 Syndicate NPCs", 'poker', 7.5, -0.5, 0xfbbf24);
  addRingMarker(babylon, 'babylon_bar', 'Order Top-Shelf Drinks at Babylon Bar', 'bar_drink', 0, -4.5, 0x38bdf8);

  addSecondFloor(babylon, 0x240b36, 0x3b0764, 0x00f0ff, textures.clubCarpetMap);
  addFurniture(babylon, 'bed', -7.2, 6.6, -5.0);
  addFurniture(babylon, 'fireplace', 0, 6.6, -8.5);
  addFurniture(babylon, 'dining', 5.8, 6.6, -3.8);
  addFurniture(babylon, 'tv', 1.2, 6.6, -7.8);
  addArchitecturalDetail(babylon, 'chandelier', 0, 12.7, -2.0);
  addArchitecturalDetail(babylon, 'velvet_sofa', -7.2, 6.6, 4.2);
  addWallWithDoorway(babylon, 2, 'z', -3.2, -9.2, 3.2, -0.5, 'glass', 0x4c1d95, 0.45);
  addRingMarker(babylon, 'babylon_vip2', 'VIP Penthouse Bedroom & Romance', 'bedroom', -7.2, -1.2, 0xff2a85, 2);
  addRingMarker(babylon, 'babylon_tv2', 'Watch 1986 Vice TV (Penthouse)', 'tv_watch', 1.2, -5.8, 0x00f0ff, 2);
  addRingMarker(babylon, 'babylon_lounge2', 'Book Executive Skybox Lounge ($1,200)', 'vip_lounge', 5.8, -0.5, 0x38bdf8, 2);

  // 3. Flamingo Art Deco Hotel Lobby (2 Floors · Walled Concierge & Penthouse Suite · exit at (65, -60.5))
  const flamingo = makeRoomShell(
    'flamingo_hotel',
    'Flamingo Hotel Lobby',
    new THREE.Vector3(-560, 0, 0),
    new THREE.Vector3(65, 0.05, -60.5),
    0x064e3b,
    0x0f766e,
    0x00f0ff,
    textures.marbleMap
  );
  const desk = new THREE.Mesh(
    new THREE.BoxGeometry(7.2, 1.2, 1.6),
    new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.45 })
  );
  desk.position.set(0, 0.6, -6);
  flamingo.floor1Group.add(desk);

  const suiteCouch = new THREE.Mesh(
    new THREE.BoxGeometry(4.5, 0.9, 2.0),
    new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.72 })
  );
  suiteCouch.position.set(-7.5, 0.45, -3.2);
  flamingo.floor1Group.add(suiteCouch);

  addWallWithDoorway(flamingo, 1, 'z', -4.2, -9.2, 3.2, 1.0, 'glass', 0x115e59, 0.35);
  addArchitecturalDetail(flamingo, 'chandelier', 0, 6.7, -1.0);
  addArchitecturalDetail(flamingo, 'marble_column', -4.0, 0, 4.5);
  addArchitecturalDetail(flamingo, 'marble_column', 4.0, 0, 4.5);
  addArchitecturalDetail(flamingo, 'potted_palm', -10.5, 0, 7.4);
  addArchitecturalDetail(flamingo, 'potted_palm', 10.5, 0, 7.4);
  addArchitecturalDetail(flamingo, 'art_frame', 0, 3.4, -9.15);

  addRingMarker(flamingo, 'flamingo_stocks', 'Access Offshore Stock Terminal', 'stocks', 0, -2.5, 0x00f0ff);
  addRingMarker(flamingo, 'flamingo_heal', 'Lobby Recovery & Concierge', 'heal', -7.5, 0.2, 0x22c55e);

  addSecondFloor(flamingo, 0x134e4a, 0x0f766e, 0xff2a85, textures.marbleMap);
  addFurniture(flamingo, 'bed', -7.2, 6.6, -5.2);
  addFurniture(flamingo, 'kitchen', 4.5, 6.6, -8.2);
  addFurniture(flamingo, 'dining', 5.2, 6.6, -3.5);
  addFurniture(flamingo, 'tv', -1.8, 6.6, -8.2);
  addArchitecturalDetail(flamingo, 'chandelier', 0, 12.7, -2.0);
  addWallWithDoorway(flamingo, 2, 'z', -3.0, -9.2, 3.0, 0.2, 'wood', 0x115e59, 0.4);
  addRingMarker(flamingo, 'flamingo_bed2', 'Ocean View Penthouse Suite', 'bedroom', -7.2, -1.2, 0xff2a85, 2);
  addRingMarker(flamingo, 'flamingo_tv2', 'Watch 1986 Vice TV (Suite)', 'tv_watch', -1.8, -6.2, 0x00f0ff, 2);

  // 4. Star Island Mansion Foyer (2 Floors · Multi-Room Estate with Walls & Doors · exit at (-64, -142))
  const mansion = makeRoomShell(
    'star_mansion',
    'Star Island Mansion Foyer',
    new THREE.Vector3(-630, 0, 0),
    new THREE.Vector3(-64, 0.05, -142),
    0xf5f3ee,
    0x7f1d1d,
    0xfbbf24,
    textures.marbleMap
  );
  const carpet = new THREE.Mesh(new THREE.PlaneGeometry(5, 14), crimsonVelvetMat);
  carpet.rotation.x = -Math.PI / 2;
  carpet.position.set(0, 0.03, 0);
  mansion.floor1Group.add(carpet);

  const indoorGlobe = new THREE.Mesh(
    new THREE.SphereGeometry(1.5, 16, 16),
    new THREE.MeshStandardMaterial({ color: 0xffd700, metalness: 0.9, roughness: 0.18 })
  );
  indoorGlobe.position.set(0, 2.2, -4.0);
  mansion.floor1Group.add(indoorGlobe);

  addWallWithDoorway(mansion, 1, 'z', -4.2, -9.2, 2.5, -0.5, 'glass', 0x7f1d1d, 0.4);
  addWallWithDoorway(mansion, 1, 'z', 4.2, -9.2, 2.5, -0.5, 'wood', 0x7f1d1d, 0.4);
  addFurniture(mansion, 'dining', -8.0, 0, -4.8);
  addFurniture(mansion, 'kitchen', 6.4, 0, -8.2);
  addFurniture(mansion, 'fireplace', 0, 0, -8.6);
  addArchitecturalDetail(mansion, 'chandelier', 0, 6.7, -0.8);
  addArchitecturalDetail(mansion, 'marble_column', -2.8, 0, 3.8);
  addArchitecturalDetail(mansion, 'marble_column', 2.8, 0, 3.8);
  addArchitecturalDetail(mansion, 'potted_palm', -10.4, 0, 7.2);
  addArchitecturalDetail(mansion, 'potted_palm', 10.4, 0, 7.2);
  addArchitecturalDetail(mansion, 'art_frame', -7.5, 3.3, -9.15);
  addArchitecturalDetail(mansion, 'art_frame', 7.5, 3.3, -9.15);

  addRingMarker(mansion, 'mansion_empire', 'Command Syndicate HQ', 'empire', -7.2, -0.5, 0xfbbf24);
  addRingMarker(mansion, 'mansion_poker', 'Host Private High-Stakes Holdem', 'poker', 7.2, -1.5, 0xff2a85);

  addSecondFloor(mansion, 0xfef3c7, 0x881337, 0xfbbf24, textures.marbleMap);
  addFurniture(mansion, 'bed', -7.2, 6.6, -5.2);
  addFurniture(mansion, 'desk', 6.4, 6.6, -5.5);
  addFurniture(mansion, 'fireplace', 0, 6.6, -8.6);
  addFurniture(mansion, 'tv', 0, 6.6, -7.2);
  addArchitecturalDetail(mansion, 'chandelier', 0, 12.7, -1.2);
  addArchitecturalDetail(mansion, 'velvet_sofa', -7.2, 6.6, 4.4);
  addWallWithDoorway(mansion, 2, 'z', -3.0, -9.2, 3.0, 0.0, 'wood', 0x881337, 0.45);
  addWallWithDoorway(mansion, 2, 'z', 3.4, -9.2, 3.0, 0.0, 'wood', 0x881337, 0.4);
  addRingMarker(mansion, 'mansion_bedroom', 'Master Bedroom Suite & Partner Evenings', 'bedroom', -7.2, -1.2, 0xf43f5e, 2);
  addRingMarker(mansion, 'mansion_tv2', 'Watch 1986 Vice TV (Master Suite)', 'tv_watch', 0, -5.2, 0x00f0ff, 2);
  addRingMarker(mansion, 'mansion_study2', 'Tony Study & Offshore Ledger', 'stocks', 6.4, -2.5, 0x00f0ff, 2);

  // 5. SunBank Miami Vault Branch (exit at (10, 0))
  const sunBank = makeRoomShell(
    'sun_bank',
    'SunBank Miami Vault Branch',
    new THREE.Vector3(-700, 0, 0),
    new THREE.Vector3(10, 0.05, 0),
    0x1e293b,
    0x334155,
    0x38bdf8,
    textures.vaultMetalMap
  );
  const tellerDesk = new THREE.Mesh(new THREE.BoxGeometry(10, 1.3, 1.6), darkMetalMat);
  tellerDesk.position.set(-5.0, 0.65, -4.5);
  sunBank.floor1Group.add(tellerDesk);
  addArchitecturalDetail(sunBank, 'teller_grille', -5.0, 0, -4.5);
  addArchitecturalDetail(sunBank, 'vault_lockers', -5.0, 0, -8.9);
  addArchitecturalDetail(sunBank, 'marble_column', 1.4, 0, -4.5);
  addArchitecturalDetail(sunBank, 'chandelier', -2.5, 6.7, 0);

  const vaultDoor = new THREE.Mesh(
    new THREE.CylinderGeometry(2.3, 2.3, 0.7, 20),
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.9, roughness: 0.22 })
  );
  vaultDoor.rotation.x = Math.PI / 2;
  vaultDoor.position.set(7.2, 2.6, -8.8);
  sunBank.floor1Group.add(vaultDoor);

  const goldStack = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 1.1, 1.8),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.88, roughness: 0.24 })
  );
  goldStack.position.set(7.2, 0.55, -6.5);
  sunBank.floor1Group.add(goldStack);

  addWallWithDoorway(sunBank, 1, 'z', 2.8, -9.2, 3.0, 0.5, 'bars', 0x334155, 0.35);

  addRingMarker(sunBank, 'bank_stocks', 'Offshore Bank & Stock Exchange', 'stocks', -5.0, -1.5, 0x38bdf8);
  addRingMarker(sunBank, 'bank_enforce', 'Wire Local Enforcement Payoff', 'enforcement', -0.5, 1.5, 0xfbbf24);
  addRingMarker(sunBank, 'bank_heist', 'Crack Armored Vault (High-Risk Heist!)', 'bank_heist', 7.2, -3.5, 0xef4444);

  // 6. Colony V Neon Strip Club (exit at (65, 61.5))
  const colonyStrip = makeRoomShell(
    'colony_strip',
    'Colony V Neon Strip Club',
    new THREE.Vector3(-770, 0, 0),
    new THREE.Vector3(65, 0.05, 61.5),
    0x1a0826,
    0x4a044e,
    0xf43f5e,
    textures.clubCarpetMap
  );
  const stage = new THREE.Mesh(
    new THREE.CylinderGeometry(3.5, 3.8, 0.55, 24),
    new THREE.MeshStandardMaterial({ color: 0x831843, roughness: 0.45, metalness: 0.2 })
  );
  stage.position.set(0, 0.28, -2.5);
  colonyStrip.floor1Group.add(stage);

  [-1.3, 1.3].forEach((px) => {
    const pole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.07, 0.07, 5.8, 10),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, metalness: 0.95, roughness: 0.12 })
    );
    pole.position.set(px, 3.1, -2.5);
    colonyStrip.floor1Group.add(pole);
  });

  const booth = new THREE.Mesh(new THREE.BoxGeometry(4.5, 1.0, 2.2), crimsonVelvetMat);
  booth.position.set(-7.5, 0.5, -5.5);
  colonyStrip.floor1Group.add(booth);

  const stripPoker = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 1.8, 1.0, 14), feltMat);
  stripPoker.position.set(7.8, 0.5, -4.0);
  colonyStrip.floor1Group.add(stripPoker);

  [-1.3, 1.3].forEach((sx, i) => {
    const cone = new THREE.Mesh(
      new THREE.ConeGeometry(2.2, 5.4, 16, 1, true),
      new THREE.MeshBasicMaterial({
        color: i === 0 ? 0xff2a85 : 0x00f0ff,
        transparent: true,
        opacity: 0.14,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    cone.position.set(sx, 3.2, -2.5);
    colonyStrip.floor1Group.add(cone);
  });
  addArchitecturalDetail(colonyStrip, 'mirrorball', 0, 6.7, -2.5);
  addArchitecturalDetail(colonyStrip, 'speaker_stack', -3.4, 0, -7.8);
  addArchitecturalDetail(colonyStrip, 'speaker_stack', 3.4, 0, -7.8);
  addArchitecturalDetail(colonyStrip, 'bottle_shelf', 0, 0, -9.0);
  addArchitecturalDetail(colonyStrip, 'bar_stools', 0, 0, -7.5);
  addArchitecturalDetail(colonyStrip, 'velvet_sofa', -7.6, 0, 4.4);

  addWallWithDoorway(colonyStrip, 1, 'z', 4.6, -9.2, 2.5, -0.5, 'wood', 0x581c87, 0.4);

  addRingMarker(colonyStrip, 'strip_empire', 'Manage Strip Club & Launder Cash', 'empire', -7.2, -2.2, 0xf43f5e);
  addRingMarker(colonyStrip, 'strip_club_desk', 'Interactive Stage, VIP Booth & Dancers', 'strip_club', 0, 1.6, 0xff2a85);
  addRingMarker(colonyStrip, 'strip_vip', 'Book VIP Champagne Booth ($1,200)', 'vip_lounge', -4.2, -5.0, 0xa855f7);
  addRingMarker(colonyStrip, 'strip_poker', "Backroom Texas Hold'em vs Rivals", 'poker', 7.8, -0.8, 0xfbbf24);

  // 7. Port Miami Pier 4 Smuggling Warehouse (exit at (106, 77.5))
  const warehouse = makeRoomShell(
    'port_warehouse',
    'Port Miami Pier 4 Warehouse',
    new THREE.Vector3(-840, 0, 0),
    new THREE.Vector3(106, 0.05, 77.5),
    0x27272a,
    0x3f3f46,
    0xf59e0b,
    textures.vaultMetalMap
  );
  [
    [-7, 1.0, -5, 0xb91c1c],
    [-4, 1.0, -6, 0x1d4ed8],
    [6.5, 1.2, -5.5, 0x15803d],
    [7.2, 0.8, 0.5, 0xd97706],
  ].forEach(([cx, cy, cz, col]) => {
    const crate = new THREE.Mesh(
      new THREE.BoxGeometry(2.6, cy * 2, 2.6),
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.68, metalness: 0.25 })
    );
    crate.position.set(cx, cy, cz);
    warehouse.floor1Group.add(crate);
  });

  const forklift = new THREE.Mesh(
    new THREE.BoxGeometry(2.0, 1.8, 2.8),
    new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.45, metalness: 0.45 })
  );
  forklift.position.set(0, 0.9, -5.5);
  warehouse.floor1Group.add(forklift);
  addWallWithDoorway(warehouse, 1, 'z', -3.6, -9.2, 3.0, -0.5, 'bars', 0x3f3f46, 0.4);

  addRingMarker(warehouse, 'port_stocks', 'Trade Contraband Crates & Black Market', 'stocks', -6.5, -1.8, 0xf59e0b);
  addRingMarker(warehouse, 'port_smuggle', 'Launch Havana Sea Boat Run', 'smuggle_sea', 0, -1.5, 0x00f0ff);
  addRingMarker(warehouse, 'port_empire', 'Warehouse Stash & Laundering', 'empire', 6.5, -2.2, 0x22c55e);

  // 8. Ammu-Vice Gun Shop + Indoor 3D Firing Range (exit at (-50, -61))
  const gunShop = makeRoomShell(
    'gun_shop',
    'Ammu-Vice Armory & Range',
    new THREE.Vector3(-910, 0, 0),
    new THREE.Vector3(-50, 0.05, -61),
    0x1c1917,
    0x44403c,
    0xef4444,
    textures.vaultMetalMap
  );
  const gunCounter = new THREE.Mesh(new THREE.BoxGeometry(6.5, 1.25, 1.6), woodMat);
  gunCounter.position.set(-4.5, 0.62, -4.2);
  gunShop.floor1Group.add(gunCounter);

  [-8.5, -4.5, -0.5].forEach((rx) => {
    const rack = new THREE.Mesh(new THREE.BoxGeometry(2.6, 3.2, 0.5), darkMetalMat);
    rack.position.set(rx, 2.2, -8.9);
    gunShop.floor1Group.add(rack);
  });

  // Indoor 3D Firing Range Partition Wall + Walkable Doorway + Silhouette Targets on right bay
  addWallWithDoorway(gunShop, 1, 'z', 1.6, -9.2, 3.5, -0.5, 'bars', 0x57534e, 0.45);
  [3.6, 6.4, 9.2].forEach((tx, idx) => {
    const target = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 1.55, 0.14),
      new THREE.MeshBasicMaterial({ color: idx === 1 ? 0xef4444 : 0xfacc15 })
    );
    target.position.set(tx, 1.65, -7.8 + idx * 0.4);
    gunShop.floor1Group.add(target);
  });

  const ammoCrate = new THREE.Mesh(
    new THREE.BoxGeometry(2.2, 1.1, 1.6),
    new THREE.MeshStandardMaterial({ color: 0x365314, roughness: 0.72 })
  );
  ammoCrate.position.set(-7.5, 0.55, 1.0);
  gunShop.floor1Group.add(ammoCrate);

  addRingMarker(gunShop, 'gun_shop_buy', 'Browse Firearms, Knives & Kevlar', 'gun_shop', -4.5, -1.4, 0xef4444);
  addRingMarker(gunShop, 'gun_shop_range', 'Enter 3D Live Firing Range (Aim & Score)', 'gun_range', 6.4, 1.2, 0xfacc15);

  // 9. Sunshine Motors Car Dealership (exit at (10, -63))
  const carDealer = makeRoomShell(
    'car_dealer',
    'Sunshine Motors Showroom',
    new THREE.Vector3(-980, 0, 0),
    new THREE.Vector3(10, 0.05, -63),
    0x0f172a,
    0x1e293b,
    0x00f0ff,
    textures.showroomFloorMap
  );
  const turntable = new THREE.Mesh(new THREE.CylinderGeometry(3.8, 4.1, 0.35, 24), darkMetalMat);
  turntable.position.set(0, 0.18, -2.0);
  carDealer.floor1Group.add(turntable);

  const displayCar = createChinatownSportsCar(false);
  displayCar.bodyMat.color.setHex(0x00f0ff);
  displayCar.root.position.set(0, 0.35, -2.0);
  displayCar.root.rotation.y = 0.6;
  carDealer.floor1Group.add(displayCar.root);

  const salesDesk = new THREE.Mesh(
    new THREE.BoxGeometry(4.2, 1.1, 1.5),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 })
  );
  salesDesk.position.set(-7.5, 0.55, -5.5);
  carDealer.floor1Group.add(salesDesk);
  addWallWithDoorway(carDealer, 1, 'z', -4.2, -9.2, 2.5, -1.5, 'glass', 0x1e293b, 0.4);

  addRingMarker(carDealer, 'dealer_buy', 'Inspect Showroom & Buy Cars/Boats/Planes', 'car_dealer', -6.8, -2.0, 0x00f0ff);

  // 10 & 11. Diners
  const makeDinerInterior = (
    id: 'diner_west' | 'diner_east',
    title: string,
    originX: number,
    exitStreet: THREE.Vector3,
    boothHex: number,
    neonHex: number
  ) => {
    const diner = makeRoomShell(
      id,
      title,
      new THREE.Vector3(originX, 0, 0),
      exitStreet,
      0xffffff,
      0xfef3c7,
      neonHex,
      textures.dinerFloorMap
    );
    const boothMat = new THREE.MeshStandardMaterial({ color: boothHex, roughness: 0.52 });
    const counter = new THREE.Mesh(new THREE.BoxGeometry(9.5, 1.15, 1.5), boothMat);
    counter.position.set(0, 0.58, -5.8);
    diner.floor1Group.add(counter);

    [-7.5, 7.5].forEach((bx) => {
      const boothSeat = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.0, 2.8), boothMat);
      boothSeat.position.set(bx, 0.5, -1.5);
      diner.floor1Group.add(boothSeat);
    });
    addArchitecturalDetail(diner, 'jukebox', 8.8, 0, -7.8);
    addArchitecturalDetail(diner, 'bar_stools', 0, 0, -4.6);
    addWallWithDoorway(diner, 1, 'z', -4.8, -9.2, 2.5, -1.5, 'glass', 0xfef3c7, 0.35);

    addRingMarker(diner, `${id}_order`, 'Order 1980s Combo Meal (Heal + Armor)', 'diner', 0, -2.5, neonHex);
    return diner;
  };

  const dinerWest = makeDinerInterior(
    'diner_west',
    'Vice Burger & Shakes',
    -1050,
    new THREE.Vector3(-50, 0.05, -1),
    0xf43f5e,
    0xf43f5e
  );

  const dinerEast = makeDinerInterior(
    'diner_east',
    'Tropicana Taco Express',
    -1120,
    new THREE.Vector3(10, 0.05, 61),
    0x14b8a6,
    0xfacc15
  );

  // 12. Miami City Hall (exit at (-105, -0.5))
  const cityHall = makeRoomShell(
    'city_hall',
    'Miami City Hall Chambers',
    new THREE.Vector3(-1190, 0, 0),
    new THREE.Vector3(-105, 0.05, -0.5),
    0xe2e8f0,
    0x1e293b,
    0xfacc15,
    textures.marbleMap
  );
  const podium = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 2.0, 1.25, 16), woodMat);
  podium.position.set(0, 0.62, -4.8);
  cityHall.floor1Group.add(podium);

  const seal = new THREE.Mesh(
    new THREE.CylinderGeometry(1.3, 1.3, 0.15, 24),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.85, roughness: 0.22 })
  );
  seal.rotation.x = Math.PI / 2;
  seal.position.set(0, 3.6, -8.9);
  cityHall.floor1Group.add(seal);
  addArchitecturalDetail(cityHall, 'marble_column', -2.8, 0, 4.8);
  addArchitecturalDetail(cityHall, 'marble_column', 2.8, 0, 4.8);
  addArchitecturalDetail(cityHall, 'chandelier', 0, 6.7, -1.2);
  addArchitecturalDetail(cityHall, 'potted_palm', -10.5, 0, 7.2);
  addArchitecturalDetail(cityHall, 'potted_palm', 10.5, 0, 7.2);
  addWallWithDoorway(cityHall, 1, 'z', -4.2, -9.2, 2.5, -1.5, 'wood', 0x1e293b, 0.4);
  addWallWithDoorway(cityHall, 1, 'z', 4.2, -9.2, 2.5, -1.5, 'wood', 0x1e293b, 0.4);

  addRingMarker(cityHall, 'cityhall_politics', 'Campaign, Super PACs & Ordinances', 'politics', 0, -1.8, 0xfacc15);
  addRingMarker(cityHall, 'cityhall_bodyguards', 'Recruit Executive Bodyguard Detail', 'bodyguards', -6.5, -1.8, 0x38bdf8);
  addRingMarker(cityHall, 'cityhall_enforce', 'Precinct Payoffs & Accountant Wire', 'enforcement', 6.5, -1.8, 0xa855f7);

  // 13-17. Havana Interiors
  const havanaCantina = makeRoomShell(
    'havana_cantina',
    'La Bodeguita Havana Cantina & Suite',
    new THREE.Vector3(-1260, 0, 0),
    new THREE.Vector3(318, 0.05, -14),
    0x451a03,
    0x7c2d12,
    0xf59e0b,
    textures.terrazzoMap
  );
  const rumBar = new THREE.Mesh(new THREE.BoxGeometry(7.2, 1.15, 1.5), woodMat);
  rumBar.position.set(-5.0, 0.58, -5.8);
  havanaCantina.floor1Group.add(rumBar);
  addArchitecturalDetail(havanaCantina, 'bottle_shelf', -5.0, 0, -8.8);
  addArchitecturalDetail(havanaCantina, 'bar_stools', -5.0, 0, -4.4);
  addArchitecturalDetail(havanaCantina, 'potted_palm', -10.4, 0, 7.0);
  addArchitecturalDetail(havanaCantina, 'art_frame', -6.5, 3.2, -9.15);

  addFurniture(havanaCantina, 'bed', 7.0, 0, -5.0);
  addFurniture(havanaCantina, 'tv', 1.4, 0, -8.2);
  addWallWithDoorway(havanaCantina, 1, 'z', 3.2, -9.2, 3.0, -0.5, 'wood', 0x7c2d12, 0.45);

  addRingMarker(havanaCantina, 'hc_bedroom', 'Havana Bedroom Suite & Romance', 'bedroom', 7.0, -1.2, 0xff2a85);
  addRingMarker(havanaCantina, 'hc_tv', 'Watch 1986 Vice TV (Havana)', 'tv_watch', 1.4, -6.2, 0x00f0ff);
  addRingMarker(havanaCantina, 'hc_empire', 'Havana Empire Vault & Laundering', 'empire', -5.0, -2.5, 0xfbbf24);
  addRingMarker(havanaCantina, 'hc_bodyguards', 'Hire Havana Bodyguard Detail', 'bodyguards', -1.2, -2.2, 0x38bdf8);

  const havanaCasino = makeRoomShell(
    'havana_casino',
    'El Nacional Havana Casino & Salon',
    new THREE.Vector3(-1330, 0, 0),
    new THREE.Vector3(365, 0.05, -14),
    0x064e3b,
    0x7f1d1d,
    0xfacc15,
    textures.clubCarpetMap
  );
  const hPoker = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.0, 1.0, 16), feltMat);
  hPoker.position.set(5.5, 0.5, -3.5);
  havanaCasino.floor1Group.add(hPoker);

  const hBj = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 1.7, 1.0, 14), feltMat);
  hBj.position.set(-5.5, 0.5, -3.5);
  havanaCasino.floor1Group.add(hBj);
  addArchitecturalDetail(havanaCasino, 'chandelier', -5.5, 6.7, -3.0);
  addArchitecturalDetail(havanaCasino, 'chandelier', 5.5, 6.7, -3.0);
  addArchitecturalDetail(havanaCasino, 'potted_palm', -10.5, 0, 7.2);
  addArchitecturalDetail(havanaCasino, 'potted_palm', 10.5, 0, 7.2);
  addWallWithDoorway(havanaCasino, 1, 'z', 0, -9.2, 2.8, -0.5, 'wood', 0x7f1d1d, 0.45);

  addRingMarker(havanaCasino, 'hcas_bj', 'Play Blackjack, Roulette & Video Poker', 'casino', -5.5, -0.3, 0x00f0ff);
  addRingMarker(havanaCasino, 'hcas_poker', "Play Havana High-Stakes Hold'em", 'poker', 5.5, -0.3, 0xfacc15);

  const havanaCabaret = makeRoomShell(
    'havana_cabaret',
    'Tropicana Habana Cabaret & Lounge',
    new THREE.Vector3(-1400, 0, 0),
    new THREE.Vector3(365, 0.05, 42),
    0x3b0764,
    0x701a75,
    0xff2a85,
    textures.clubCarpetMap
  );
  const hStage = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 4.0, 0.55, 24), crimsonVelvetMat);
  hStage.position.set(0, 0.28, -3.0);
  havanaCabaret.floor1Group.add(hStage);
  addArchitecturalDetail(havanaCabaret, 'mirrorball', 0, 6.7, -3.0);
  addArchitecturalDetail(havanaCabaret, 'speaker_stack', -3.5, 0, -7.8);
  addArchitecturalDetail(havanaCabaret, 'speaker_stack', 3.5, 0, -7.8);
  addArchitecturalDetail(havanaCabaret, 'potted_palm', 8.8, 0, -7.2);
  addWallWithDoorway(havanaCabaret, 1, 'z', -4.2, -9.2, 2.8, -1.5, 'wood', 0x701a75, 0.4);

  addRingMarker(havanaCabaret, 'hcab_strip', 'Tropicana Showgirls, VIP Booth & Tips', 'strip_club', 0, 1.0, 0xff2a85);
  addRingMarker(havanaCabaret, 'hcab_empire', 'Cabaret Stash & Laundering Desk', 'empire', -6.8, -1.5, 0x22c55e);

  const havanaBank = makeRoomShell(
    'havana_bank',
    'Banco de La Habana Offshore Branch',
    new THREE.Vector3(-1470, 0, 0),
    new THREE.Vector3(318, 0.05, 42),
    0x1e293b,
    0x334155,
    0x00f0ff,
    textures.vaultMetalMap
  );
  const hTeller = new THREE.Mesh(new THREE.BoxGeometry(9.5, 1.25, 1.5), darkMetalMat);
  hTeller.position.set(0, 0.62, -5.2);
  havanaBank.floor1Group.add(hTeller);
  addArchitecturalDetail(havanaBank, 'teller_grille', 0, 0, -5.2);
  addArchitecturalDetail(havanaBank, 'vault_lockers', -4.5, 0, -8.9);
  addArchitecturalDetail(havanaBank, 'chandelier', 0, 6.7, -1.0);
  addWallWithDoorway(havanaBank, 1, 'z', 2.4, -9.2, 2.5, -1.5, 'bars', 0x334155, 0.35);

  addRingMarker(havanaBank, 'hbank_stocks', 'Offshore Stock Market & Broker CPAs', 'stocks', -4.5, -1.5, 0x00f0ff);
  addRingMarker(havanaBank, 'hbank_enforce', 'Accountant Police Payoffs & Bribes', 'enforcement', 4.5, -1.5, 0xa855f7);

  const havanaArmory = makeRoomShell(
    'havana_armory',
    'Armería Havana & Contraband Depot',
    new THREE.Vector3(-1540, 0, 0),
    new THREE.Vector3(295, 0.05, 76),
    0x27272a,
    0x44403c,
    0xef4444,
    textures.vaultMetalMap
  );
  const hArmCounter = new THREE.Mesh(new THREE.BoxGeometry(8.5, 1.2, 1.5), woodMat);
  hArmCounter.position.set(0, 0.6, -4.5);
  havanaArmory.floor1Group.add(hArmCounter);
  addArchitecturalDetail(havanaArmory, 'vault_lockers', 0, 0, -8.8);

  addRingMarker(havanaArmory, 'harm_guns', 'Buy Firearms, Knives & Heavy Kevlar', 'gun_shop', -5.5, -1.4, 0xef4444);
  addRingMarker(havanaArmory, 'harm_smuggle', 'Launch Havana -> Miami Smuggle Run', 'smuggle_sea', 0, -1.4, 0x00f0ff);
  addRingMarker(havanaArmory, 'harm_travel', 'Charter Instant Flight Back to Miami', 'fast_travel_miami', 5.8, -1.4, 0xfacc15);

  // 18. Neon Palms Record Studio (exit at (26, 56))
  const recordStudio = makeRoomShell(
    'record_studio',
    'Neon Palms Record Studio',
    new THREE.Vector3(-1610, 0, 0),
    new THREE.Vector3(26, 0.05, 56),
    0x1e1b4b,
    0x312e81,
    0xa855f7,
    textures.clubCarpetMap
  );
  const mixingConsole = new THREE.Mesh(new THREE.BoxGeometry(6.8, 1.05, 1.9), darkMetalMat);
  mixingConsole.position.set(-2.5, 0.52, -4.2);
  recordStudio.floor1Group.add(mixingConsole);

  const vocalBoothGlass = new THREE.Mesh(
    new THREE.BoxGeometry(5.6, 3.8, 0.18),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.12, metalness: 0.8, transparent: true, opacity: 0.45 })
  );
  vocalBoothGlass.position.set(0, 1.9, -7.2);
  recordStudio.floor1Group.add(vocalBoothGlass);
  addArchitecturalDetail(recordStudio, 'gold_plaques', -6.8, 0.8, -9.1);
  addArchitecturalDetail(recordStudio, 'speaker_stack', -7.2, 0, -4.2);
  addArchitecturalDetail(recordStudio, 'speaker_stack', 7.2, 0, -4.2);
  addWallWithDoorway(recordStudio, 1, 'z', 2.8, -9.2, 3.0, -0.5, 'glass', 0x312e81, 0.35);

  addRingMarker(recordStudio, 'studio_biz', 'Manage Neon Palms Record Label & Launder', 'side_business', -4.5, -1.6, 0xa855f7);
  addRingMarker(recordStudio, 'studio_emp', 'Empire Stash & Revenue Ledger', 'empire', 5.2, -1.6, 0xfbbf24);

  // 19. Biscayne Import/Export Brokerage (exit at (-65, 41))
  const importBrokerage = makeRoomShell(
    'import_brokerage',
    'Biscayne Import/Export Brokerage',
    new THREE.Vector3(-1680, 0, 0),
    new THREE.Vector3(-65, 0.05, 41),
    0x1c1917,
    0x334155,
    0x06b6d4,
    textures.marbleMap
  );
  const execDesk = new THREE.Mesh(new THREE.BoxGeometry(5.8, 1.1, 1.8), woodMat);
  execDesk.position.set(0, 0.55, -5.2);
  importBrokerage.floor1Group.add(execDesk);
  addArchitecturalDetail(importBrokerage, 'chandelier', 0, 6.7, -1.2);
  addArchitecturalDetail(importBrokerage, 'potted_palm', -10.5, 0, 7.2);
  addArchitecturalDetail(importBrokerage, 'art_frame', 0, 3.4, -9.15);
  addWallWithDoorway(importBrokerage, 1, 'z', -3.6, -9.2, 2.5, -1.5, 'glass', 0x334155, 0.4);

  addRingMarker(importBrokerage, 'brok_biz', 'Manage Freight Brokerage & Launder', 'side_business', -5.5, -1.8, 0x06b6d4);
  addRingMarker(importBrokerage, 'brok_stocks', 'Offshore Commodities & Stock Market', 'stocks', 0, -1.8, 0xfacc15);
  addRingMarker(importBrokerage, 'brok_smuggle', 'Charter Smuggle Cargo Run', 'smuggle_sea', 5.5, -1.8, 0x22c55e);

  // 20. South Beach Reef Dive & Marina (exit at (112, -28.5))
  const diveMarina = makeRoomShell(
    'dive_marina',
    'South Beach Reef Dive & Marina',
    new THREE.Vector3(-1750, 0, 0),
    new THREE.Vector3(112, 0.05, -28.5),
    0x0f172a,
    0x155e75,
    0x00f0ff,
    textures.boardwalkMap
  );
  const diveCounter = new THREE.Mesh(new THREE.BoxGeometry(6.5, 1.1, 1.5), woodMat);
  diveCounter.position.set(-3.5, 0.55, -5.2);
  diveMarina.floor1Group.add(diveCounter);
  addArchitecturalDetail(diveMarina, 'potted_palm', 9.2, 0, 7.0);
  addArchitecturalDetail(diveMarina, 'art_frame', 6.5, 3.2, -9.15);
  addWallWithDoorway(diveMarina, 1, 'z', 2.4, -9.2, 2.5, -1.5, 'wood', 0x155e75, 0.45);

  [-5, -3.5, -2].forEach((tx) => {
    const rackTank = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.22, 1.2, 10),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.35, metalness: 0.55 })
    );
    rackTank.position.set(tx, 1.6, -8.5);
    diveMarina.floor1Group.add(rackTank);
  });

  addRingMarker(diveMarina, 'dive_upgrade', 'Upgrade Scuba Oxygen Tank & Dive Suit', 'dive_gear', -3.5, -1.8, 0x00f0ff);
  addRingMarker(diveMarina, 'dive_biz', 'Manage Dive Charter Business', 'side_business', 4.5, -1.8, 0x22c55e);
  addRingMarker(diveMarina, 'dive_dealer', 'Buy Dive Boats & Marine Fleet', 'car_dealer', 0, -1.8, 0xfbbf24);

  // 21. Vice Couture Boutique (exit at (65, 41))
  const coutureBoutique = makeRoomShell(
    'couture_boutique',
    'Vice Couture Boutique',
    new THREE.Vector3(-1820, 0, 0),
    new THREE.Vector3(65, 0.05, 41),
    0x31102f,
    0x500724,
    0xf43f5e,
    textures.marbleMap
  );
  [-5.5, 0, 5.5].forEach((px) => {
    const ped = new THREE.Mesh(
      new THREE.CylinderGeometry(0.95, 1.1, 0.9, 14),
      new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.35 })
    );
    ped.position.set(px, 0.45, -5.8);
    coutureBoutique.floor1Group.add(ped);
  });
  addArchitecturalDetail(coutureBoutique, 'garment_rack', -6.8, 0, -7.8);
  addArchitecturalDetail(coutureBoutique, 'garment_rack', 6.8, 0, -7.8);
  addArchitecturalDetail(coutureBoutique, 'chandelier', 0, 6.7, -1.2);
  addArchitecturalDetail(coutureBoutique, 'velvet_sofa', 6.8, 0, 4.2);
  addWallWithDoorway(coutureBoutique, 1, 'z', 1.8, -9.2, 2.5, -1.5, 'glass', 0x500724, 0.45);

  addRingMarker(coutureBoutique, 'boutique_wardrobe', 'Shop Outfits (Wetsuit, Velvet, BDU & Suits)', 'wardrobe_boutique', -3.8, -1.8, 0xff2a85);
  addRingMarker(coutureBoutique, 'boutique_biz', 'Manage Couture Label & Stash', 'side_business', 3.8, -1.8, 0xfbbf24);

  // 22. Fort Biscayne Command Bunker (exit at (-192, 96))
  const militaryBunker = makeRoomShell(
    'military_bunker',
    'Fort Biscayne Command Bunker',
    new THREE.Vector3(-1890, 0, 0),
    new THREE.Vector3(-192, 0.05, 96),
    0x1c2114,
    0x2f3a1e,
    0xf59e0b,
    textures.camoMetalMap
  );
  const warTable = new THREE.Mesh(new THREE.CylinderGeometry(2.5, 2.5, 1.0, 12), darkMetalMat);
  warTable.position.set(0, 0.5, -3.5);
  militaryBunker.floor1Group.add(warTable);

  [-6.5, 6.5].forEach((cx) => {
    const crate = new THREE.Mesh(
      new THREE.BoxGeometry(2.6, 1.4, 2.0),
      new THREE.MeshStandardMaterial({
        color: 0x3b4628,
        map: textures.camoMetalMap,
        normalMap: textures.camoMetalNormal,
        normalScale: new THREE.Vector2(0.75, 0.75),
        roughness: 0.72,
      })
    );
    crate.position.set(cx, 0.7, -5.5);
    militaryBunker.floor1Group.add(crate);
  });
  addWallWithDoorway(militaryBunker, 1, 'z', -3.4, -9.2, 2.8, -0.5, 'bars', 0x2f3a1e, 0.35);

  addRingMarker(militaryBunker, 'bunker_raid', 'Crack Fort Biscayne Munitions Vault', 'military_raid', 0, -0.4, 0xef4444);
  addRingMarker(militaryBunker, 'bunker_arms', 'Military Grade Firearms & Knives', 'gun_shop', -5.8, -1.8, 0xfacc15);

  // 23. Biscayne Lanes Bowling Alley & Darts (exit at (-5, 30) aligned with North Entrance)
  const bowlingAlley = makeRoomShell(
    'bowling_alley',
    'Biscayne Lanes Bowling & Darts',
    new THREE.Vector3(-1960, 0, 0),
    new THREE.Vector3(-5, 0.05, 30.2),
    0x312e81,
    0x1e1b4b,
    0x00f0ff,
    textures.boardwalkMap
  );
  [-3.8, 0.6, 5.0].forEach((lx) => {
    const lane = new THREE.Mesh(
      new THREE.BoxGeometry(2.6, 0.08, 12.2),
      new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.2, metalness: 0.1 })
    );
    lane.position.set(lx, 0.04, -2.2);
    bowlingAlley.floor1Group.add(lane);

    for (let row = 0; row < 4; row++) {
      for (let col = 0; col <= row; col++) {
        const pin = new THREE.Mesh(
          new THREE.CylinderGeometry(0.08, 0.13, 0.65, 8),
          new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3 })
        );
        pin.position.set(lx + (col - row * 0.5) * 0.36, 0.36, -6.5 - row * 0.36);
        bowlingAlley.floor1Group.add(pin);
      }
    }
  });
  const dartBoard = new THREE.Mesh(
    new THREE.CylinderGeometry(0.68, 0.68, 0.12, 16),
    new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.5 })
  );
  dartBoard.rotation.x = Math.PI / 2;
  dartBoard.position.set(-9.5, 2.2, -9.1);
  bowlingAlley.floor1Group.add(dartBoard);
  addWallWithDoorway(bowlingAlley, 1, 'z', -6.2, -9.2, 3.0, -0.5, 'wood', 0x312e81, 0.45);

  addRingMarker(bowlingAlley, 'bowl_play', 'Bowl 3D Frame at Biscayne Lanes', 'bowling', 0.6, 4.8, 0x00f0ff);
  addRingMarker(bowlingAlley, 'bowl_darts', 'Play Championship 3D Darts', 'darts', -8.8, 1.5, 0xfacc15);

  // 24. Neon Palms Roller Skating Rink (exit at (45.5, 68) aligned with Ocean Dr West Entrance)
  const rollerRink = makeRoomShell(
    'roller_rink',
    'Neon Palms Roller Skating Rink',
    new THREE.Vector3(-2030, 0, 0),
    new THREE.Vector3(45.5, 0.05, 68),
    0x1e1b4b,
    0x4c1d95,
    0xff2a85,
    textures.clubCarpetMap
  );
  const skateOval = new THREE.Mesh(
    new THREE.RingGeometry(2.5, 8.2, 28),
    new THREE.MeshBasicMaterial({ color: 0x06b6d4, transparent: true, opacity: 0.35, side: THREE.DoubleSide })
  );
  skateOval.rotation.x = -Math.PI / 2;
  skateOval.position.set(0, 0.04, -1.5);
  rollerRink.floor1Group.add(skateOval);
  const djBooth = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.4, 1.6), darkMetalMat);
  djBooth.position.set(0, 0.7, -7.8);
  rollerRink.floor1Group.add(djBooth);
  addArchitecturalDetail(rollerRink, 'mirrorball', 0, 6.7, -1.5);
  addArchitecturalDetail(rollerRink, 'speaker_stack', -3.4, 0, -7.8);
  addArchitecturalDetail(rollerRink, 'speaker_stack', 3.4, 0, -7.8);
  addRingMarker(rollerRink, 'roller_trick', 'Pop 1986 Disco Skate Tricks & Spin', 'roller_skate', 0, -1.5, 0xff2a85);

  // 25. Metro-Dade Police Station, Jail Cells & Drunk Tank (2 Floors · Walled Cells & Squad Room · exit at (-98, 49.8))
  const policeStation = makeRoomShell(
    'police_station',
    'Metro-Dade Police Precinct & Drunk Tank',
    new THREE.Vector3(-2100, 0, 0),
    new THREE.Vector3(-98, 0.05, 49.8),
    0xcbd5e1,
    0x1e3a8a,
    0x38bdf8,
    textures.terrazzoMap
  );
  const bookingDesk = new THREE.Mesh(new THREE.BoxGeometry(6.2, 1.25, 1.5), woodMat);
  bookingDesk.position.set(0, 0.62, -1.2);
  policeStation.floor1Group.add(bookingDesk);
  // Jail Cell & Drunk Tank Iron Bars + Side Partition Walls + Locked Cell Doors
  [-7.2, 7.2].forEach((cx) => {
    for (let b = -2.0; b <= 2.0; b += 0.5) {
      const bar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.05, 0.05, 4.4, 6),
        new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.85, roughness: 0.3 })
      );
      bar.position.set(cx + b, 2.2, -5.0);
      policeStation.floor1Group.add(bar);
    }
    const bench = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.45, 1.1), darkMetalMat);
    bench.position.set(cx, 0.25, -7.6);
    policeStation.floor1Group.add(bench);
  });
  addWallWithDoorway(policeStation, 1, 'z', -3.8, -9.2, -2.5, -5.8, 'bars', 0x334155, 0.25);
  addWallWithDoorway(policeStation, 1, 'z', 3.8, -9.2, -2.5, -5.8, 'bars', 0x334155, 0.25);
  addWallWithDoorway(policeStation, 1, 'x', -3.6, -11.5, -3.8, -7.2, 'bars', 0x334155, 0.2);
  addWallWithDoorway(policeStation, 1, 'x', -3.6, 3.8, 11.5, 7.2, 'bars', 0x334155, 0.2);

  addRingMarker(policeStation, 'precinct_desk', 'Booking Desk: Bail, Bribe or Breakout', 'jail_desk', 0, 1.0, 0xfacc15);
  addRingMarker(policeStation, 'precinct_payoff', 'Clear Wanted Record / Immunity', 'enforcement', 0, 3.8, 0x38bdf8);

  addSecondFloor(policeStation, 0x334155, 0x1e293b, 0xef4444, textures.terrazzoMap);
  addFurniture(policeStation, 'desk', -6.8, 6.6, -5.2);
  addFurniture(policeStation, 'desk', 6.8, 6.6, -5.2);
  addFurniture(policeStation, 'tv', 0, 6.6, -8.2);
  addArchitecturalDetail(policeStation, 'vault_lockers', -9.2, 6.6, -8.8);
  addWallWithDoorway(policeStation, 2, 'z', -3.2, -9.2, 2.5, -0.5, 'wood', 0x1e3a8a, 0.4);
  addWallWithDoorway(policeStation, 2, 'z', 3.2, -9.2, 2.5, -0.5, 'wood', 0x1e3a8a, 0.4);
  addRingMarker(policeStation, 'precinct_tv2', 'Watch 1986 Vice TV (Squad Room)', 'tv_watch', 0, -6.2, 0x00f0ff, 2);

  // 26. Biscayne Downs Horse & Dog Racing Track Clubhouse (exit at (-165, -162))
  const raceTrack = makeRoomShell(
    'race_track',
    'Biscayne Downs Turf & Greyhound Club',
    new THREE.Vector3(-2170, 0, 0),
    new THREE.Vector3(-165, 0.05, -162),
    0x14532d,
    0x78350f,
    0xfacc15,
    textures.marbleMap
  );
  const toteBoard = new THREE.Mesh(
    new THREE.BoxGeometry(10.5, 3.2, 0.4),
    new THREE.MeshBasicMaterial({ color: 0x0f172a })
  );
  toteBoard.position.set(0, 3.0, -8.8);
  raceTrack.floor1Group.add(toteBoard);
  addFurniture(raceTrack, 'desk', -5.5, 0, -4.5);
  addFurniture(raceTrack, 'dining', 5.5, 0, -4.0);
  addArchitecturalDetail(raceTrack, 'chandelier', 0, 6.7, -1.2);
  addArchitecturalDetail(raceTrack, 'bottle_shelf', -7.2, 0, -8.8);
  addRingMarker(raceTrack, 'track_bet', 'Place Horse & Greyhound Bets', 'race_bet', 0, -1.2, 0xfacc15);
  addRingMarker(raceTrack, 'track_bar', 'Turf Club Bar & Highballs', 'bar_drink', -5.5, -1.5, 0x38bdf8);

  // 27. Orange Bowl Vice NFL Football Stadium Skybox (exit at (18, -182))
  const footballStadium = makeRoomShell(
    'football_stadium',
    'Orange Bowl Vice Stadium VIP Skybox',
    new THREE.Vector3(-2240, 0, 0),
    new THREE.Vector3(18, 0.05, -182),
    0x15803d,
    0x0f172a,
    0x00f0ff,
    textures.clubCarpetMap
  );
  const yardLines = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 7),
    new THREE.MeshBasicMaterial({ color: 0x16a34a })
  );
  yardLines.rotation.x = -Math.PI / 2;
  yardLines.position.set(0, 0.04, -3.5);
  footballStadium.floor1Group.add(yardLines);
  addFurniture(footballStadium, 'tv', -6.8, 0, -8.2);
  addFurniture(footballStadium, 'dining', 6.2, 0, -5.0);
  addArchitecturalDetail(footballStadium, 'velvet_sofa', -7.2, 0, 4.4);
  addArchitecturalDetail(footballStadium, 'speaker_stack', -3.0, 0, -8.5);
  addArchitecturalDetail(footballStadium, 'speaker_stack', 3.0, 0, -8.5);
  addWallWithDoorway(footballStadium, 1, 'z', 3.4, -9.2, 2.5, -0.8, 'glass', 0x0f172a, 0.4);
  addRingMarker(footballStadium, 'stadium_watch', 'Watch Live Sharks NFL Game & Sportsbook', 'football_bet', 0, -1.5, 0x00f0ff);
  addRingMarker(footballStadium, 'stadium_tv', 'Watch 1986 Vice TV (Skybox Broadcast)', 'tv_watch', -6.8, -6.2, 0x00f0ff);
  addRingMarker(footballStadium, 'stadium_drink', 'Skybox Draft Beer & Concessions', 'bar_drink', 6.2, -1.5, 0xfacc15);

  // 28. Mac's Salty Anchor Dive Bar (exit at (-45, 198.5) aligned with North Entrance)
  const diveBar = makeRoomShell(
    'dive_bar',
    "Mac's Salty Anchor Dive Bar",
    new THREE.Vector3(-2310, 0, 0),
    new THREE.Vector3(-45, 0.05, 198.5),
    0x451a03,
    0x78350f,
    0xf97316,
    textures.boardwalkMap
  );
  const pubCounter = new THREE.Mesh(new THREE.BoxGeometry(7.2, 1.2, 1.5), woodMat);
  pubCounter.position.set(-1.5, 0.6, -5.8);
  diveBar.floor1Group.add(pubCounter);
  const poolTable = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.9, 5.2), feltMat);
  poolTable.position.set(7.2, 0.45, -3.5);
  diveBar.floor1Group.add(poolTable);
  const barDart = new THREE.Mesh(
    new THREE.CylinderGeometry(0.65, 0.65, 0.12, 16),
    new THREE.MeshStandardMaterial({ color: 0xef4444 })
  );
  barDart.rotation.x = Math.PI / 2;
  barDart.position.set(-9.2, 2.2, -9.1);
  diveBar.floor1Group.add(barDart);
  addArchitecturalDetail(diveBar, 'bottle_shelf', -1.5, 0, -8.8);
  addArchitecturalDetail(diveBar, 'bar_stools', -1.5, 0, -4.5);
  addArchitecturalDetail(diveBar, 'jukebox', 2.8, 0, -8.4);
  addWallWithDoorway(diveBar, 1, 'z', -6.2, -9.2, 2.8, -1.2, 'wood', 0x78350f, 0.4);
  addWallWithDoorway(diveBar, 1, 'z', 4.2, -9.2, 2.8, -1.2, 'wood', 0x78350f, 0.4);
  addRingMarker(diveBar, 'bar_order', 'Order Drinks & Shots (Watch Your BAC!)', 'bar_drink', -1.5, -2.5, 0xf97316);
  addRingMarker(diveBar, 'bar_darts', 'Throw 3D Darts for Cash Pot', 'darts', -8.8, 1.2, 0xfacc15);
  addRingMarker(diveBar, 'bar_biz', 'Manage Dive Bar Stash & Launder', 'side_business', 7.2, 1.2, 0x22c55e);

  // 29. MIA '86 Personal Aviation Hangar Bay (exit at (-45, 118))
  const miaHangar = makeRoomShell(
    'mia_hangar',
    "MIA '86 Personal Aircraft Hangar",
    new THREE.Vector3(-2380, 0, 0),
    new THREE.Vector3(-45, 0.05, 118),
    0x1e293b,
    0x334155,
    0x00f0ff,
    textures.vaultMetalMap
  );
  // Display fuselage & steel hangar maintenance gantry
  const hangarPlane = createLearjetRig(false);
  hangarPlane.root.scale.setScalar(0.85);
  hangarPlane.root.position.set(2.5, 0, -3.5);
  hangarPlane.root.rotation.y = -0.35;
  miaHangar.floor1Group.add(hangarPlane.root);
  const workBench = new THREE.Mesh(new THREE.BoxGeometry(5.5, 1.1, 1.5), darkMetalMat);
  workBench.position.set(-7.5, 0.55, -5.8);
  miaHangar.floor1Group.add(workBench);
  addArchitecturalDetail(miaHangar, 'vault_lockers', -7.5, 0, -8.8);
  addWallWithDoorway(miaHangar, 1, 'z', -4.2, -9.2, 3.0, -0.5, 'bars', 0x334155, 0.4);
  addRingMarker(miaHangar, 'hangar_manage', 'Select, Repair, Paint & Deploy Aircraft', 'hangar', -7.2, -1.8, 0x00f0ff);
  addRingMarker(miaHangar, 'hangar_dealer', 'Buy New Jets, Choppers & Seaplanes', 'car_dealer', -7.2, 2.2, 0xfbbf24);
  addRingMarker(miaHangar, 'hangar_havana', 'Dispatch Charter Flight to Havana', 'fast_travel_havana', 7.0, 4.5, 0x22c55e);

  // 30. El Palacio Presidencial · Havana (exit at (342, -36))
  const havanaPalace = makeRoomShell(
    'havana_palace',
    'El Palacio Presidencial · Havana',
    new THREE.Vector3(-2450, 0, 0),
    new THREE.Vector3(342, 0.05, -36),
    0xf5f3ee,
    0x7c2d12,
    0xfacc15,
    textures.marbleMap
  );
  const presCarpet = new THREE.Mesh(new THREE.PlaneGeometry(5.5, 15), crimsonVelvetMat);
  presCarpet.rotation.x = -Math.PI / 2;
  presCarpet.position.set(0, 0.03, 0);
  havanaPalace.floor1Group.add(presCarpet);
  const presPodium = new THREE.Mesh(new THREE.BoxGeometry(4.8, 1.35, 1.8), woodMat);
  presPodium.position.set(0, 0.68, -6.2);
  havanaPalace.floor1Group.add(presPodium);
  const cubaSeal = new THREE.Mesh(
    new THREE.CylinderGeometry(1.5, 1.5, 0.16, 24),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.88, roughness: 0.22 })
  );
  cubaSeal.rotation.x = Math.PI / 2;
  cubaSeal.position.set(0, 3.8, -8.9);
  havanaPalace.floor1Group.add(cubaSeal);
  addArchitecturalDetail(havanaPalace, 'marble_column', -2.8, 0, 4.8);
  addArchitecturalDetail(havanaPalace, 'marble_column', 2.8, 0, 4.8);
  addArchitecturalDetail(havanaPalace, 'chandelier', 0, 6.7, -1.2);
  addArchitecturalDetail(havanaPalace, 'potted_palm', -10.4, 0, 7.2);
  addArchitecturalDetail(havanaPalace, 'potted_palm', 10.4, 0, 7.2);
  addWallWithDoorway(havanaPalace, 1, 'z', -4.2, -9.2, 3.0, -0.5, 'wood', 0x7c2d12, 0.4);
  addWallWithDoorway(havanaPalace, 1, 'z', 4.2, -9.2, 3.0, -0.5, 'wood', 0x7c2d12, 0.4);
  addRingMarker(havanaPalace, 'palace_cabinet', 'Cuba Presidential Cabinet, Debt & Decrees', 'cuba_palace', 0, -2.5, 0xfacc15);
  addRingMarker(havanaPalace, 'palace_politics', 'Diplomatic Lobby & Endorsements', 'politics', -7.2, -1.5, 0x38bdf8);
  addRingMarker(havanaPalace, 'palace_guards', 'Assign Presidential Escort Detail', 'bodyguards', 7.2, -1.5, 0xff2a85);

  // 31. Fábrica Real de Tabaco Cohiba (exit at (302, 5))
  const havanaCigarFactory = makeRoomShell(
    'havana_cigar_factory',
    'Fábrica Real de Tabaco Cohiba',
    new THREE.Vector3(-2520, 0, 0),
    new THREE.Vector3(302, 0.05, 5),
    0x451a03,
    0x9a3412,
    0xf59e0b,
    textures.boardwalkMap
  );
  [-5.8, 0, 5.8].forEach((tx) => {
    const rollTable = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.0, 1.8), woodMat);
    rollTable.position.set(tx, 0.5, -4.5);
    havanaCigarFactory.floor1Group.add(rollTable);
  });
  addArchitecturalDetail(havanaCigarFactory, 'potted_palm', -10.2, 0, 7.2);
  addArchitecturalDetail(havanaCigarFactory, 'art_frame', -6.0, 3.2, -9.15);
  addWallWithDoorway(havanaCigarFactory, 1, 'z', 2.8, -9.2, 2.8, -0.5, 'wood', 0x9a3412, 0.4);
  addRingMarker(havanaCigarFactory, 'cigar_market', 'Trade Cohibas, Opioids & Contraband', 'stocks', -5.5, -0.5, 0xf59e0b);
  addRingMarker(havanaCigarFactory, 'cigar_smuggle', 'Dispatch Straits Tobacco Smuggle Run', 'smuggle_sea', 5.5, -0.5, 0x00f0ff);

  // 32. La Floridita & Buena Vista Salsa Club (exit at (342, 62))
  const havanaSalsaClub = makeRoomShell(
    'havana_salsa_club',
    'La Floridita & Buena Vista Salsa Club',
    new THREE.Vector3(-2590, 0, 0),
    new THREE.Vector3(342, 0.05, 62),
    0x3b0764,
    0x9f1239,
    0xff2a85,
    textures.terrazzoMap
  );
  const salsaStage = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.6, 0.55, 22), woodMat);
  salsaStage.position.set(0, 0.28, -4.5);
  havanaSalsaClub.floor1Group.add(salsaStage);
  [-1.2, 0, 1.2].forEach((dx) => {
    const conga = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.2, 1.1, 10), crimsonVelvetMat);
    conga.position.set(dx, 1.1, -4.5);
    havanaSalsaClub.floor1Group.add(conga);
  });
  addArchitecturalDetail(havanaSalsaClub, 'mirrorball', 0, 6.7, -3.0);
  addArchitecturalDetail(havanaSalsaClub, 'bottle_shelf', -7.2, 0, -8.8);
  addArchitecturalDetail(havanaSalsaClub, 'bar_stools', -7.2, 0, -5.8);
  addArchitecturalDetail(havanaSalsaClub, 'speaker_stack', -3.2, 0, -8.0);
  addArchitecturalDetail(havanaSalsaClub, 'speaker_stack', 3.2, 0, -8.0);
  addWallWithDoorway(havanaSalsaClub, 1, 'z', -4.2, -9.2, 2.8, -0.5, 'wood', 0x9f1239, 0.4);
  addRingMarker(havanaSalsaClub, 'salsa_bar', 'Order Daiquirís & Havana Club Rum', 'bar_drink', -6.8, -1.2, 0xf97316);
  addRingMarker(havanaSalsaClub, 'salsa_stage', 'Hit the Salsa Dance Floor & Lounge', 'strip_club', 0, -0.2, 0xff2a85);
  addRingMarker(havanaSalsaClub, 'salsa_darts', 'Backroom Havana Darts Tournament', 'darts', 6.8, -1.2, 0xfacc15);

  // 33. Catedral de San Cristóbal · Old Havana (exit at (398, -12))
  const havanaCathedral = makeRoomShell(
    'havana_cathedral',
    'Catedral de San Cristóbal · Old Havana',
    new THREE.Vector3(-2660, 0, 0),
    new THREE.Vector3(398, 0.05, -12),
    0xe7dfd1,
    0xc8b59b,
    0x38bdf8,
    textures.marbleMap
  );
  const altar = new THREE.Mesh(new THREE.BoxGeometry(6.5, 1.25, 2.2), woodMat);
  altar.position.set(0, 0.62, -6.5);
  havanaCathedral.floor1Group.add(altar);
  [-4.5, 4.5].forEach((px) => {
    const pew = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.9, 1.4), woodMat);
    pew.position.set(px, 0.45, -1.0);
    havanaCathedral.floor1Group.add(pew);
  });
  addArchitecturalDetail(havanaCathedral, 'marble_column', -4.2, 0, 3.8);
  addArchitecturalDetail(havanaCathedral, 'marble_column', 4.2, 0, 3.8);
  addArchitecturalDetail(havanaCathedral, 'stained_glass', -5.2, 0, -9.1);
  addArchitecturalDetail(havanaCathedral, 'stained_glass', 0, 0, -9.1);
  addArchitecturalDetail(havanaCathedral, 'stained_glass', 5.2, 0, -9.1);
  addArchitecturalDetail(havanaCathedral, 'chandelier', 0, 6.7, -1.5);
  addRingMarker(havanaCathedral, 'cath_heal', 'Sanctuary Healing & Quiet Confessional', 'heal', 0, -3.2, 0x22c55e);
  addRingMarker(havanaCathedral, 'cath_enforce', 'Discreet Clergy Bribe & Police Pardon', 'enforcement', -5.5, 1.8, 0x38bdf8);

  return {
    havana_bodega: havana,
    babylon_club: babylon,
    flamingo_hotel: flamingo,
    star_mansion: mansion,
    sun_bank: sunBank,
    colony_strip: colonyStrip,
    port_warehouse: warehouse,
    gun_shop: gunShop,
    car_dealer: carDealer,
    diner_west: dinerWest,
    diner_east: dinerEast,
    city_hall: cityHall,
    havana_cantina: havanaCantina,
    havana_casino: havanaCasino,
    havana_cabaret: havanaCabaret,
    havana_bank: havanaBank,
    havana_armory: havanaArmory,
    record_studio: recordStudio,
    import_brokerage: importBrokerage,
    dive_marina: diveMarina,
    couture_boutique: coutureBoutique,
    military_bunker: militaryBunker,
    bowling_alley: bowlingAlley,
    roller_rink: rollerRink,
    police_station: policeStation,
    race_track: raceTrack,
    football_stadium: footballStadium,
    dive_bar: diveBar,
    mia_hangar: miaHangar,
    havana_palace: havanaPalace,
    havana_cigar_factory: havanaCigarFactory,
    havana_salsa_club: havanaSalsaClub,
    havana_cathedral: havanaCathedral,
  };
}
