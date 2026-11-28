import * as THREE from "three";
import {
  WORLD_HALF,
  WATER_LEVEL,
  WorldBiomes,
  RiverSpec,
  ProjectWorldSpots,
  BossGuardians,
  CollectibleShards,
  getTerrainHeight,
  getWalkableHeight,
  getRoadFactor,
} from "../../data/worldChapters";

/**
 * Generates a 4-band quantized gradient texture for crisp Breath of the Wild cel-shading.
 */
export function createToonGradientMap() {
  const colors = new Uint8Array([
    68, 74, 86, 255,
    132, 140, 152, 255,
    208, 212, 218, 255,
    255, 255, 255, 255,
  ]);
  const tex = new THREE.DataTexture(colors, 4, 1, THREE.RGBAFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Builds vertex-colored cel-shaded rolling terrain mesh matching getTerrainHeight(x, z).
 */
export function buildTerrainMesh(gradientMap, isLight) {
  const size = WORLD_HALF * 2;
  const segs = 96;
  const geo = new THREE.PlaneGeometry(size, size, segs, segs);
  geo.rotateX(-Math.PI / 2);

  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);

  const colGrass = new THREE.Color(isLight ? "#6ab04c" : "#2f5d3e");
  const colHill = new THREE.Color(isLight ? "#8cb860" : "#3a6949");
  const colRoad = new THREE.Color(isLight ? "#e5d3a8" : "#706652");
  const colRock = new THREE.Color(isLight ? "#95999c" : "#43464b");
  const colSand = new THREE.Color(isLight ? "#d8c49a" : "#564f42");

  const tmpCol = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const y = getTerrainHeight(x, z);
    pos.setY(i, y);

    const roadF = getRoadFactor(x, z);
    if (y < WATER_LEVEL + 0.6) {
      tmpCol.copy(colSand);
    } else if (y > 9.5) {
      tmpCol.copy(colRock);
    } else {
      const hBlend = Math.max(0, Math.min(1, y / 7));
      tmpCol.copy(colGrass).lerp(colHill, hBlend);
    }

    if (roadF > 0.05 && y > WATER_LEVEL + 0.3) {
      tmpCol.lerp(colRoad, roadF);
    }

    colors[i * 3] = tmpCol.r;
    colors[i * 3 + 1] = tmpCol.g;
    colors[i * 3 + 2] = tmpCol.b;
  }

  geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();

  const mat = new THREE.MeshToonMaterial({
    vertexColors: true,
    gradientMap,
  });

  const mesh = new THREE.Mesh(geo, mat);
  mesh.receiveShadow = true;
  return mesh;
}

/**
 * Builds stylized river water + central arched stone-and-timber bridge.
 */
export function buildWaterAndBridge(gradientMap, isLight) {
  const group = new THREE.Group();

  const waterGeo = new THREE.PlaneGeometry(WORLD_HALF * 2, WORLD_HALF * 2, 16, 16);
  waterGeo.rotateX(-Math.PI / 2);
  const waterMat = new THREE.MeshToonMaterial({
    color: isLight ? "#38bdf8" : "#1d4ed8",
    gradientMap,
    transparent: true,
    opacity: 0.84,
  });
  const water = new THREE.Mesh(waterGeo, waterMat);
  water.position.y = WATER_LEVEL;
  group.add(water);

  // Arched 3D Bridge over central river at z = RiverSpec.zCrossBridge
  const bridgeGroup = new THREE.Group();
  const cx = RiverSpec.getRiverCenterX(RiverSpec.zCrossBridge);
  const cz = RiverSpec.zCrossBridge;
  const plankCount = 15;
  const deckMat = new THREE.MeshToonMaterial({ color: "#b47b47", gradientMap });
  const railMat = new THREE.MeshToonMaterial({ color: "#784c27", gradientMap });

  for (let i = 0; i < plankCount; i++) {
    const t = (i / (plankCount - 1)) * 2 - 1; // -1..1
    const px = cx + t * 16.2;
    const py = 5.45 + (1 - t * t) * 1.4;
    const plank = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.55, RiverSpec.bridgeHalfW * 2), deckMat);
    plank.position.set(px, py, cz);
    plank.rotation.z = -t * 0.14;
    plank.castShadow = true;
    plank.receiveShadow = true;
    bridgeGroup.add(plank);

    if (i % 2 === 0) {
      [-RiverSpec.bridgeHalfW + 0.4, RiverSpec.bridgeHalfW - 0.4].forEach((rz) => {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.45, 2.2, 0.45), railMat);
        post.position.set(px, py + 1.1, cz + rz);
        post.castShadow = true;
        bridgeGroup.add(post);
      });
    }
  }

  group.add(bridgeGroup);
  return { group, water };
}

