import * as THREE from "three";

const TREE_UP = new THREE.Vector3(0, 1, 0);
const LEAF_COUNT = 32;
const TREE_TOP = 5.2;
const TREE_BOTTOM = -3.1;
const FALL_DISTANCE = TREE_TOP - TREE_BOTTOM;
const FOLIAGE_COLORS = ["#B8DDB0", "#CDE9BD", "#A9D49E", "#DCEBCB", "#94C78B"];
const LEAF_COLORS = ["#B8DDB0", "#CDE9BD", "#A9D49E", "#DCEBCB"];

function createMaterial(name, color, options = {}) {
  return new THREE.MeshStandardMaterial({
    name,
    color,
    flatShading: true,
    roughness: 0.85,
    metalness: 0.05,
    ...options,
  });
}

function addSegment(parent, geometry, material, start, end, rTop, rBot, name) {
  const dir = end.clone().sub(start);
  const len = dir.length();
  if (len < 0.001) return null;

  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = name;
  mesh.position.copy(start).add(end).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(TREE_UP, dir.clone().normalize());
  mesh.scale.set(rBot * 2, len, rBot * 2);
  parent.add(mesh);
  return mesh;
}

function addCanopyInstances(parent, geometry, materials, instances) {
  instances.forEach((blocks, mi) => {
    if (blocks.length === 0) return;
    const mesh = new THREE.InstancedMesh(geometry, materials[mi], blocks.length);
    mesh.name = `Canopy_${mi}`;
    const t = new THREE.Object3D();
    blocks.forEach(({ position, scale, rotation }, i) => {
      t.position.set(...position);
      t.scale.set(...scale);
      t.rotation.set(...rotation);
      t.updateMatrix();
      mesh.setMatrixAt(i, t.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
    parent.add(mesh);
  });
}

export default function createBonsaiModel(scene, animateParticles) {
  const root = new THREE.Group();
  root.name = "BonsaiRoot";
  scene.add(root);

  const geometries = new Set();
  const materials = new Set();

  const trunkGeo = new THREE.CylinderGeometry(0.7, 1, 1, 6, 1);
  const canopyGeo = new THREE.IcosahedronGeometry(1, 0);
  geometries.add(trunkGeo);
  geometries.add(canopyGeo);

  const mat = (name, color, opts) => {
    const m = createMaterial(name, color, opts);
    materials.add(m);
    return m;
  };

  const trunkMat = mat("Bark", "#D8C9A8");
  const trunkLightMat = mat("BarkLight", "#F0E4C8");
  const branchMat = mat("Branch", "#CBB994");
  const rootMat = mat("Root", "#B7A77F");
  const grassMat = mat("Grass", "#E6DDBF", { roughness: 0.92 });
  const grassDarkMat = mat("GrassDark", "#C9BD98", { roughness: 0.95 });
  const foliageMats = FOLIAGE_COLORS.map((c, i) => mat(`Foliage${i}`, c));
  const leafMat = mat("FallingLeaves", "#fff", {
    roughness: 0.75,
    side: THREE.DoubleSide,
  });

  // ── BASE DE GRAMA ──
  const grassGeo = new THREE.CylinderGeometry(2.0, 2.2, 0.35, 8, 1);
  const grassRimGeo = new THREE.CylinderGeometry(2.2, 1.9, 0.2, 8, 1);
  geometries.add(grassGeo);
  geometries.add(grassRimGeo);

  const mound = new THREE.Mesh(grassGeo, grassMat);
  mound.name = "GrassMound";
  mound.position.set(0, -2.52, 0);
  root.add(mound);

  const rim = new THREE.Mesh(grassRimGeo, grassDarkMat);
  rim.name = "GrassRim";
  rim.position.set(0, -2.77, 0);
  root.add(rim);

  // Tufos de musgo
  const mossDefs = [
    [1.1, -2.32, 0.7, 0.3, 0.17, 0.3],
    [-1.2, -2.32, 0.6, 0.32, 0.18, 0.32],
    [0.8, -2.32, -1.0, 0.28, 0.15, 0.28],
    [-0.9, -2.32, -0.9, 0.3, 0.16, 0.3],
    [1.5, -2.33, -0.1, 0.25, 0.14, 0.25],
    [-0.3, -2.33, 1.2, 0.26, 0.14, 0.26],
  ];
  mossDefs.forEach(([x, y, z, sx, sy, sz], i) => {
    const m = new THREE.Mesh(canopyGeo, foliageMats[i % foliageMats.length]);
    m.name = `Moss_${i}`;
    m.position.set(x, y, z);
    m.scale.set(sx, sy, sz);
    root.add(m);
  });

  // ── TRONCO PRINCIPAL ──
  // Curva orgânica em S leve com inclinação lateral
  const trunk = [
    { p: [0, -2.3, 0], r: 0.46 },
    { p: [0.08, -1.85, 0.04], r: 0.43 },
    { p: [0.22, -1.3, 0.1], r: 0.39 },
    { p: [0.42, -0.7, 0.07], r: 0.35 },
    { p: [0.5, -0.05, -0.04], r: 0.31 },
    { p: [0.38, 0.6, -0.14], r: 0.28 },
    { p: [0.16, 1.2, -0.12], r: 0.24 },
    { p: [-0.02, 1.75, -0.04], r: 0.21 },
    { p: [-0.1, 2.25, 0.06], r: 0.17 },
    { p: [-0.05, 2.7, 0.02], r: 0.14 },
  ];

  for (let i = 0; i < trunk.length - 1; i++) {
    const a = trunk[i], b = trunk[i + 1];
    addSegment(
      root, trunkGeo, i % 2 === 0 ? trunkMat : trunkLightMat,
      new THREE.Vector3(...a.p), new THREE.Vector3(...b.p),
      b.r, a.r, `Trunk_${i}`,
    );
  }

  // ── RAÍZES ──
  const roots = [
    [[0, -2.1, 0.08], [0.6, -2.4, 0.7], 0.2, 0.1],
    [[0.12, -2.15, -0.06], [0.8, -2.4, -0.5], 0.19, 0.09],
    [[-0.08, -2.1, 0.1], [-0.7, -2.4, 0.6], 0.2, 0.1],
    [[-0.1, -2.15, -0.06], [-0.75, -2.4, -0.6], 0.19, 0.09],
    [[-0.04, -2.05, -0.18], [-0.18, -2.4, -0.9], 0.17, 0.09],
    [[0.06, -2.05, 0.2], [0.22, -2.4, 0.95], 0.18, 0.09],
  ];

  roots.forEach(([s, e, r1, r2], i) => {
    addSegment(root, trunkGeo, rootMat,
      new THREE.Vector3(...s), new THREE.Vector3(...e), r2, r1, `Root_${i}`);
  });

  // ── GALHOS EM TODAS AS DIREÇÕES ──
  const branches = [
    // 1. Inferior direito-frontal (grande)
    {
      segs: [
        [[0.48, 0.0, 0.0], [1.2, 0.35, 0.4], 0.19],
        [[1.2, 0.35, 0.4], [1.85, 0.7, 0.7], 0.15],
      ],
      subs: [
        [[1.2, 0.35, 0.4], [1.6, 0.6, 0.12], 0.11],
        [[1.85, 0.7, 0.7], [2.2, 0.9, 0.85], 0.09],
      ],
    },
    // 2. Inferior esquerdo-traseiro (grande)
    {
      segs: [
        [[0.3, 0.65, -0.18], [-0.65, 1.05, -0.6], 0.18],
        [[-0.65, 1.05, -0.6], [-1.55, 1.45, -0.78], 0.14],
      ],
      subs: [
        [[-0.65, 1.05, -0.6], [-1.1, 1.3, -0.18], 0.11],
        [[-1.55, 1.45, -0.78], [-1.9, 1.65, -0.9], 0.08],
      ],
    },
    // 3. Médio frontal-esquerdo
    {
      segs: [
        [[0.08, 1.25, 0.04], [-0.55, 1.6, 0.65], 0.16],
        [[-0.55, 1.6, 0.65], [-1.25, 1.95, 1.0], 0.12],
      ],
      subs: [
        [[-0.55, 1.6, 0.65], [-0.35, 1.85, 1.0], 0.10],
        [[-1.25, 1.95, 1.0], [-1.6, 2.1, 1.15], 0.08],
      ],
    },
    // 4. Médio traseiro-direito
    {
      segs: [
        [[-0.01, 1.8, -0.08], [0.65, 2.15, -0.6], 0.15],
        [[0.65, 2.15, -0.6], [1.35, 2.5, -0.85], 0.11],
      ],
      subs: [
        [[0.65, 2.15, -0.6], [1.0, 2.35, -0.3], 0.09],
        [[1.35, 2.5, -0.85], [1.65, 2.65, -0.95], 0.07],
      ],
    },
    // 5. Superior direito-frontal
    {
      segs: [
        [[-0.08, 2.3, 0.04], [0.55, 2.65, 0.4], 0.13],
        [[0.55, 2.65, 0.4], [1.1, 3.0, 0.55], 0.10],
      ],
      subs: [
        [[1.1, 3.0, 0.55], [1.35, 3.15, 0.68], 0.07],
      ],
    },
    // 6. Superior esquerdo-traseiro
    {
      segs: [
        [[-0.07, 2.4, -0.02], [-0.65, 2.75, -0.3], 0.13],
        [[-0.65, 2.75, -0.3], [-1.15, 3.05, -0.42], 0.10],
      ],
      subs: [
        [[-1.15, 3.05, -0.42], [-1.4, 3.2, -0.5], 0.07],
      ],
    },
    // 7. Coroa central
    {
      segs: [
        [[-0.05, 2.7, 0.02], [0.04, 3.2, 0.04], 0.14],
        [[0.04, 3.2, 0.04], [0.0, 3.65, -0.04], 0.11],
      ],
      subs: [
        [[0.04, 3.2, 0.04], [-0.4, 3.5, 0.2], 0.09],
        [[0.04, 3.2, 0.04], [0.4, 3.55, -0.18], 0.09],
      ],
    },
  ];

  branches.forEach((b, bi) => {
    b.segs.forEach(([s, e, r], si) => {
      addSegment(root, trunkGeo, branchMat,
        new THREE.Vector3(...s), new THREE.Vector3(...e), r * 0.8, r,
        `Branch_${bi}_${si}`);
    });
    b.subs.forEach(([s, e, r], si) => {
      addSegment(root, trunkGeo, trunkLightMat,
        new THREE.Vector3(...s), new THREE.Vector3(...e), r * 0.7, r,
        `BrSub_${bi}_${si}`);
    });
  });

  // ── COPAS DE FOLHAGEM ──
  const pads = [
    { c: [2.0, 0.95, 0.8], s: [1.2, 0.72, 1.05], n: 7 },     // inf. dir. frontal
    { c: [-1.7, 1.7, -0.82], s: [1.25, 0.78, 1.1], n: 7 },    // inf. esq. traseiro
    { c: [-1.3, 2.2, 1.15], s: [1.1, 0.68, 1.0], n: 6 },      // médio frontal
    { c: [1.55, 2.75, -0.9], s: [1.1, 0.7, 1.05], n: 6 },     // médio traseiro
    { c: [1.2, 3.25, 0.65], s: [1.0, 0.65, 0.92], n: 5 },     // sup. dir. frontal
    { c: [-1.2, 3.35, -0.4], s: [1.0, 0.65, 0.95], n: 5 },    // sup. esq. traseiro
    { c: [0.0, 4.1, 0.0], s: [1.6, 1.0, 1.5], n: 10 },        // coroa principal
    { c: [-0.08, 4.65, -0.04], s: [1.0, 0.68, 0.95], n: 5 },  // domo superior
  ];

  const offsets = [
    [0, 0.12, 0, 0.6, 0.65, 0.6],
    [-0.3, -0.04, 0.22, 0.48, 0.5, 0.48],
    [0.3, -0.04, -0.2, 0.5, 0.5, 0.46],
    [-0.18, 0.22, -0.22, 0.44, 0.46, 0.44],
    [0.22, 0.2, 0.22, 0.44, 0.48, 0.42],
    [0.4, -0.07, 0.26, 0.38, 0.4, 0.38],
    [-0.4, -0.07, -0.26, 0.4, 0.42, 0.4],
    [0, -0.13, 0.38, 0.4, 0.42, 0.4],
    [0, -0.1, -0.38, 0.4, 0.4, 0.4],
    [-0.08, 0.38, 0.04, 0.36, 0.42, 0.36],
  ];

  const canopyInst = foliageMats.map(() => []);

  pads.forEach((pad, pi) => {
    for (let ci = 0; ci < pad.n; ci++) {
      const o = offsets[ci % offsets.length];
      const mi = (pi + ci * 2) % foliageMats.length;
      canopyInst[mi].push({
        position: [
          pad.c[0] + o[0] * pad.s[0],
          pad.c[1] + o[1] * pad.s[1],
          pad.c[2] + o[2] * pad.s[2],
        ],
        scale: [o[3] * pad.s[0], o[4] * pad.s[1], o[5] * pad.s[2]],
        rotation: [
          ((pi * 3 + ci) % 5) * 0.14,
          ((pi * 7 + ci * 3) % 8) * 0.42,
          ((pi + ci * 2) % 6) * 0.11,
        ],
      });
    }
  });

  addCanopyInstances(root, canopyGeo, foliageMats, canopyInst);

  // ── FOLHAS CAINDO ──
  const leafShape = new THREE.Shape();
  leafShape.moveTo(0, 0.2);
  leafShape.bezierCurveTo(0.08, 0.1, 0.11, -0.02, 0, -0.2);
  leafShape.bezierCurveTo(-0.11, -0.02, -0.08, 0.1, 0, 0.2);
  const leafGeo = new THREE.ShapeGeometry(leafShape, 8);
  geometries.add(leafGeo);

  const leaves = new THREE.InstancedMesh(leafGeo, leafMat, LEAF_COUNT);
  leaves.name = "FallingLeaves";
  leaves.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  leaves.visible = animateParticles;
  root.add(leaves);

  const leafPalette = LEAF_COLORS.map((color) => new THREE.Color(color));
  const leafData = Array.from({ length: LEAF_COUNT }, (_, i) => ({
    x: (Math.random() - 0.5) * 5.2,
    z: (Math.random() - 0.5) * 3.2,
    speed: 0.45 + Math.random() * 0.55,
    phase: i * 1.37,
    offset: Math.random() * FALL_DISTANCE,
    scale: 0.75 + Math.random() * 0.7,
    rotation: Math.random() * Math.PI * 2,
  }));
  const leafTransform = new THREE.Object3D();

  leafData.forEach((leaf, i) => {
    leaves.setColorAt(i, leafPalette[i % leafPalette.length]);
  });
  leaves.instanceColor.needsUpdate = true;

  function update(elapsed) {
    if (!animateParticles) return;
    for (let i = 0; i < LEAF_COUNT; i++) {
      const leaf = leafData[i];
      const fall = (elapsed * leaf.speed + leaf.offset) % FALL_DISTANCE;
      leafTransform.position.set(
        leaf.x + Math.sin(elapsed * 0.7 + leaf.phase) * 0.55,
        TREE_TOP - fall,
        leaf.z + Math.cos(elapsed * 0.45 + leaf.phase) * 0.25,
      );
      leafTransform.rotation.set(
        Math.sin(elapsed * 1.2 + leaf.phase) * 0.5,
        elapsed * 0.7 + leaf.phase,
        leaf.rotation + elapsed * 0.9,
      );
      leafTransform.scale.set(
        leaf.scale,
        leaf.scale * 1.35,
        leaf.scale,
      );
      leafTransform.updateMatrix();
      leaves.setMatrixAt(i, leafTransform.matrix);
    }
    leaves.instanceMatrix.needsUpdate = true;
  }

  update(0);

  return {
    update,
    rotateBy(rad) { root.rotation.y += rad; },
    dispose() {
      root.removeFromParent();
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
    },
  };
}
