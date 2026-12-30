import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ChevronDown, ChevronUp, RotateCcw } from 'lucide-react';
import type { Language } from '../types/museum';
import { getText } from '../data/translations';

export type ModelPreset = 'airliner' | 'supersonic' | 'stealth' | 'biplane';

interface PartMeta {
  id: string;
  labelEn: string;
  labelAr: string;
  descEn: string;
  descAr: string;
  explodeDir: [number, number, number];
}

const PART_DETAILS: Record<string, PartMeta> = {
  fuselage: {
    id: 'fuselage',
    labelEn: 'Primary Fuselage',
    labelAr: 'جسم الطائرة الرئيسي',
    descEn: 'Pressurized semi-monocoque structural spine bearing bending, torsion, and internal cabin loads.',
    descAr: 'الهيكل شبه الأحادي المضغوط الذي يتحمل قوى الانحناء والالتواء وأحمال المقصورة.',
    explodeDir: [0, 0.35, 0],
  },
  wing_left: {
    id: 'wing_left',
    labelEn: 'Port Main Wing',
    labelAr: 'الجناح الأيسر',
    descEn: 'Supercritical or delta airfoil generating aerodynamic lift and housing primary structural spars.',
    descAr: 'السطح الهوائي المولّد لقوة الرفع والحاضن للعوارض الهيكلية الرئيسية.',
    explodeDir: [-1.45, 0.15, 0],
  },
  wing_right: {
    id: 'wing_right',
    labelEn: 'Starboard Main Wing',
    labelAr: 'الجناح الأيمن',
    descEn: 'Counterbalanced airfoil wing paired with ailerons and high-lift flaps for roll control.',
    descAr: 'يتكامل مع الجنيحات والقلابات للتحكم في الميلان الجانبي ورفع الكفاءة عند الهبوط.',
    explodeDir: [1.45, 0.15, 0],
  },
  cockpit: {
    id: 'cockpit',
    labelEn: 'Flight Deck / Canopy',
    labelAr: 'مقصورة القيادة والزجاج الأمامي',
    descEn: 'Streamlined forward glazing enclosing flight instrumentation, avionics, and pilot displays.',
    descAr: 'قبة قيادة انسيابية تضم أنظمة الملاحة وشاشات الطيران الرقمية وأجهزة التحكم.',
    explodeDir: [0, 0.9, 1.3],
  },
  engines: {
    id: 'engines',
    labelEn: 'Propulsion Nacelles',
    labelAr: 'مجموعة المحركات والدفع',
    descEn: 'High-bypass turbofans, afterburning jets, or twin chain-driven propellers converting energy into thrust.',
    descAr: 'محركات التوربوفان أو النفاثة أو المروحية المسؤولة عن تحويل الطاقة إلى قوة دفع أمامية.',
    explodeDir: [0, -0.95, 0.3],
  },
  tail: {
    id: 'tail',
    labelEn: 'Empennage & Stabilizers',
    labelAr: 'الذيل ومثبتات الاتزان',
    descEn: 'Vertical fin/rudder and horizontal stabilizers providing directional yaw and longitudinal pitch stability.',
    descAr: 'الزعنفة العمودية والدفة والمثبتات الأفقية لضمان الاتزان الاتجاهي والطولي.',
    explodeDir: [0, 0.9, -1.6],
  },
  gear: {
    id: 'gear',
    labelEn: 'Landing Gear / Skids',
    labelAr: 'معدات الهبوط',
    descEn: 'Reinforced oleo shock-absorbing undercarriage or heritage landing skids grounded flush on the hangar floor.',
    descAr: 'نظام امتصاص الصدمات ومعدات الهبوط المرتكزة على أرضية صالة العرض.',
    explodeDir: [0, -0.75, 0],
  },
};

const PRESETS: { id: ModelPreset; nameEn: string; nameAr: string; sub: string }[] = [
  { id: 'airliner', nameEn: 'Wide-Body Airliner', nameAr: 'طائرة ركاب عريضة البدن', sub: 'A350 / 787 Class' },
  { id: 'supersonic', nameEn: 'Supersonic Delta', nameAr: 'طائرة أسرع من الصوت', sub: 'Concorde / X-59 Class' },
  { id: 'stealth', nameEn: 'Stealth Fighter', nameAr: 'مقاتلة جيل خامس', sub: 'F-22 / Low-Observable' },
  { id: 'biplane', nameEn: '1903 Heritage Biplane', nameAr: 'طائرة رايت 1903', sub: 'Wright Flyer Class' },
];