/**
 * Builds articulated stylized 3D Avatar (Sanjay) with flowing scarf,
 * animated limbs, pop-out Paraglider Wing, and orbiting SPICO Drone companion.
 */
export function buildHeroAvatar(gradientMap) {
  const root = new THREE.Group();

  // Character body pivot
  const body = new THREE.Group();
  root.add(body);

  const tunicMat = new THREE.MeshToonMaterial({ color: "#1c2430", gradientMap });
  const trimMat = new THREE.MeshToonMaterial({ color: "#34d399", gradientMap });
  const skinMat = new THREE.MeshToonMaterial({ color: "#e6b88e", gradientMap });
  const hairMat = new THREE.MeshToonMaterial({ color: "#141418", gradientMap });
  const pantMat = new THREE.MeshToonMaterial({ color: "#111827", gradientMap });

  // Torso / Jacket
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.56, 1.45, 8), tunicMat);
  torso.position.y = 1.65;
  torso.castShadow = true;
  body.add(torso);

  // Tunic Belt / Tech Trim
  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.56, 0.18, 8), trimMat);
  belt.position.y = 1.25;
  body.add(belt);

  // Flowing Scarf Tail behind Sanjay
  const scarf = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.12, 1.1), trimMat);
  scarf.position.set(0, 2.25, -0.58);
  scarf.rotation.x = 0.25;
  body.add(scarf);

  // Head + Stylized Hair + Glowing Eyes
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.44, 10, 10), skinMat);
  head.position.y = 2.75;
  head.castShadow = true;
  body.add(head);

  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.47, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.58), hairMat);
  hair.position.set(0, 2.83, -0.04);
  hair.rotation.x = -0.2;
  body.add(hair);

  // Visor eyes facing forward (+Z)
  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.12, 0.14), trimMat);
  visor.position.set(0, 2.76, 0.4);
  body.add(visor);

  // Articulated Arms
  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(-0.62, 2.2, 0);
  const leftArm = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.95, 0.24), tunicMat);
  leftArm.position.y = -0.42;
  leftArm.castShadow = true;
  leftArmPivot.add(leftArm);
  body.add(leftArmPivot);

  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0.62, 2.2, 0);
  const rightArm = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.95, 0.24), tunicMat);
  rightArm.position.y = -0.42;
  rightArm.castShadow = true;
  rightArmPivot.add(rightArm);
  body.add(rightArmPivot);

  // Articulated Legs
  const leftLegPivot = new THREE.Group();
  leftLegPivot.position.set(-0.24, 0.95, 0);
  const leftLeg = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.95, 0.28), pantMat);
  leftLeg.position.y = -0.48;
  leftLeg.castShadow = true;
  leftLegPivot.add(leftLeg);
  body.add(leftLegPivot);

  const rightLegPivot = new THREE.Group();
  rightLegPivot.position.set(0.24, 0.95, 0);
  const rightLeg = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.95, 0.28), pantMat);
  rightLeg.position.y = -0.48;
  rightLeg.castShadow = true;
  rightLegPivot.add(rightLeg);
  body.add(rightLegPivot);

  // Stylized BotW Paraglider Wing (hidden unless gliding mid-air)
  const glider = new THREE.Group();
  glider.position.set(0, 3.65, 0);
  glider.visible = false;
  const wingMat = new THREE.MeshToonMaterial({ color: "#f59e0b", gradientMap, side: THREE.DoubleSide });
  const frameMat = new THREE.MeshToonMaterial({ color: "#e5e7eb", gradientMap });

  const wingL = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.08, 1.25), wingMat);
  wingL.position.set(-1.05, 0.18, 0);
  wingL.rotation.z = -0.16;
  const wingR = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.08, 1.25), wingMat);
  wingR.position.set(1.05, 0.18, 0);
  wingR.rotation.z = 0.16;
  const crossbar = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 3.8, 6), frameMat);
  crossbar.rotation.z = Math.PI / 2;
  glider.add(wingL, wingR, crossbar);
  body.add(glider);

  // Orbiting SPICO-01 Companion Bot
  const drone = new THREE.Group();
  const droneCore = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.36, 0),
    new THREE.MeshToonMaterial({ color: "#38bdf8", gradientMap })
  );
  const droneRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.55, 0.045, 6, 18),
    new THREE.MeshToonMaterial({ color: "#f5f4f0", gradientMap })
  );
  droneRing.rotation.x = Math.PI / 2;
  drone.add(droneCore, droneRing);

  return {
    root,
    body,
    scarf,
    leftArmPivot,
    rightArmPivot,
    leftLegPivot,
    rightLegPivot,
    glider,
    drone,
    trimMat,
  };
}

/**
 * Builds distinct 3D architectural landmarks for all 6 Story Biomes + NPC guide meshes.
 */
export function buildLandmarksAndNpcs(gradientMap) {
  const group = new THREE.Group();
  const npcObjects = [];

  WorldBiomes.forEach((b) => {
    const gy = getTerrainHeight(b.x, b.z);
    const zoneGroup = new THREE.Group();
    zoneGroup.position.set(b.x, gy, b.z);

    const accentMat = new THREE.MeshToonMaterial({ color: b.accent, gradientMap });
    const stoneMat = new THREE.MeshToonMaterial({ color: "#e7e5e0", gradientMap });
    const darkStoneMat = new THREE.MeshToonMaterial({ color: "#374151", gradientMap });

    // Courtyard Plinth
    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(11, 12.2, 0.8, 10), stoneMat);
    plinth.position.y = 0.4;
    plinth.receiveShadow = true;
    zoneGroup.add(plinth);

    const buildAnchor = new THREE.Group();
    buildAnchor.position.set(0, 0.8, -4.5);

    if (b.buildingStyle === "home") {
      // Kumbakonam Courtyard House
      const walls = new THREE.Mesh(new THREE.BoxGeometry(8.5, 4.5, 6.2), new THREE.MeshToonMaterial({ color: "#f3ead8", gradientMap }));
      walls.position.y = 2.25;
      walls.castShadow = true;
      const roof = new THREE.Mesh(new THREE.ConeGeometry(6.8, 3.2, 4), new THREE.MeshToonMaterial({ color: "#c2410c", gradientMap }));
      roof.position.y = 6.1;
      roof.rotation.y = Math.PI / 4;
      roof.castShadow = true;
      const door = new THREE.Mesh(new THREE.BoxGeometry(1.6, 2.6, 0.3), new THREE.MeshToonMaterial({ color: "#78350f", gradientMap }));
      door.position.set(0, 1.3, 3.15);
      buildAnchor.add(walls, roof, door);
    } else if (b.buildingStyle === "school") {
      // Christ The King Bell-Tower School
      const hall = new THREE.Mesh(new THREE.BoxGeometry(10, 4.8, 6.4), stoneMat);
      hall.position.y = 2.4;
      hall.castShadow = true;
      const roof = new THREE.Mesh(new THREE.BoxGeometry(10.6, 1.2, 6.8), new THREE.MeshToonMaterial({ color: "#1d4ed8", gradientMap }));
      roof.position.y = 5.4;
      const tower = new THREE.Mesh(new THREE.BoxGeometry(2.8, 5.2, 2.8), stoneMat);
      tower.position.y = 8.0;
      const clock = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 0.25, 12), accentMat);
      clock.rotation.x = Math.PI / 2;
      clock.position.set(0, 8.6, 1.45);
      const spire = new THREE.Mesh(new THREE.ConeGeometry(2.1, 2.6, 4), new THREE.MeshToonMaterial({ color: "#1e40af", gradientMap }));
      spire.position.y = 11.9;
      spire.rotation.y = Math.PI / 4;
      buildAnchor.add(hall, roof, tower, clock, spire);
    } else if (b.buildingStyle === "college") {
      // DSEC Perambalur Grand AI Citadel
      const baseHall = new THREE.Mesh(new THREE.BoxGeometry(12, 5.6, 8), new THREE.MeshToonMaterial({ color: "#ede9fe", gradientMap }));
      baseHall.position.y = 2.8;
      baseHall.castShadow = true;
      const dome = new THREE.Mesh(new THREE.SphereGeometry(4.2, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), accentMat);
      dome.position.y = 5.6;
      const apex = new THREE.Mesh(new THREE.OctahedronGeometry(1.1, 0), new THREE.MeshToonMaterial({ color: "#f5f4f0", gradientMap }));
      apex.position.y = 10.6;
      buildAnchor.add(baseHall, dome, apex);
    } else if (b.buildingStyle === "ibm") {
      // IBM Virtual Server Sanctum
      [-3.8, 0, 3.8].forEach((mx, i) => {
        const monolith = new THREE.Mesh(
          new THREE.BoxGeometry(2.4, 7.2 + (i === 1 ? 2.4 : 0), 2.4),
          darkStoneMat
        );
        monolith.position.set(mx, (7.2 + (i === 1 ? 2.4 : 0)) / 2, 0);
        monolith.castShadow = true;
        const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.45, 2.55), accentMat);
        stripe.position.set(mx, 5.2, 0);
        buildAnchor.add(monolith, stripe);
      });
    } else if (b.buildingStyle === "sortyx") {
      // Sortyx Ventures Tall BotW Sheikah-Style Beacon Tower
      const base = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 4.4, 11, 8), darkStoneMat);
      base.position.y = 5.5;
      base.castShadow = true;
      const neck = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 2.6, 8, 8), darkStoneMat);
      neck.position.y = 14.5;
      const beaconCrown = new THREE.Mesh(new THREE.TorusGeometry(2.9, 0.32, 8, 18), accentMat);
      beaconCrown.position.y = 19.2;
      const coreCrystal = new THREE.Mesh(new THREE.OctahedronGeometry(1.4, 0), accentMat);
      coreCrystal.position.y = 19.2;
      buildAnchor.add(base, neck, beaconCrown, coreCrystal);
    } else {
      // Open Horizon Grand Summit Arch
      const leftP = new THREE.Mesh(new THREE.BoxGeometry(2.2, 9.5, 2.2), stoneMat);
      leftP.position.set(-4.2, 4.75, 0);
      const rightP = new THREE.Mesh(new THREE.BoxGeometry(2.2, 9.5, 2.2), stoneMat);
      rightP.position.set(4.2, 4.75, 0);
      const lintel = new THREE.Mesh(new THREE.BoxGeometry(11.6, 1.8, 2.8), accentMat);
      lintel.position.y = 9.8;
      buildAnchor.add(leftP, rightP, lintel);
    }

    zoneGroup.add(buildAnchor);

    // NPC Guide Standing in Front of Courtyard
    const npcGroup = new THREE.Group();
    npcGroup.position.set(0, 0.8, 3.8);
    const robe = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.56, 1.6, 8), accentMat);
    robe.position.y = 0.8;
    robe.castShadow = true;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.4, 8, 8), new THREE.MeshToonMaterial({ color: "#e6b88e", gradientMap }));
    head.position.y = 2.0;
    const floatingPip = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), accentMat);
    floatingPip.position.y = 3.1;
    npcGroup.add(robe, head, floatingPip);
    zoneGroup.add(npcGroup);
    npcObjects.push({ biome: b, pip: floatingPip });

    group.add(zoneGroup);
  });

  return { group, npcObjects };
}