// Reusable math temporaries (zero GC in animation loop)
const _pointer = new THREE.Vector2();

function buildAircraftModel(preset: ModelPreset): {
  root: THREE.Group;
  parts: Map<string, { group: THREE.Group; basePos: THREE.Vector3; explodeDir: THREE.Vector3 }>;
  clickables: THREE.Object3D[];
} {
  const root = new THREE.Group();
  const parts = new Map<string, { group: THREE.Group; basePos: THREE.Vector3; explodeDir: THREE.Vector3 }>();
  const clickables: THREE.Object3D[] = [];

  const registerPart = (id: string, group: THREE.Group) => {
    group.userData.partId = id;
    group.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        child.userData.partId = id;
        child.castShadow = true;
        child.receiveShadow = true;
        clickables.push(child);
      }
    });
    parts.set(id, {
      group,
      basePos: group.position.clone(),
      explodeDir: new THREE.Vector3(...(PART_DETAILS[id]?.explodeDir ?? [0, 0, 0])),
    });
    root.add(group);
  };

  // PBR Materials (varied roughness & metalness >= 0.25 delta)
  const silverHull = new THREE.MeshPhysicalMaterial({
    color: 0xd9e1ec,
    metalness: 0.72,
    roughness: 0.22,
    clearcoat: 0.45,
    clearcoatRoughness: 0.2,
  });
  const whiteCeramic = new THREE.MeshPhysicalMaterial({
    color: 0xeaf0f6,
    metalness: 0.12,
    roughness: 0.34,
    clearcoat: 0.65,
    clearcoatRoughness: 0.16,
  });
  const stealthTitanium = new THREE.MeshStandardMaterial({
    color: 0x3f4c5e,
    metalness: 0.65,
    roughness: 0.48,
  });
  const darkMetal = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    metalness: 0.85,
    roughness: 0.35,
  });
  const accentBlue = new THREE.MeshStandardMaterial({
    color: 0x1d4ed8,
    metalness: 0.35,
    roughness: 0.4,
  });
  const glassCanopy = new THREE.MeshPhysicalMaterial({
    color: 0x1e3a5f,
    metalness: 0.25,
    roughness: 0.08,
    transparent: true,
    opacity: 0.78,
    clearcoat: 1.0,
  });
  const woodSpruce = new THREE.MeshStandardMaterial({
    color: 0x8b5a2b,
    metalness: 0.05,
    roughness: 0.78,
  });
  const linenCanvas = new THREE.MeshStandardMaterial({
    color: 0xe8ddc2,
    metalness: 0.0,
    roughness: 0.9,
  });
  const rubberTire = new THREE.MeshStandardMaterial({
    color: 0x111827,
    metalness: 0.05,
    roughness: 0.88,
  });

  const makeWing = (shapePts: [number, number][], depth: number, mat: THREE.Material) => {
    const shape = new THREE.Shape();
    shapePts.forEach(([x, y], i) => (i === 0 ? shape.moveTo(x, y) : shape.lineTo(x, y)));
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth,
      bevelEnabled: true,
      bevelSegments: 2,
      bevelSize: 0.025,
      bevelThickness: 0.02,
    });
    geo.rotateX(Math.PI / 2);
    return new THREE.Mesh(geo, mat);
  };

  if (preset === 'airliner') {
    // Fuselage via LatheGeometry
    const lathePts = [
      new THREE.Vector2(0.0, -3.4),
      new THREE.Vector2(0.22, -2.9),
      new THREE.Vector2(0.46, -2.2),
      new THREE.Vector2(0.48, 1.9),
      new THREE.Vector2(0.36, 2.7),
      new THREE.Vector2(0.14, 3.2),
      new THREE.Vector2(0.0, 3.35),
    ];
    const fuseGeo = new THREE.LatheGeometry(lathePts, 32);
    fuseGeo.rotateX(Math.PI / 2);
    const fuseGroup = new THREE.Group();
    fuseGroup.position.y = 1.45;
    fuseGroup.add(new THREE.Mesh(fuseGeo, whiteCeramic));
    registerPart('fuselage', fuseGroup);

    // Cockpit visor
    const cockpitGroup = new THREE.Group();
    cockpitGroup.position.set(0, 1.66, 2.68);
    const windMesh = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.16, 0.34), glassCanopy);
    windMesh.rotation.x = 0.25;
    cockpitGroup.add(windMesh);
    registerPart('cockpit', cockpitGroup);

    // Wings
    const leftPts: [number, number][] = [[0.2, -0.75], [3.55, 1.4], [3.65, 1.05], [0.2, -1.65]];
    const wLeft = new THREE.Group();
    wLeft.position.set(-0.2, 1.25, 0.15);
    const wlMesh = makeWing(leftPts, 0.09, silverHull);
    wlMesh.scale.x = -1;
    wlMesh.rotation.z = -0.05;
    wLeft.add(wlMesh);
    const wlTip = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.48, 0.34), accentBlue);
    wlTip.position.set(-3.55, 0.32, 1.2);
    wLeft.add(wlTip);
    registerPart('wing_left', wLeft);

    const wRight = new THREE.Group();
    wRight.position.set(0.2, 1.25, 0.15);
    const wrMesh = makeWing(leftPts, 0.09, silverHull);
    wrMesh.rotation.z = 0.05;
    wRight.add(wrMesh);
    const wrTip = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.48, 0.34), accentBlue);
    wrTip.position.set(3.55, 0.32, 1.2);
    wRight.add(wrTip);
    registerPart('wing_right', wRight);

    // Twin Turbofans
    const engGroup = new THREE.Group();
    [-1.4, 1.4].forEach((x) => {
      const pod = new THREE.Group();
      pod.position.set(x, 0.96, 0.45);
      const nacelle = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.28, 1.15, 24), silverHull);
      nacelle.rotation.x = Math.PI / 2;
      const core = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.23, 1.19, 20), darkMetal);
      core.rotation.x = Math.PI / 2;
      const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.32, 0.7), darkMetal);
      pylon.position.set(0, 0.28, -0.05);
      pod.add(nacelle, core, pylon);
      engGroup.add(pod);
    });
    registerPart('engines', engGroup);

    // Tail
    const tailGroup = new THREE.Group();
    tailGroup.position.set(0, 1.5, -2.55);
    const fin = makeWing([[0, 0], [0.9, 1.45], [0.55, 1.45], [-0.45, 0]], 0.08, accentBlue);
    fin.rotation.z = Math.PI / 2;
    fin.rotation.y = Math.PI / 2;
    tailGroup.add(fin);
    const hStabL = makeWing([[0.05, 0], [1.45, 0.7], [1.45, 0.45], [0.05, -0.55]], 0.05, silverHull);
    hStabL.scale.x = -1;
    const hStabR = makeWing([[0.05, 0], [1.45, 0.7], [1.45, 0.45], [0.05, -0.55]], 0.05, silverHull);
    tailGroup.add(hStabL, hStabR);
    registerPart('tail', tailGroup);

    // Landing gear grounded at y = 0
    const gearGroup = new THREE.Group();
    const strutCoords: [number, number][] = [[0, 2.2], [-0.85, -0.2], [0.85, -0.2]];
    strutCoords.forEach(([gx, gz]) => {
      const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.05, 10), darkMetal);
      strut.position.set(gx, 0.62, gz);
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.14, 16), rubberTire);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(gx, 0.16, gz);
      gearGroup.add(strut, wheel);
    });
    registerPart('gear', gearGroup);
  } else if (preset === 'supersonic') {
    const fusePts = [
      new THREE.Vector2(0.0, -3.7),
      new THREE.Vector2(0.26, -3.0),
      new THREE.Vector2(0.29, 1.6),
      new THREE.Vector2(0.19, 2.9),
      new THREE.Vector2(0.0, 4.1),
    ];
    const fuseGeo = new THREE.LatheGeometry(fusePts, 28);
    fuseGeo.rotateX(Math.PI / 2);
    const fuseGroup = new THREE.Group();
    fuseGroup.position.y = 1.35;
    fuseGroup.add(new THREE.Mesh(fuseGeo, whiteCeramic));
    registerPart('fuselage', fuseGroup);

    const cockpitGroup = new THREE.Group();
    cockpitGroup.position.set(0, 1.54, 2.8);
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.12, 0.65), glassCanopy);
    visor.rotation.x = 0.2;
    cockpitGroup.add(visor);
    registerPart('cockpit', cockpitGroup);

    const deltaPts: [number, number][] = [[0.18, -1.6], [2.45, 2.0], [2.35, 2.3], [0.18, 1.95]];
    const wLeft = new THREE.Group();
    wLeft.position.set(-0.08, 1.24, -0.35);
    const wl = makeWing(deltaPts, 0.06, whiteCeramic);
    wl.scale.x = -1;
    wLeft.add(wl);
    registerPart('wing_left', wLeft);

    const wRight = new THREE.Group();
    wRight.position.set(0.08, 1.24, -0.35);
    wRight.add(makeWing(deltaPts, 0.06, whiteCeramic));
    registerPart('wing_right', wRight);

    const engGroup = new THREE.Group();
    [-0.7, 0.7].forEach((x) => {
      const box = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.24, 1.45), darkMetal);
      box.position.set(x, 1.07, -1.35);
      engGroup.add(box);
    });
    registerPart('engines', engGroup);

    const tailGroup = new THREE.Group();
    tailGroup.position.set(0, 1.42, -2.85);
    const fin = makeWing([[0, 0], [0.85, 1.35], [0.6, 1.35], [-0.45, 0]], 0.06, silverHull);
    fin.rotation.z = Math.PI / 2;
    fin.rotation.y = Math.PI / 2;
    tailGroup.add(fin);
    registerPart('tail', tailGroup);

    const gearGroup = new THREE.Group();
    [[0, 2.15], [-0.7, -0.8], [0.7, -0.8]].forEach(([gx, gz]) => {
      const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.02, 10), darkMetal);
      strut.position.set(gx, 0.62, gz);
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.12, 16), rubberTire);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(gx, 0.14, gz);
      gearGroup.add(strut, wheel);
    });
    registerPart('gear', gearGroup);
  } else if (preset === 'stealth') {
    const fuseGroup = new THREE.Group();
    fuseGroup.position.y = 1.15;
    const body = makeWing([[0, -2.9], [0.92, -0.4], [0.8, 1.8], [0.42, 2.4], [-0.42, 2.4], [-0.8, 1.8], [-0.92, -0.4]], 0.36, stealthTitanium);
    fuseGroup.add(body);
    registerPart('fuselage', fuseGroup);

    const cockpitGroup = new THREE.Group();
    cockpitGroup.position.set(0, 1.32, 1.25);
    const canopy = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 1.05, 8, 16), glassCanopy);
    canopy.rotation.x = Math.PI / 2 - 0.08;
    cockpitGroup.add(canopy);
    registerPart('cockpit', cockpitGroup);

    const diamondPts: [number, number][] = [[0.65, -0.8], [2.65, 0.65], [2.3, 1.25], [0.65, 1.3]];
    const wLeft = new THREE.Group();
    wLeft.position.set(-0.05, 1.12, 0.05);
    const wl = makeWing(diamondPts, 0.06, stealthTitanium);
    wl.scale.x = -1;
    wLeft.add(wl);
    registerPart('wing_left', wLeft);

    const wRight = new THREE.Group();
    wRight.position.set(0.05, 1.12, 0.05);
    wRight.add(makeWing(diamondPts, 0.06, stealthTitanium));
    registerPart('wing_right', wRight);

    const engGroup = new THREE.Group();
    [-0.36, 0.36].forEach((x) => {
      const noz = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.24, 0.85), darkMetal);
      noz.position.set(x, 1.04, -2.1);
      engGroup.add(noz);
    });
    registerPart('engines', engGroup);

    const tailGroup = new THREE.Group();
    tailGroup.position.set(0, 1.24, -1.75);
    [-0.58, 0.58].forEach((x, idx) => {
      const fin = makeWing([[0, 0], [0.55, 1.05], [0.25, 1.05], [-0.45, 0]], 0.05, stealthTitanium);
      fin.rotation.z = idx === 0 ? 1.12 : -1.12;
      fin.rotation.y = Math.PI / 2;
      fin.position.set(x, 0, 0);
      tailGroup.add(fin);
    });
    registerPart('tail', tailGroup);

    const gearGroup = new THREE.Group();
    [[0, 1.6], [-0.8, -0.5], [0.8, -0.5]].forEach(([gx, gz]) => {
      const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.85, 10), darkMetal);
      strut.position.set(gx, 0.55, gz);
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.11, 16), rubberTire);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(gx, 0.14, gz);
      gearGroup.add(strut, wheel);
    });
    registerPart('gear', gearGroup);
  } else {
    // 1903 Heritage Biplane
    const fuseGroup = new THREE.Group();
    fuseGroup.position.y = 0.85;
    [-0.45, 0.45].forEach((x) => {
      const boom = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 3.3, 8), woodSpruce);
      boom.rotation.x = Math.PI / 2;
      boom.position.set(x, 0.12, -0.4);
      fuseGroup.add(boom);
    });
    registerPart('fuselage', fuseGroup);

    const wLeft = new THREE.Group();
    wLeft.position.set(-1.55, 0.72, 0.25);
    wLeft.add(new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.05, 1.05), linenCanvas));
    const upperL = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.05, 1.05), linenCanvas);
    upperL.position.y = 0.92;
    wLeft.add(upperL);
    [-1.1, -0.2, 0.7].forEach((sx) => {
      const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.92, 6), woodSpruce);
      strut.position.set(sx, 0.46, 0.2);
      wLeft.add(strut);
    });
    registerPart('wing_left', wLeft);

    const wRight = new THREE.Group();
    wRight.position.set(1.55, 0.72, 0.25);
    wRight.add(new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.05, 1.05), linenCanvas));
    const upperR = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.05, 1.05), linenCanvas);
    upperR.position.y = 0.92;
    wRight.add(upperR);
    [-0.7, 0.2, 1.1].forEach((sx) => {
      const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.92, 6), woodSpruce);
      strut.position.set(sx, 0.46, 0.2);
      wRight.add(strut);
    });
    registerPart('wing_right', wRight);

    const cockpitGroup = new THREE.Group();
    cockpitGroup.position.set(0, 0.88, 0.35);
    cockpitGroup.add(new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.14, 0.85), woodSpruce));
    registerPart('cockpit', cockpitGroup);

    const engGroup = new THREE.Group();
    engGroup.position.set(0.32, 0.96, 0.35);
    engGroup.add(new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.26, 0.42), darkMetal));
    [-1.1, 1.1].forEach((px) => {
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.11, 1.15, 0.04), woodSpruce);
      blade.position.set(px - 0.32, 0.2, -0.7);
      engGroup.add(blade);
    });
    registerPart('engines', engGroup);

    const tailGroup = new THREE.Group();
    tailGroup.position.set(0, 1.05, -1.9);
    const rudder = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.95, 0.45), linenCanvas);
    tailGroup.add(rudder);
    const canard = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.05, 0.45), linenCanvas);
    canard.position.set(0, -0.05, 3.6);
    tailGroup.add(canard);
    registerPart('tail', tailGroup);

    const gearGroup = new THREE.Group();
    [-0.55, 0.55].forEach((sx) => {
      const skid = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 2.25), woodSpruce);
      skid.position.set(sx, 0.04, 0.45);
      const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.72, 6), woodSpruce);
      strut.position.set(sx, 0.38, 0.25);
      gearGroup.add(skid, strut);
    });
    registerPart('gear', gearGroup);
  }

  return { root, parts, clickables };
}