/**
 * Builds 12 Ancient BotW-Style Glowing Shrines for all Portfolio Projects.
 */
export function buildProjectShrines(gradientMap) {
  const group = new THREE.Group();
  const shrineRefs = [];

  const stoneMat = new THREE.MeshToonMaterial({ color: "#27272a", gradientMap });

  ProjectWorldSpots.forEach((spot) => {
    const biome = WorldBiomes.find((b) => b.id === spot.biomeId) || WorldBiomes[0];
    const gy = getWalkableHeight(spot.x, spot.z);

    const shrine = new THREE.Group();
    shrine.position.set(spot.x, gy, spot.z);

    const base = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 2.4, 0.7, 6), stoneMat);
    base.position.y = 0.35;
    base.castShadow = true;

    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 1.15, 2.5, 6), stoneMat);
    pillar.position.y = 1.9;
    pillar.castShadow = true;

    const crystalMat = new THREE.MeshToonMaterial({
      color: biome.accent,
      emissive: biome.accent,
      emissiveIntensity: 0.45,
      gradientMap,
    });
    const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.72, 0), crystalMat);
    crystal.position.y = 4.1;

    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.08, 6, 16), crystalMat);
    ring.position.y = 4.1;
    ring.rotation.x = Math.PI / 2;

    shrine.add(base, pillar, crystal, ring);
    group.add(shrine);

    shrineRefs.push({
      projectId: spot.projectId,
      shrine,
      crystal,
      ring,
      crystalMat,
      accentColor: biome.accent,
    });
  });

  return { group, shrineRefs };
}

/**
 * Builds 3 Giant 3D Boss Guardian Constructs & 7 Collectible Relic Orbs.
 */