export function Museum3DHangar({
  lang,
  initialPreset = 'airliner',
}: {
  lang: Language;
  initialPreset?: ModelPreset;
}) {
  const t = getText(lang);
  const mountRef = useRef<HTMLDivElement>(null);
  const [preset, setPreset] = useState<ModelPreset>(initialPreset);
  const [exploded, setExploded] = useState(0);
  const [selectedPart, setSelectedPart] = useState<string>('fuselage');
  const [controlsOpen, setControlsOpen] = useState(true);

  const explodedRef = useRef(exploded);
  explodedRef.current = exploded;
  const presetRef = useRef(preset);
  presetRef.current = preset;
  const onSelectRef = useRef((partId: string) => setSelectedPart(partId));
  const rebuildFnRef = useRef<((p: ModelPreset) => void) | null>(null);
  const resetCamFnRef = useRef<(() => void) | null>(null);
  const triggerExplodeRenderRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    setPreset(initialPreset);
  }, [initialPreset]);

  useEffect(() => {
    rebuildFnRef.current?.(preset);
  }, [preset]);

  useEffect(() => {
    triggerExplodeRenderRef.current?.();
  }, [exploded]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      const gl = document.createElement('canvas').getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    const width = container.clientWidth || 960;
    const height = container.clientHeight || 540;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x050914);
    scene.fog = new THREE.Fog(0x050914, 14, 34);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 80);
    const defaultCamPos = new THREE.Vector3(6.6, 3.8, 7.6);
    camera.position.copy(defaultCamPos);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    // Studio environment reflections
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    // Warm/cool 3-point lighting rig
    const hemi = new THREE.HemisphereLight(0x93c5fd, 0x0f172a, 0.85);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff4e0, 2.1);
    keyLight.position.set(8, 12, 8);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.left = -8;
    keyLight.shadow.camera.right = 8;
    keyLight.shadow.camera.top = 8;
    keyLight.shadow.camera.bottom = -8;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x60a5fa, 1.0);
    rimLight.position.set(-9, 5, -7);
    scene.add(rimLight);

    // Hangar turntable floor & radial contact ring
    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(24, 64),
      new THREE.MeshStandardMaterial({ color: 0x080f1f, metalness: 0.25, roughness: 0.72 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    const ringMat = new THREE.MeshStandardMaterial({
      color: 0x64748b,
      metalness: 0.6,
      roughness: 0.35,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const turntableRing = new THREE.Mesh(new THREE.RingGeometry(4.45, 4.55, 72), ringMat);
    turntableRing.rotation.x = -Math.PI / 2;
    turntableRing.position.y = 0.02;
    scene.add(turntableRing);

    const innerGrid = new THREE.GridHelper(18, 18, 0x1e293b, 0x0f172a);
    innerGrid.position.y = 0.015;
    scene.add(innerGrid);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minDistance = 4.2;
    controls.maxDistance = 18;
    controls.maxPolarAngle = Math.PI / 2 - 0.04;
    controls.target.set(0, 1.25, 0);

    let currentModel: ReturnType<typeof buildAircraftModel> | null = null;
    let currentExplodeVal = explodedRef.current;
    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    const clock = new THREE.Clock();

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (gl && typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } else {
        frameId = window.setTimeout(cb, 80);
      }
    };

    const requestRender = () => {
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        renderDirty = false;
        const delta = Math.min(clock.getDelta(), 0.05);
        let needsMore = false;

        if (currentModel) {
          const target = explodedRef.current;
          if (Math.abs(currentExplodeVal - target) > 0.002) {
            currentExplodeVal = THREE.MathUtils.damp(currentExplodeVal, target, 8, delta || 0.016);
            needsMore = true;
          } else {
            currentExplodeVal = target;
          }
          currentModel.parts.forEach((p) => {
            p.group.position.copy(p.basePos).addScaledVector(p.explodeDir, currentExplodeVal);
          });
        }

        controls.update();
        renderer.render(scene, camera);

        const done = () => {
          renderBusy = false;
          if (renderDirty || needsMore) requestRender();
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    };

    const disposeGroup = (group: THREE.Group) => {
      group.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (mesh.isMesh) {
          mesh.geometry.dispose();
          if (Array.isArray(mesh.material)) mesh.material.forEach((m) => m.dispose());
          else mesh.material.dispose();
        }
      });
    };

    const mountPreset = (p: ModelPreset) => {
      if (currentModel) {
        scene.remove(currentModel.root);
        disposeGroup(currentModel.root);
      }
      currentModel = buildAircraftModel(p);
      scene.add(currentModel.root);
      currentExplodeVal = explodedRef.current;
      requestRender();
    };

    rebuildFnRef.current = mountPreset;
    triggerExplodeRenderRef.current = requestRender;
    resetCamFnRef.current = () => {
      camera.position.copy(defaultCamPos);
      controls.target.set(0, 1.25, 0);
      controls.update();
      requestRender();
    };

    mountPreset(presetRef.current);
    if (!isSoftwareGl) renderer.compile(scene, camera);

    controls.addEventListener('change', requestRender);

    const raycaster = new THREE.Raycaster();
    let downX = 0;
    let downY = 0;
    const onPointerDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
    };
    const onPointerUp = (e: PointerEvent) => {
      if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6 || !currentModel) return;
      const rect = renderer.domElement.getBoundingClientRect();
      _pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      _pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(_pointer, camera);
      const hits = raycaster.intersectObjects(currentModel.clickables, false);
      if (hits.length > 0) {
        const partId = hits[0].object.userData.partId as string | undefined;
        if (partId) onSelectRef.current(partId);
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    const onResize = () => {
      const w = container.clientWidth || 960;
      const h = container.clientHeight || 540;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    };
    window.addEventListener('resize', onResize);

    return () => {
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', onResize);
      controls.removeEventListener('change', requestRender);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      controls.dispose();
      if (currentModel) disposeGroup(currentModel.root);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) container.removeChild(renderer.domElement);
    };
  }, []);

  const activePart = PART_DETAILS[selectedPart] ?? PART_DETAILS.fuselage;

  return (
    <section className="max-w-[1400px] mx-auto px-4 md:px-8 py-10 space-y-6">
      <div className="space-y-2 border-b border-slate-400/15 pb-5">
        <p className="text-xs font-mono-tech text-slate-400">
          {lang === 'ar' ? 'جناح العرض التفاعلي · نماذج هندسية إجرائية' : 'Interactive 3D Wing · Procedural Composite Assemblies'}
        </p>
        <h1 className={`text-3xl md:text-4xl font-semibold text-white ${lang === 'en' ? 'font-display-en' : ''}`}>
          {t.museum3DTitle}
        </h1>
        <p className="text-sm text-slate-400 max-w-2xl">{t.museum3DDesc}</p>
      </div>

      {/* Main unobstructed 3D viewport */}
      <div className="keep-dark relative w-full h-[64vh] min-h-[460px] max-h-[680px] border border-slate-400/20 bg-[#050914] overflow-hidden">
        {/* Isolated WebGL mount container */}
        <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

        {/* Minimal top spec strip (solid dark RGBA — no backdrop-filter over WebGL) */}
        <div className="pointer-events-none absolute top-4 start-4 max-w-sm bg-[#050914]/90 border border-slate-400/20 px-4 py-3">
          <div className="text-[11px] font-mono-tech text-slate-400">{t.selectedPart}</div>
          <div className="text-sm font-semibold text-white mt-0.5">
            {lang === 'ar' ? activePart.labelAr : activePart.labelEn}
          </div>
          <div className="text-xs text-slate-300 mt-1 leading-relaxed">
            {lang === 'ar' ? activePart.descAr : activePart.descEn}
          </div>
        </div>

        {/* Single collapsible bottom dock */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 w-[min(900px,94%)] flex flex-col items-center">
          <button
            type="button"
            onClick={() => setControlsOpen((v) => !v)}
            className="mb-1.5 px-3 py-1 text-xs font-medium bg-[#080f1f]/95 border border-slate-400/25 text-slate-200 hover:text-white flex items-center gap-1.5 cursor-pointer"
          >
            {controlsOpen ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
            <span>{controlsOpen ? t.hideControls : t.showControls}</span>
          </button>

          {controlsOpen && (
            <div className="w-full bg-[#080f1f]/95 border border-slate-400/25 px-4 py-3 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
              {/* Model presets */}
              <div className="flex items-center gap-1.5 overflow-x-auto">
                {PRESETS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setPreset(p.id)}
                    className={`px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 museum-transition cursor-pointer ${
                      preset === p.id
                        ? 'bg-slate-100 text-[#050914]'
                        : 'text-slate-300 border border-slate-400/20 hover:border-slate-300/40'
                    }`}
                  >
                    {lang === 'ar' ? p.nameAr : p.nameEn}
                  </button>
                ))}
              </div>

              {/* Exploded slider + Reset */}
              <div className="flex items-center gap-4 shrink-0">
                <label className="flex items-center gap-2.5 text-xs text-slate-300 whitespace-nowrap">
                  <span>{t.explodedView}</span>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.02"
                    value={exploded}
                    onChange={(e) => setExploded(Number(e.target.value))}
                    className="w-28 accent-blue-400"
                  />
                  <span className="font-mono-tech text-slate-200 w-9 text-end">
                    {Math.round(exploded * 100)}%
                  </span>
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setExploded(0);
                    resetCamFnRef.current?.();
                  }}
                  className="px-3 py-1.5 text-xs font-medium text-slate-200 border border-slate-400/25 hover:bg-slate-800 flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{t.resetView}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Clickable component index below canvas */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-px bg-slate-400/15 border border-slate-400/15">
        {Object.values(PART_DETAILS).map((part) => (
          <button
            key={part.id}
            type="button"
            onClick={() => setSelectedPart(part.id)}
            className={`p-3 text-start museum-transition cursor-pointer ${
              selectedPart === part.id
                ? 'bg-[#112040] text-white'
                : 'bg-[#080f1f] text-slate-400 hover:text-slate-100'
            }`}
          >
            <div className="text-xs font-medium">{lang === 'ar' ? part.labelAr : part.labelEn}</div>
          </button>
        ))}
      </div>
      <p className="text-xs text-slate-500">{t.clickPartHint}</p>
    </section>
  );
}