export function buildBossesAndRelics(gradientMap) {
  const group = new THREE.Group();
  const bossRefs = [];
  const relicRefs = [];

  BossGuardians.forEach((boss) => {
    const gy = getWalkableHeight(boss.x, boss.z);
    const bossGroup = new THREE.Group();
    bossGroup.position.set(boss.x, gy, boss.z);

    const colMat = new THREE.MeshToonMaterial({
      color: "#e11d48",
      emissive: "#9f1239",
      emissiveIntensity: 0.35,
      gradientMap,
    });
    const core = new THREE.Mesh(new THREE.DodecahedronGeometry(1.75, 0), colMat);
    core.position.y = 3.2;
    core.castShadow = true;

    const outerRing1 = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.16, 8, 20), colMat);
    outerRing1.position.y = 3.2;
    const outerRing2 = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.12, 8, 20), colMat);
    outerRing2.position.y = 3.2;
    outerRing2.rotation.y = Math.PI / 2;

    bossGroup.add(core, outerRing1, outerRing2);
    group.add(bossGroup);

    bossRefs.push({
      id: boss.id,
      core,
      outerRing1,
      outerRing2,
      colMat,
    });
  });

  const relicMat = new THREE.MeshToonMaterial({
    color: "#fbbf24",
    emissive: "#d97706",
    emissiveIntensity: 0.4,
    gradientMap,
  });

  CollectibleShards.forEach((sh) => {
    const gy = getWalkableHeight(sh.x, sh.z);
    const mesh = new THREE.Mesh(new THREE.OctahedronGeometry(0.8, 0), relicMat);
    mesh.position.set(sh.x, gy + 1.4, sh.z);
    mesh.castShadow = true;
    group.add(mesh);
    relicRefs.push({ id: sh.id, mesh, baseY: gy + 1.4 });
  });

  return { group, bossRefs, relicRefs };
}

/**
 * Populates stylized BotW pine & oak trees, rocks, and floating sky clouds.
 */
export function buildNatureAndClouds(gradientMap, isLight) {
  const group = new THREE.Group();
  const clouds = [];

  const trunkMat = new THREE.MeshToonMaterial({ color: "#6d4c3d", gradientMap });
  const leafMat1 = new THREE.MeshToonMaterial({ color: isLight ? "#3a8f54" : "#1f4d35", gradientMap });
  const leafMat2 = new THREE.MeshToonMaterial({ color: isLight ? "#52b768" : "#2d6a4f", gradientMap });

  // Deterministic pseudo-random scatter skipping roads and biome centers
  for (let i = 0; i < 110; i++) {
    const rx = Math.sin(i * 12.9898) * 138;
    const rz = Math.cos(i * 78.233) * 138;
    const y = getTerrainHeight(rx, rz);

    if (y < WATER_LEVEL + 0.9 || getRoadFactor(rx, rz) > 0.15) continue;
    if (Math.hypot(rx - (-108), rz - 86) < 16) continue;
    if (WorldBiomes.some((b) => Math.hypot(rx - b.x, rz - b.z) < 17)) continue;
    if (ProjectWorldSpots.some((p) => Math.hypot(rx - p.x, rz - p.z) < 7)) continue;

    const tree = new THREE.Group();
    const scale = 0.85 + (i % 5) * 0.16;
    tree.position.set(rx, y, rz);
    tree.scale.setScalar(scale);

    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.48, 2.8, 6), trunkMat);
    trunk.position.y = 1.4;
    trunk.castShadow = true;
    tree.add(trunk);

    if (i % 2 === 0) {
      // Conifer Pine Tree
      const c1 = new THREE.Mesh(new THREE.ConeGeometry(2.1, 3.6, 7), leafMat1);
      c1.position.y = 3.8;
      c1.castShadow = true;
      const c2 = new THREE.Mesh(new THREE.ConeGeometry(1.5, 2.8, 7), leafMat2);
      c2.position.y = 5.6;
      tree.add(c1, c2);
    } else {
      // Stylized Canopy Oak Tree
      const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(2.1, 0), leafMat2);
      crown.position.y = 3.8;
      crown.castShadow = true;
      tree.add(crown);
    }
    group.add(tree);
  }

  // Stylized Drifting Clouds
  const cloudMat = new THREE.MeshToonMaterial({
    color: isLight ? "#ffffff" : "#4b5563",
    gradientMap,
    transparent: true,
    opacity: isLight ? 0.85 : 0.45,
  });

  for (let c = 0; c < 14; c++) {
    const cg = new THREE.Group();
    const cx = -130 + ((c * 57) % 260);
    const cz = -120 + ((c * 83) % 240);
    cg.position.set(cx, 38 + (c % 3) * 6, cz);

    const b1 = new THREE.Mesh(new THREE.DodecahedronGeometry(4.2, 0), cloudMat);
    const b2 = new THREE.Mesh(new THREE.DodecahedronGeometry(3.2, 0), cloudMat);
    b2.position.set(3.4, -0.4, 0.5);
    const b3 = new THREE.Mesh(new THREE.DodecahedronGeometry(2.8, 0), cloudMat);
    b3.position.set(-3.2, -0.5, -0.4);
    cg.add(b1, b2, b3);
    group.add(cg);
    clouds.push(cg);
  }

  return { group, clouds };
}
