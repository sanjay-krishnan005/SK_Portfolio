import React, { useEffect, useRef, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import * as THREE from "three";
import { AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  Compass,
  FolderGit2,
  Gamepad2,
  Moon,
  Pause,
  Play,
  Sparkles,
  Sun,
  User,
  FileText,
  Mail,
  Wind,
  Zap,
  RotateCw,
} from "lucide-react";
import {
  WORLD_HALF,
  WATER_LEVEL,
  WorldBiomes,
  RoadSegments,
  RiverSpec,
  ProjectWorldSpots,
  BossGuardians,
  CollectibleShards,
  getWalkableHeight,
} from "../data/worldChapters";
import ProjectsData from "../data/projects";
import ProfileData from "../data/profile";
import ContactData from "../data/contact";
import {
  createToonGradientMap,
  buildTerrainMesh,
  buildWaterAndBridge,
  buildHeroAvatar,
  buildLandmarksAndNpcs,
  buildProjectShrines,
  buildBossesAndRelics,
  buildNatureAndClouds,
} from "../components/world/sceneBuilders";
import {
  ProjectStationModal,
  BossChallengeModal,
  CharacterSheetModal,
  NpcDialogueBox,
} from "../components/world/WorldModals";

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function lerpAngle(a, b, t) {
  let diff = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return a + diff * t;
}

function getNearestBiome(px, pz) {
  let closest = WorldBiomes[0];
  let best = Infinity;
  for (const b of WorldBiomes) {
    const d = Math.hypot(px - b.x, pz - b.z);
    if (d < best) {
      best = d;
      closest = b;
    }
  }
  return closest;
}

const AUTO_CRUISE_POINTS = [
  { x: -95, z: 86 },
  { x: -28, z: 86 },
  { x: -28, z: -26 },
  { x: 18, z: -32 },
  { x: 68, z: -26 },
  { x: 68, z: 68 },
  { x: 122, z: 18 },
];

const WorldPage = () => {
  const navigate = useNavigate();
  const mountRef = useRef(null);
  const minimapDotRef = useRef(null);
  const rendererRef = useRef(null);
  const cameraRef = useRef(null);

  const [viewport, setViewport] = useState(() => ({
    w: typeof window !== "undefined" ? window.innerWidth : 1280,
    h: typeof window !== "undefined" ? window.innerHeight : 720,
  }));
  const [forceLandscape, setForceLandscape] = useState(false);
  const isPortraitMobile = viewport.w < 960 && viewport.h > viewport.w;
  const isRotatedStage = isPortraitMobile && forceLandscape;
  const isCompactLandscape = isRotatedStage || (viewport.w < 960 && viewport.h <= 520);
  const rotatedRef = useRef(isRotatedStage);
  rotatedRef.current = isRotatedStage;
  const stageSizeRef = useRef({
    w: isRotatedStage ? viewport.h : viewport.w,
    h: isRotatedStage ? viewport.w : viewport.h,
  });
  stageSizeRef.current = {
    w: isRotatedStage ? viewport.h : viewport.w,
    h: isRotatedStage ? viewport.w : viewport.h,
  };

  // Persistent 3D Physics & Camera State (zero React re-renders during 60fps loop)
  const playerPosRef = useRef({
    x: -108,
    y: getWalkableHeight(-108, 86),
    z: 86,
  });
  const velYRef = useRef(0);
  const groundedRef = useRef(true);
  const glidingRef = useRef(false);
  const heroYawRef = useRef(Math.PI * 0.48);
  const camYawRef = useRef(Math.PI * 0.48);
  const camPitchRef = useRef(0.32);
  const walkCycleRef = useRef(0);
  const staminaRef = useRef(100);
  const autoIdxRef = useRef(0);

  // Inputs
  const keysRef = useRef({
    w: false,
    s: false,
    a: false,
    d: false,
    q: false,
    e: false,
    shift: false,
  });
  const joyVecRef = useRef({ x: 0, y: 0 }); // virtual mobile thumbstick
  const stickPointerIdRef = useRef(null);
  const pointerDragRef = useRef({ active: false, pointerId: null, lastX: 0, lastY: 0 });

  // Game UI State
  const [phase, setPhase] = useState(() =>
    typeof window !== "undefined" &&
    window.innerWidth < 960 &&
    window.innerHeight > window.innerWidth
      ? "tiltConfirm"
      : "intro"
  ); // "tiltConfirm" | "intro" | "playing"
  const [autopilot, setAutopilot] = useState(false);
  const [webglError, setWebglError] = useState(false);
  const [theme, setTheme] = useState(() =>
    document.documentElement.dataset.theme === "light" ? "light" : "dark"
  );

  const [currentBiome, setCurrentBiome] = useState(WorldBiomes[0]);
  const [nearbyPrompt, setNearbyPrompt] = useState(null);
  const [staminaUi, setStaminaUi] = useState(100);
  const [xp, setXp] = useState(120);
  const [collectedShards, setCollectedShards] = useState(() => new Set());
  const [inspectedProjects, setInspectedProjects] = useState(() => new Set());
  const [defeatedBosses, setDefeatedBosses] = useState(() => new Set());
  const [horizonReached, setHorizonReached] = useState(false);
  const [toastMsg, setToastMsg] = useState("");

  // Touch thumbstick visual state
  const [stickKnob, setStickKnob] = useState({ x: 0, y: 0 });
  const stickBaseRef = useRef(null);

  // Interactive Modals
  const [openProject, setOpenProject] = useState(null);
  const [openBoss, setOpenBoss] = useState(null);
  const [openNpc, setOpenNpc] = useState(null);
  const [showStats, setShowStats] = useState(false);

  const level = Math.max(1, Math.floor(xp / 100) + 1);
  const xpInLevel = xp % 100;

  // Refs mirrored for Three.js loop
  const collectedRef = useRef(collectedShards);
  collectedRef.current = collectedShards;
  const inspectedRef = useRef(inspectedProjects);
  inspectedRef.current = inspectedProjects;
  const defeatedRef = useRef(defeatedBosses);
  defeatedRef.current = defeatedBosses;
  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  const autoRef = useRef(autopilot);
  autoRef.current = autopilot;
  const modalOpenRef = useRef(false);
  modalOpenRef.current = Boolean(openProject || openBoss || showStats);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem("portfolio-theme", theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  const showToast = useCallback((msg) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg((cur) => (cur === msg ? "" : cur));
    }, 2400);
  }, []);

  const handleJumpOrGlide = useCallback(() => {
    if (phaseRef.current !== "playing" || modalOpenRef.current) return;
    if (groundedRef.current) {
      velYRef.current = 14.5;
      groundedRef.current = false;
      glidingRef.current = false;
    } else if (staminaRef.current > 8) {
      glidingRef.current = !glidingRef.current;
    }
  }, []);

  const handleOpenProject = useCallback((project) => {
    if (!project) return;
    setOpenProject(project);
    setOpenNpc(null);
    setInspectedProjects((prev) => {
      if (prev.has(project.id)) return prev;
      const next = new Set(prev);
      next.add(project.id);
      setXp((v) => v + 40);
      return next;
    });
  }, []);

  const triggerNearbyInteract = useCallback(() => {
    if (!nearbyPrompt) return;
    if (nearbyPrompt.type === "project") {
      handleOpenProject(nearbyPrompt.data);
    } else if (nearbyPrompt.type === "boss") {
      setOpenBoss(nearbyPrompt.data);
      setOpenNpc(null);
    } else if (nearbyPrompt.type === "npc") {
      setOpenNpc({ npc: nearbyPrompt.data, biomeTitle: nearbyPrompt.biomeTitle });
    }
  }, [nearbyPrompt, handleOpenProject]);

  const warpToPoint = useCallback((wx, wz, lookYaw) => {
    const gy = getWalkableHeight(wx, wz);
    playerPosRef.current = { x: wx, y: gy, z: wz };
    velYRef.current = 0;
    groundedRef.current = true;
    glidingRef.current = false;
    if (typeof lookYaw === "number") {
      camYawRef.current = lookYaw;
      heroYawRef.current = lookYaw;
    }
    setAutopilot(false);
    setPhase("playing");
    setOpenNpc(null);
    setCurrentBiome(getNearestBiome(wx, wz));
  }, []);

  const handleWarpToProject = useCallback(
    (projectId) => {
      const spot = ProjectWorldSpots.find((s) => s.projectId === projectId);
      setOpenProject(null);
      if (spot) warpToPoint(spot.x, spot.z + 5.5, Math.PI);
    },
    [warpToPoint]
  );

  const handleDefeatBoss = useCallback(
    (boss) => {
      setDefeatedBosses((prev) => {
        if (prev.has(boss.id)) return prev;
        const next = new Set(prev);
        next.add(boss.id);
        setXp((v) => v + boss.xpReward);
        showToast(`+${boss.xpReward} XP! ${boss.name} Defeated`);
        return next;
      });
      setOpenBoss(null);
    },
    [showToast]
  );

  // Keyboard Listeners (WASD Move, Q/E Camera Orbit, Space Jump/Glide, F Interact, C Stats, P Codex)
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        setOpenProject(null);
        setOpenBoss(null);
        setOpenNpc(null);
        setShowStats(false);
        return;
      }

      if (phaseRef.current === "intro" && (e.code === "Space" || e.key === "Enter")) {
        e.preventDefault();
        setPhase("playing");
        return;
      }

      if (modalOpenRef.current) return;

      const k = e.key.toLowerCase();
      if (k === "w" || e.key === "ArrowUp") {
        keysRef.current.w = true;
        setAutopilot(false);
      } else if (k === "s" || e.key === "ArrowDown") {
        keysRef.current.s = true;
        setAutopilot(false);
      } else if (k === "a" || e.key === "ArrowLeft") {
        keysRef.current.a = true;
        setAutopilot(false);
      } else if (k === "d" || e.key === "ArrowRight") {
        keysRef.current.d = true;
        setAutopilot(false);
      } else if (k === "q") {
        keysRef.current.q = true;
      } else if (k === "e") {
        keysRef.current.e = true;
      } else if (e.key === "Shift") {
        keysRef.current.shift = true;
      } else if (e.code === "Space") {
        e.preventDefault();
        handleJumpOrGlide();
      } else if (k === "f" || e.key === "Enter") {
        triggerNearbyInteract();
      } else if (k === "c") {
        setShowStats((v) => !v);
      } else if (k === "p") {
        handleOpenProject(ProjectsData[0]);
      }
    };

    const onKeyUp = (e) => {
      const k = e.key.toLowerCase();
      if (k === "w" || e.key === "ArrowUp") keysRef.current.w = false;
      if (k === "s" || e.key === "ArrowDown") keysRef.current.s = false;
      if (k === "a" || e.key === "ArrowLeft") keysRef.current.a = false;
      if (k === "d" || e.key === "ArrowRight") keysRef.current.d = false;
      if (k === "q") keysRef.current.q = false;
      if (k === "e") keysRef.current.e = false;
      if (e.key === "Shift") keysRef.current.shift = false;
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, [handleJumpOrGlide, triggerNearbyInteract, handleOpenProject]);

  // Core Three.js Cel-Shaded Third-Person Engine
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return undefined;

    const isLight = theme === "light";
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    } catch {
      setWebglError(true);
      return undefined;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const initW = stageSizeRef.current.w;
    const initH = stageSizeRef.current.h;
    renderer.setPixelRatio(dpr);
    renderer.setSize(initW, initH);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    const scene = new THREE.Scene();
    const skyColor = new THREE.Color(isLight ? "#bfe3ff" : "#151824");
    scene.background = skyColor;
    scene.fog = new THREE.FogExp2(isLight ? "#cbe8ff" : "#161926", 0.0062);

    const camera = new THREE.PerspectiveCamera(
      56,
      initW / Math.max(1, initH),
      0.5,
      360
    );
    cameraRef.current = camera;

    // Warm Sunlight + Sky/Ground Hemisphere Fill
    const hemi = new THREE.HemisphereLight(
      isLight ? 0xe0f2fe : 0x6366f1,
      isLight ? 0x4d7c3f : 0x1e2920,
      isLight ? 0.95 : 0.72
    );
    scene.add(hemi);

    const sun = new THREE.DirectionalLight(isLight ? 0xfff7ed : 0xdbeafe, isLight ? 1.35 : 0.95);
    sun.position.set(70, 95, 50);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.near = 10;
    sun.shadow.camera.far = 250;
    const dCam = 95;
    sun.shadow.camera.left = -dCam;
    sun.shadow.camera.right = dCam;
    sun.shadow.camera.top = dCam;
    sun.shadow.camera.bottom = -dCam;
    scene.add(sun);
    scene.add(sun.target);

    // Build BotW Stylized Toon Scene Assets
    const gradientMap = createToonGradientMap();
    const terrain = buildTerrainMesh(gradientMap, isLight);
    scene.add(terrain);

    const { group: waterGroup, water } = buildWaterAndBridge(gradientMap, isLight);
    scene.add(waterGroup);

    const { group: landmarkGroup, npcObjects } = buildLandmarksAndNpcs(gradientMap);
    scene.add(landmarkGroup);

    const { group: shrineGroup, shrineRefs } = buildProjectShrines(gradientMap);
    scene.add(shrineGroup);

    const { group: bossGroup, bossRefs, relicRefs } = buildBossesAndRelics(gradientMap);
    scene.add(bossGroup);

    const { group: natureGroup, clouds } = buildNatureAndClouds(gradientMap, isLight);
    scene.add(natureGroup);

    const avatar = buildHeroAvatar(gradientMap);
    scene.add(avatar.root);
    scene.add(avatar.drone);

    const onResize = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      setViewport({ w: vw, h: vh });
      const rotated = vw < 960 && vh > vw && rotatedRef.current;
      const sw = rotated ? vh : vw;
      const sh = rotated ? vw : vh;
      camera.aspect = sw / Math.max(1, sh);
      camera.updateProjectionMatrix();
      renderer.setSize(sw, sh);
    };
    window.addEventListener("resize", onResize);

    // Animation Loop
    let animId;
    let lastTime = performance.now();
    let lastBiomeId = WorldBiomes[0].id;
    let lastPromptKey = "";
    let lastUiStamina = 100;

    const animate = (now) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const elapsed = now * 0.001;

      // 1. Camera Orbit Inputs (Q/E or Mouse/Touch drag)
      if (keysRef.current.q) camYawRef.current += dt * 1.9;
      if (keysRef.current.e) camYawRef.current -= dt * 1.9;

      // 2. Third-Person Character Physics
      const pos = playerPosRef.current;
      let fwdInput = 0;
      let strInput = 0;

      if (phaseRef.current === "playing" && !modalOpenRef.current) {
        if (keysRef.current.w) fwdInput += 1;
        if (keysRef.current.s) fwdInput -= 1;
        if (keysRef.current.d) strInput += 1;
        if (keysRef.current.a) strInput -= 1;

        // Add Mobile Virtual Thumbstick Vector
        if (Math.abs(joyVecRef.current.x) > 0.08 || Math.abs(joyVecRef.current.y) > 0.08) {
          strInput += joyVecRef.current.x;
          fwdInput -= joyVecRef.current.y;
        }

        // Auto-Cruise Mode toward Horizon if no manual input
        if (fwdInput === 0 && strInput === 0 && autoRef.current) {
          const wp = AUTO_CRUISE_POINTS[autoIdxRef.current];
          if (wp) {
            const dx = wp.x - pos.x;
            const dz = wp.z - pos.z;
            const d = Math.hypot(dx, dz);
            if (d < 4.5) {
              if (autoIdxRef.current < AUTO_CRUISE_POINTS.length - 1) {
                autoIdxRef.current += 1;
              } else {
                setAutopilot(false);
              }
            } else {
              const targetYaw = Math.atan2(dx, dz);
              camYawRef.current = lerpAngle(camYawRef.current, targetYaw, dt * 2.2);
              fwdInput = 1;
            }
          }
        }
      }

      const inputMag = Math.hypot(fwdInput, strInput);
      const isSprinting =
        keysRef.current.shift && inputMag > 0.1 && staminaRef.current > 2 && groundedRef.current;

      if (inputMag > 0.08 && !modalOpenRef.current && phaseRef.current === "playing") {
        const nf = fwdInput / Math.max(1, inputMag);
        const ns = strInput / Math.max(1, inputMag);

        const sinY = Math.sin(camYawRef.current);
        const cosY = Math.cos(camYawRef.current);
        // Forward is (sinY, cosY), Right is (-cosY, sinY)
        const dirX = nf * sinY - ns * cosY;
        const dirZ = nf * cosY + ns * sinY;

        const baseSpeed = glidingRef.current ? 23 : isSprinting ? 28 : 17.5;
        const nextX = Math.max(-WORLD_HALF + 8, Math.min(WORLD_HALF - 8, pos.x + dirX * baseSpeed * dt));
        const nextZ = Math.max(-WORLD_HALF + 8, Math.min(WORLD_HALF - 8, pos.z + dirZ * baseSpeed * dt));

        // Gentle shallow-water guard outside bridge
        const nextWalkY = getWalkableHeight(nextX, nextZ);
        if (nextWalkY > WATER_LEVEL - 0.8 || !groundedRef.current) {
          pos.x = nextX;
          pos.z = nextZ;
        }

        const moveYaw = Math.atan2(dirX, dirZ);
        heroYawRef.current = lerpAngle(heroYawRef.current, moveYaw, dt * 11);
        walkCycleRef.current += dt * (isSprinting ? 14 : 9.5);
      } else {
        walkCycleRef.current = lerp(walkCycleRef.current, Math.round(walkCycleRef.current / Math.PI) * Math.PI, dt * 6);
      }

      // Stamina & Gravity / BotW Paraglider Physics
      const groundH = getWalkableHeight(pos.x, pos.z);
      if (!groundedRef.current) {
        if (glidingRef.current && staminaRef.current > 1) {
          velYRef.current = lerp(velYRef.current, -2.5, dt * 7);
          staminaRef.current = Math.max(0, staminaRef.current - dt * 12);
          if (staminaRef.current <= 0.5) glidingRef.current = false;
        } else {
          velYRef.current -= 34 * dt;
        }
        pos.y += velYRef.current * dt;
        if (pos.y <= groundH) {
          pos.y = groundH;
          velYRef.current = 0;
          groundedRef.current = true;
          glidingRef.current = false;
        }
      } else {
        pos.y = lerp(pos.y, groundH, dt * 16);
        if (isSprinting) {
          staminaRef.current = Math.max(0, staminaRef.current - dt * 22);
        } else {
          staminaRef.current = Math.min(100, staminaRef.current + dt * 36);
        }
      }

      if (Math.abs(staminaRef.current - lastUiStamina) > 2) {
        lastUiStamina = staminaRef.current;
        setStaminaUi(Math.round(staminaRef.current));
      }

      // Apply Transform & Limb Animation to Sanjay Avatar
      avatar.root.position.set(pos.x, pos.y, pos.z);
      avatar.root.rotation.y = heroYawRef.current;
      avatar.glider.visible = glidingRef.current;

      const swing = inputMag > 0.08 && groundedRef.current ? Math.sin(walkCycleRef.current) * 0.72 : 0;
      avatar.leftLegPivot.rotation.x = swing;
      avatar.rightLegPivot.rotation.x = -swing;
      avatar.leftArmPivot.rotation.x = glidingRef.current ? -2.7 : -swing * 0.85;
      avatar.rightArmPivot.rotation.x = glidingRef.current ? -2.7 : swing * 0.85;
      avatar.scarf.rotation.x = 0.25 + (inputMag > 0.08 || glidingRef.current ? 0.45 : Math.sin(elapsed * 2.5) * 0.08);

      // Orbiting Companion Bot ("SPICO-01")
      const droneTargetX = pos.x - Math.cos(heroYawRef.current) * 1.45 - Math.sin(heroYawRef.current) * 0.9;
      const droneTargetZ = pos.z + Math.sin(heroYawRef.current) * 1.45 - Math.cos(heroYawRef.current) * 0.9;
      const droneTargetY = pos.y + 3.15 + Math.sin(elapsed * 3.2) * 0.25;
      avatar.drone.position.x = lerp(avatar.drone.position.x, droneTargetX, dt * 6);
      avatar.drone.position.y = lerp(avatar.drone.position.y, droneTargetY, dt * 6);
      avatar.drone.position.z = lerp(avatar.drone.position.z, droneTargetZ, dt * 6);
      avatar.drone.rotation.y += dt * 1.8;

      // 3. Behind-The-Character Third-Person Chase Camera
      const camDist = glidingRef.current ? 13.5 : 11.2;
      const desiredCamX = pos.x - Math.sin(camYawRef.current) * camDist * Math.cos(camPitchRef.current);
      const desiredCamZ = pos.z - Math.cos(camYawRef.current) * camDist * Math.cos(camPitchRef.current);
      const rawCamY = pos.y + 2.6 + Math.sin(camPitchRef.current) * camDist;
      const minCamFloor = getWalkableHeight(desiredCamX, desiredCamZ) + 1.5;
      const desiredCamY = Math.max(rawCamY, minCamFloor);

      camera.position.x = lerp(camera.position.x, desiredCamX, dt * 8.5);
      camera.position.y = lerp(camera.position.y, desiredCamY, dt * 8.5);
      camera.position.z = lerp(camera.position.z, desiredCamZ, dt * 8.5);
      camera.lookAt(pos.x, pos.y + 2.35, pos.z);

      // Keep sunlight shadow frustum centered around Sanjay
      sun.position.set(pos.x + 55, pos.y + 78, pos.z + 40);
      sun.target.position.set(pos.x, pos.y, pos.z);

      // 4. Animate Ambient Shrines, Bosses, Relics, Clouds & Water
      water.position.y = WATER_LEVEL + Math.sin(elapsed * 1.6) * 0.08;
      clouds.forEach((c, idx) => {
        c.position.x += dt * (0.8 + (idx % 3) * 0.35);
        if (c.position.x > 165) c.position.x = -165;
      });
      npcObjects.forEach((n, idx) => {
        n.pip.rotation.y += dt * 2.2;
        n.pip.position.y = 3.1 + Math.sin(elapsed * 3 + idx) * 0.18;
      });
      shrineRefs.forEach((sr, idx) => {
        sr.crystal.rotation.y += dt * 1.5;
        sr.crystal.position.y = 4.1 + Math.sin(elapsed * 2.5 + idx) * 0.22;
        sr.ring.rotation.z += dt * 1.1;
        const done = inspectedRef.current.has(sr.projectId);
        sr.crystalMat.color.set(done ? "#34d399" : sr.accentColor);
        sr.crystalMat.emissive.set(done ? "#10b981" : sr.accentColor);
      });
      bossRefs.forEach((br) => {
        const cleared = defeatedRef.current.has(br.id);
        br.core.rotation.y += dt * (cleared ? 0.4 : 1.4);
        br.outerRing1.rotation.x += dt * 1.2;
        br.outerRing2.rotation.z -= dt * 1.4;
        br.colMat.color.set(cleared ? "#10b981" : "#e11d48");
        br.colMat.emissive.set(cleared ? "#047857" : "#9f1239");
      });
      relicRefs.forEach((rl, idx) => {
        const collected = collectedRef.current.has(rl.id);
        rl.mesh.visible = !collected;
        if (!collected) {
          rl.mesh.rotation.y += dt * 2.4;
          rl.mesh.position.y = rl.baseY + Math.sin(elapsed * 3.5 + idx) * 0.28;
        }
      });

      // 5. Update Minimap Radar, Biome Hint, Shards & Proximity Prompts
      if (minimapDotRef.current) {
        minimapDotRef.current.style.left = `${(((pos.x + WORLD_HALF) / (WORLD_HALF * 2)) * 100).toFixed(1)}%`;
        minimapDotRef.current.style.top = `${(((pos.z + WORLD_HALF) / (WORLD_HALF * 2)) * 100).toFixed(1)}%`;
      }

      const biome = getNearestBiome(pos.x, pos.z);
      if (biome.id !== lastBiomeId) {
        lastBiomeId = biome.id;
        setCurrentBiome(biome);
        avatar.trimMat.color.set(biome.accent);
      }

      if (Math.hypot(pos.x - 122, pos.z - 14) < 16) {
        setHorizonReached((was) => (was ? was : true));
      }

      CollectibleShards.forEach((sh) => {
        if (!collectedRef.current.has(sh.id) && Math.hypot(pos.x - sh.x, pos.z - sh.z) < 3.6) {
          collectedRef.current = new Set(collectedRef.current).add(sh.id);
          setCollectedShards(new Set(collectedRef.current));
          setXp((v) => v + sh.xp);
          showToast(`+${sh.xp} XP · ${sh.label}`);
        }
      });

      let closestPrompt = null;
      let bestDist = 7.2;

      BossGuardians.forEach((boss) => {
        const d = Math.hypot(pos.x - boss.x, pos.z - boss.z);
        if (d < bestDist + 2) {
          bestDist = d;
          closestPrompt = {
            type: "boss",
            id: boss.id,
            label: defeatedRef.current.has(boss.id)
              ? `Rematch Boss: ${boss.name}`
              : `Challenge Boss: ${boss.name}`,
            data: boss,
          };
        }
      });

      ProjectWorldSpots.forEach((spot) => {
        const d = Math.hypot(pos.x - spot.x, pos.z - spot.z);
        if (d < bestDist) {
          bestDist = d;
          const proj = ProjectsData.find((p) => p.id === spot.projectId);
          if (proj) {
            closestPrompt = {
              type: "project",
              id: proj.id,
              label: `Inspect Shrine #${proj.id}: ${proj.name}`,
              data: proj,
            };
          }
        }
      });

      const npcD = Math.hypot(pos.x - biome.x, pos.z - (biome.z + 3.8));
      if (!closestPrompt && npcD < 8.5) {
        closestPrompt = {
          type: "npc",
          id: biome.id,
          label: `Talk to ${biome.npc.name}`,
          biomeTitle: biome.location,
          data: biome.npc,
        };
      }

      const pKey = closestPrompt ? `${closestPrompt.type}-${closestPrompt.id}` : "";
      if (pKey !== lastPromptKey) {
        lastPromptKey = pKey;
        setNearbyPrompt(closestPrompt);
      }

      renderer.render(scene, camera);
      animId = requestAnimationFrame(animate);
    };

    animId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", onResize);
      scene.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
      });
      gradientMap.dispose();
      renderer.dispose();
      if (renderer.domElement && renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [theme, showToast]);

  // Trigger resize whenever forceLandscape rotates/unrotates stage
  useEffect(() => {
    const renderer = rendererRef.current;
    const camera = cameraRef.current;
    if (!renderer || !camera) return;
    const sw = stageSizeRef.current.w;
    const sh = stageSizeRef.current.h;
    camera.aspect = sw / Math.max(1, sh);
    camera.updateProjectionMatrix();
    renderer.setSize(sw, sh);
  }, [isRotatedStage, viewport.w, viewport.h]);

  const exitFullscreenAndUnlock = useCallback(() => {
    try {
      if (document.fullscreenElement && document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      } else if (document.webkitFullscreenElement && document.webkitExitFullscreen) {
        document.webkitExitFullscreen();
      }
      if (window.screen?.orientation?.unlock) {
        window.screen.orientation.unlock();
      }
    } catch {
      // Ignore fullscreen/orientation unlock errors
    }
  }, []);

  // Ensure leaving /world cleanly restores portrait orientation & exits fullscreen
  useEffect(() => {
    return () => {
      exitFullscreenAndUnlock();
    };
  }, [exitFullscreenAndUnlock]);

  const handleExitWorld = useCallback(() => {
    setForceLandscape(false);
    exitFullscreenAndUnlock();
    navigate("/");
  }, [exitFullscreenAndUnlock, navigate]);

  const handleConfirmTilt = useCallback(async (acceptLandscape) => {
    if (acceptLandscape) {
      setForceLandscape(true);
      try {
        if (document.documentElement.requestFullscreen) {
          await document.documentElement.requestFullscreen();
        }
        if (window.screen?.orientation?.lock) {
          await window.screen.orientation.lock("landscape");
        }
      } catch {
        // Fallback rotated widescreen stage handles locked/iOS browsers cleanly
      }
    } else {
      setForceLandscape(false);
    }
    setPhase("intro");
  }, []);

  const enterAdventure = useCallback(
    async (withAuto) => {
      setPhase("playing");
      if (withAuto) setAutopilot(true);
      if (isPortraitMobile && forceLandscape) {
        try {
          if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
            await document.documentElement.requestFullscreen();
          }
          if (window.screen?.orientation?.lock) {
            await window.screen.orientation.lock("landscape");
          }
        } catch {
          // Graceful fallback: CSS 90deg rotated widescreen stage already active
        }
      }
    },
    [isPortraitMobile, forceLandscape]
  );

  // Camera Mouse/Touch Orbit Handlers on 3D Viewport (isolated by pointerId for multi-touch)
  const onPointerDownView = (e) => {
    if (phase !== "playing" || modalOpenRef.current) return;
    if (pointerDragRef.current.active) return;
    pointerDragRef.current = {
      active: true,
      pointerId: e.pointerId,
      lastX: e.clientX,
      lastY: e.clientY,
    };
  };
  const onPointerMoveView = (e) => {
    if (!pointerDragRef.current.active || e.pointerId !== pointerDragRef.current.pointerId) return;
    const rawDx = e.clientX - pointerDragRef.current.lastX;
    const rawDy = e.clientY - pointerDragRef.current.lastY;
    pointerDragRef.current.lastX = e.clientX;
    pointerDragRef.current.lastY = e.clientY;
    // Remap drag axes when rendered in 90deg clockwise CSS rotated landscape mode
    const dx = rotatedRef.current ? rawDy : rawDx;
    const dy = rotatedRef.current ? -rawDx : rawDy;
    camYawRef.current -= dx * 0.0055;
    camPitchRef.current = Math.max(0.08, Math.min(0.95, camPitchRef.current + dy * 0.0045));
  };
  const onPointerUpView = (e) => {
    if (e && pointerDragRef.current.pointerId !== null && e.pointerId !== pointerDragRef.current.pointerId) return;
    pointerDragRef.current.active = false;
    pointerDragRef.current.pointerId = null;
  };

  // Virtual Analog Thumbstick Handlers (remaps cleanly in 90deg rotated stage)
  const updateThumbstick = (clientX, clientY) => {
    const el = stickBaseRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxR = (rotatedRef.current ? rect.height : rect.width) * 0.38;
    const rawDx = clientX - cx;
    const rawDy = clientY - cy;
    let dx = rotatedRef.current ? rawDy : rawDx;
    let dy = rotatedRef.current ? -rawDx : rawDy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxR) {
      dx = (dx / dist) * maxR;
      dy = (dy / dist) * maxR;
    }
    setStickKnob({ x: dx, y: dy });
    joyVecRef.current = { x: dx / maxR, y: dy / maxR };
    setAutopilot(false);
  };

  const outerStageStyle = isRotatedStage
    ? {
        width: `${viewport.h}px`,
        height: `${viewport.w}px`,
        transform: "rotate(90deg) translateY(-100%)",
        transformOrigin: "top left",
        position: "fixed",
        top: 0,
        left: 0,
      }
    : undefined;

  return (
    <div
      style={outerStageStyle}
      className="relative w-full h-[100svh] overflow-hidden select-none bg-canvas text-ink"
    >
      {/* Three.js WebGL Mount */}
      <div
        ref={mountRef}
        onPointerDown={onPointerDownView}
        onPointerMove={onPointerMoveView}
        onPointerUp={onPointerUpView}
        onPointerCancel={onPointerUpView}
        className="w-full h-full cursor-grab active:cursor-grabbing touch-none"
      />

      {webglError && (
        <div className="fixed inset-0 z-50 bg-canvas text-ink flex flex-col items-center justify-center p-6 text-center gap-4">
          <h2 className="font-display text-2xl font-bold">WebGL Unavailable</h2>
          <p className="text-sm text-ink-soft max-w-md">
            Your current browser context blocked 3D WebGL rendering. Return to the main editorial portfolio below.
          </p>
          <button
            type="button"
            onClick={handleExitWorld}
            className="px-5 py-2.5 rounded-lg bg-accent text-accent-ink text-xs font-semibold cursor-pointer"
          >
            Return to Portfolio
          </button>
        </div>
      )}

      {/* ================================================================
          TOP BOTW HUD + LIVE CIRCULAR RADAR MINIMAP
         ================================================================ */}
      <header
        className={`fixed z-30 flex items-start justify-between gap-2 pointer-events-none ${
          isCompactLandscape ? "top-2 inset-x-2.5" : "top-3 inset-x-3 sm:top-4 sm:inset-x-5"
        }`}
      >
        {/* Top-Left Player Bar + Biome Banner */}
        <div className={`flex flex-col ${isCompactLandscape ? "gap-1.5 max-w-[240px]" : "gap-2 max-w-[260px] sm:max-w-sm"}`}>
          <div
            className={`pointer-events-auto flex items-center bg-surface border border-line-strong rounded-2xl shadow-xl ${
              isCompactLandscape ? "gap-2 px-2.5 py-1" : "gap-2 sm:gap-3 px-3 py-2"
            }`}
          >
            <button
              type="button"
              onClick={handleExitWorld}
              className="inline-flex items-center gap-1 text-xs font-semibold text-ink hover:opacity-75 cursor-pointer"
              aria-label="Exit to Portfolio"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className={isCompactLandscape ? "inline" : "hidden sm:inline"}>
                {isCompactLandscape ? "Exit" : "Portfolio"}
              </span>
            </button>
            <span className="h-3.5 w-px bg-line" />
            <span className="px-1.5 py-0.5 rounded bg-accent text-accent-ink font-mono text-[10px] font-bold">
              LV.{level}
            </span>
            <div className="w-10 sm:w-16 h-1.5 rounded-full bg-canvas border border-line overflow-hidden">
              <div
                className="h-full bg-emerald-400 transition-all duration-300"
                style={{ width: `${xpInLevel}%` }}
              />
            </div>
            <span className="font-mono text-[10px] text-ink-soft">
              {inspectedProjects.size}/12
            </span>
          </div>

          {phase === "playing" &&
            (isCompactLandscape ? (
              <div className="pointer-events-none bg-surface/90 border border-line rounded-xl px-2.5 py-1 shadow">
                <span className="font-mono text-[10px] font-semibold text-ink block truncate">
                  0{currentBiome.index} &middot; {currentBiome.shortLabel}: {currentBiome.landmark}
                </span>
              </div>
            ) : (
              <div className="pointer-events-none bg-surface border border-line-strong rounded-2xl px-3.5 py-2.5 shadow-lg">
                <span className="font-mono text-[10px] uppercase tracking-widest text-ink-soft block">
                  Region 0{currentBiome.index} &middot; {currentBiome.era}
                </span>
                <h2 className="font-display text-sm sm:text-base font-bold text-ink m-0">
                  {currentBiome.title}
                </h2>
                <p className="text-[11px] text-emerald-500 font-medium m-0 mt-0.5 leading-snug">
                  {currentBiome.questHint}
                </p>
              </div>
            ))}
        </div>

        {/* Top-Right Action Bar + BotW Circular Radar Minimap */}
        <div className="flex flex-col items-end gap-1.5">
          <div
            className={`pointer-events-auto flex items-center gap-1 bg-surface border border-line-strong rounded-2xl shadow-xl ${
              isCompactLandscape ? "p-1" : "p-1.5 gap-1.5"
            }`}
          >
            <button
              type="button"
              onClick={() => handleOpenProject(ProjectsData[0])}
              className={`rounded-xl bg-canvas border border-line font-medium text-ink hover:border-line-strong inline-flex items-center gap-1 cursor-pointer ${
                isCompactLandscape ? "px-2 py-1 text-[11px]" : "px-2.5 py-1.5 text-xs gap-1.5"
              }`}
            >
              <FolderGit2 className="w-3.5 h-3.5" />
              <span className={isCompactLandscape ? "inline" : "hidden sm:inline"}>
                {isCompactLandscape ? "12" : "All 12 Projects"}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setShowStats(true)}
              className={`rounded-xl bg-canvas border border-line font-medium text-ink hover:border-line-strong inline-flex items-center gap-1 cursor-pointer ${
                isCompactLandscape ? "px-2 py-1 text-[11px]" : "px-2.5 py-1.5 text-xs gap-1.5"
              }`}
            >
              <User className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Stats</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setPhase("playing");
                setAutopilot((a) => !a);
              }}
              className={`rounded-xl border font-medium inline-flex items-center gap-1 cursor-pointer ${
                isCompactLandscape ? "px-2 py-1 text-[11px]" : "px-2.5 py-1.5 text-xs"
              } ${
                autopilot
                  ? "bg-accent text-accent-ink border-accent"
                  : "bg-canvas text-ink border-line"
              }`}
              title="Toggle Auto-Cruise Tour"
            >
              {autopilot ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span className="hidden md:inline">Auto</span>
            </button>
            <button
              type="button"
              onClick={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
              aria-label="Toggle sky atmosphere"
              className={`${
                isCompactLandscape ? "w-7 h-7" : "w-8 h-8"
              } rounded-xl bg-canvas border border-line flex items-center justify-center text-ink cursor-pointer`}
            >
              {theme === "dark" ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            </button>
            {isPortraitMobile && (
              <button
                type="button"
                onClick={() => {
                  const next = !forceLandscape;
                  setForceLandscape(next);
                  if (!next) exitFullscreenAndUnlock();
                }}
                aria-label="Toggle landscape rotation"
                title="Exit / Toggle Landscape Mode"
                className={`${
                  isCompactLandscape ? "w-7 h-7" : "w-8 h-8"
                } rounded-xl bg-canvas border border-line flex items-center justify-center text-ink cursor-pointer`}
              >
                <RotateCw className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Circular Sheikah-Style Minimap Radar (Compact 64px in Mobile Landscape) */}
          {phase === "playing" && (
            <div
              className={`hidden sm:block pointer-events-auto relative rounded-full bg-surface border-2 border-line-strong shadow-xl overflow-hidden ${
                isCompactLandscape ? "w-16 h-16" : "w-32 h-32"
              }`}
            >
              <svg
                viewBox={`${-WORLD_HALF} ${-WORLD_HALF} ${WORLD_HALF * 2} ${WORLD_HALF * 2}`}
                className="w-full h-full opacity-55"
              >
                {RoadSegments.map((s, idx) => (
                  <line
                    key={idx}
                    x1={s.x1}
                    y1={s.z1}
                    x2={s.x2}
                    y2={s.z2}
                    stroke="var(--sc-ink)"
                    strokeWidth="6"
                  />
                ))}
                <line
                  x1={RiverSpec.getRiverCenterX(-150)}
                  y1={-150}
                  x2={RiverSpec.getRiverCenterX(150)}
                  y2={150}
                  stroke="#3b82f6"
                  strokeWidth="12"
                />
              </svg>

              {WorldBiomes.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  title={`Warp to ${b.location}`}
                  onClick={() => warpToPoint(b.x, b.z + 10.5, Math.PI * 0.9)}
                  style={{
                    left: `${((b.x + WORLD_HALF) / (WORLD_HALF * 2)) * 100}%`,
                    top: `${((b.z + WORLD_HALF) / (WORLD_HALF * 2)) * 100}%`,
                    backgroundColor: b.accent,
                  }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full border border-canvas cursor-pointer hover:scale-125 transition-transform"
                />
              ))}

              {/* Player Live Indicator */}
              <span
                ref={minimapDotRef}
                className="absolute -translate-x-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-white border-2 border-black shadow"
                style={{ left: "15%", top: "78%" }}
              />
            </div>
          )}
        </div>
      </header>

      {/* XP / Notification Toast */}
      {toastMsg && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-40 px-4 py-1.5 rounded-full bg-accent text-accent-ink font-mono text-xs font-semibold shadow-lg pointer-events-none">
          {toastMsg}
        </div>
      )}

      {/* Horizon Endgame Guild Completion Banner */}
      {horizonReached && phase === "playing" && (
        <div
          className={`fixed z-20 max-w-xs bg-surface border border-line-strong rounded-2xl p-3.5 shadow-2xl space-y-2 ${
            isCompactLandscape ? "top-14 left-2.5" : "top-20 right-3 sm:top-52 sm:right-5"
          }`}
        >
          <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-emerald-400">
            <Sparkles className="w-3.5 h-3.5" /> Horizon Summit
          </span>
          <h3 className="font-display text-sm font-bold text-ink m-0">
            AI Engineer &amp; Developer Continues...
          </h3>
          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              onClick={handleExitWorld}
              className="px-3 py-1.5 rounded-lg bg-accent text-accent-ink text-[11px] font-semibold cursor-pointer"
            >
              Back to Portfolio
            </button>
            <a
              href={`mailto:${ContactData.email}`}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-line bg-canvas text-[11px] font-medium text-ink"
            >
              <Mail className="w-3 h-3" /> Email
            </a>
            <a
              href={`${process.env.PUBLIC_URL}${ProfileData.resume}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-line bg-canvas text-[11px] font-medium text-ink"
            >
              <FileText className="w-3 h-3" /> CV
            </a>
          </div>
        </div>
      )}

      {/* ================================================================
          MOBILE TILT CONFIRMATION PROMPT
         ================================================================ */}
      {phase === "tiltConfirm" && !webglError && (
        <div className="fixed inset-0 z-50 bg-black/70 p-4 flex items-center justify-center">
          <div className="w-full max-w-sm rounded-3xl bg-surface border border-line-strong p-6 text-center space-y-4 shadow-2xl">
            <div className="w-12 h-12 rounded-2xl bg-canvas border border-line mx-auto flex items-center justify-center text-ink">
              <RotateCw className="w-6 h-6" />
            </div>
            <h2 className="font-display text-2xl font-bold text-ink m-0">
              Tilt Screen to Explore
            </h2>
            <p className="text-sm text-ink-soft leading-relaxed m-0">
              World of Sanjay plays in widescreen 3D landscape on mobile. Confirm to rotate your view for gameplay.
            </p>
            <div className="flex flex-col gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => handleConfirmTilt(true)}
                className="w-full py-3 rounded-xl bg-accent text-accent-ink font-semibold text-sm hover:opacity-90 cursor-pointer"
              >
                Confirm Tilt &amp; Explore
              </button>
              <button
                type="button"
                onClick={() => handleConfirmTilt(false)}
                className="w-full py-2.5 rounded-xl border border-line-strong bg-canvas text-ink font-medium text-xs cursor-pointer"
              >
                Continue in Portrait
              </button>
              <button
                type="button"
                onClick={handleExitWorld}
                className="text-xs font-mono text-ink-soft hover:text-ink pt-1 cursor-pointer"
              >
                &larr; Exit to Portfolio
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================
          3D TITLE SCREEN OVERLAY
         ================================================================ */}
      {phase === "intro" && !webglError && (
        <div className="fixed inset-0 z-40 bg-black/55 p-3 sm:p-4 flex items-center justify-center">
          <div
            className={`w-full max-w-xl rounded-3xl bg-surface border border-line-strong text-center shadow-2xl ${
              isCompactLandscape ? "p-4 sm:p-5 space-y-2.5" : "p-7 sm:p-10 space-y-5"
            }`}
          >
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-canvas border border-line font-mono text-[10px] sm:text-[11px] uppercase tracking-widest text-ink-soft">
              <Gamepad2 className="w-3.5 h-3.5" /> 3D Third-Person Quest &middot; BotW Style
            </span>

            <h1
              className={`font-display font-bold tracking-tight text-ink m-0 ${
                isCompactLandscape ? "text-2xl sm:text-3xl" : "text-3xl sm:text-5xl"
              }`}
            >
              World of Sanjay
            </h1>

            <p
              className={`text-ink-soft leading-relaxed m-0 ${
                isCompactLandscape ? "text-xs max-w-md mx-auto" : "text-sm sm:text-base"
              }`}
            >
              Explore a cel-shaded 3D valley behind Sanjay—from{" "}
              <strong>Kumbakonam</strong> through <strong>Christ The King School</strong>,{" "}
              <strong>DSEC Perambalur</strong>, <strong>IBM SkillsBuild (AICTE)</strong>, and the{" "}
              <strong>Sortyx Ventures Beacon Tower</strong>.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => enterAdventure(false)}
                className="px-5 py-2.5 rounded-xl bg-accent text-accent-ink font-semibold text-xs sm:text-sm hover:opacity-90 cursor-pointer"
              >
                Enter Overworld
              </button>
              <button
                type="button"
                onClick={() => enterAdventure(true)}
                className="px-4 py-2.5 rounded-xl border border-line-strong bg-canvas text-ink font-medium text-xs sm:text-sm hover:opacity-85 cursor-pointer"
              >
                Auto-Cruise Tour
              </button>
            </div>

            {!isCompactLandscape && (
              <p className="font-mono text-[11px] text-ink-soft m-0">
                WASD / Arrows Move &middot; Drag or Q/E Orbit Camera &middot; Space Jump / Paraglide &middot; F Interact &middot; Shift Sprint
              </p>
            )}
          </div>
        </div>
      )}

      {/* ================================================================
          BOTTOM TOUCH THUMBSTICK + STAMINA RING + JUMP/GLIDE + REGION WARPS
         ================================================================ */}
      {phase === "playing" && !webglError && (
        <div
          className={`fixed z-30 flex flex-col pointer-events-none ${
            isCompactLandscape ? "bottom-2 inset-x-2.5 gap-1.5" : "bottom-3 inset-x-3 sm:bottom-5 sm:inset-x-5 gap-2.5"
          }`}
        >
          {/* Stamina Wheel + Contextual Interact Prompt */}
          <div className="flex items-center justify-center gap-3">
            {staminaUi < 100 && (
              <div className="w-8 h-8 rounded-full bg-surface/90 border border-line flex items-center justify-center shadow-lg">
                <svg viewBox="0 0 36 36" className="w-6 h-6 -rotate-90">
                  <circle cx="18" cy="18" r="14" fill="none" stroke="var(--line)" strokeWidth="4" />
                  <circle
                    cx="18"
                    cy="18"
                    r="14"
                    fill="none"
                    stroke="#34d399"
                    strokeWidth="4"
                    strokeDasharray={`${(staminaUi / 100) * 88} 88`}
                  />
                </svg>
              </div>
            )}

            {nearbyPrompt && (
              <button
                type="button"
                onClick={triggerNearbyInteract}
                className={`pointer-events-auto rounded-full bg-accent text-accent-ink font-semibold shadow-xl flex items-center gap-2 animate-bounce cursor-pointer ${
                  isCompactLandscape ? "px-3 py-1.5 text-[11px]" : "px-4 py-2 text-xs"
                }`}
              >
                <span className="px-1.5 py-0.5 rounded bg-canvas text-ink font-mono text-[10px]">
                  F
                </span>
                <span>{nearbyPrompt.label}</span>
              </button>
            )}
          </div>

          <div className="flex items-end justify-between gap-2">
            {/* Virtual 360deg Analog Thumbstick (True Multi-Touch Pointer Tracking) */}
            <div
              ref={stickBaseRef}
              onPointerDown={(e) => {
                e.stopPropagation();
                stickPointerIdRef.current = e.pointerId;
                try {
                  e.currentTarget.setPointerCapture(e.pointerId);
                } catch {
                  // Ignore unsupported capture
                }
                updateThumbstick(e.clientX, e.clientY);
              }}
              onPointerMove={(e) => {
                if (stickPointerIdRef.current !== e.pointerId) return;
                updateThumbstick(e.clientX, e.clientY);
              }}
              onPointerUp={(e) => {
                if (stickPointerIdRef.current !== e.pointerId) return;
                stickPointerIdRef.current = null;
                setStickKnob({ x: 0, y: 0 });
                joyVecRef.current = { x: 0, y: 0 };
              }}
              onPointerCancel={(e) => {
                if (stickPointerIdRef.current !== e.pointerId) return;
                stickPointerIdRef.current = null;
                setStickKnob({ x: 0, y: 0 });
                joyVecRef.current = { x: 0, y: 0 };
              }}
              aria-label="Movement thumbstick"
              className={`pointer-events-auto relative rounded-full bg-surface border border-line-strong flex items-center justify-center touch-none shadow-lg shrink-0 ${
                isCompactLandscape ? "w-16 h-16" : "w-24 h-24"
              }`}
            >
              <Compass className="w-3.5 h-3.5 text-ink-soft opacity-40" />
              <div
                className={`absolute rounded-full bg-accent text-accent-ink shadow-md pointer-events-none ${
                  isCompactLandscape ? "w-7 h-7" : "w-10 h-10"
                }`}
                style={{
                  transform: `translate(${stickKnob.x}px, ${stickKnob.y}px)`,
                }}
              />
            </div>

            {/* Region Fast-Travel Strip (Inline on Desktop & Compact Landscape) */}
            <div
              className={`pointer-events-auto items-center gap-1 bg-surface border border-line-strong rounded-2xl shadow-xl overflow-x-auto no-scrollbar ${
                isCompactLandscape ? "flex px-2 py-1 max-w-[60%]" : "hidden md:flex px-2.5 py-1.5 gap-1.5"
              }`}
            >
              {WorldBiomes.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => warpToPoint(b.x, b.z + 10.5, Math.PI * 0.9)}
                  className={`rounded-lg font-mono whitespace-nowrap transition-colors cursor-pointer ${
                    isCompactLandscape ? "px-2 py-0.5 text-[10px]" : "px-2.5 py-1 text-[11px]"
                  } ${
                    currentBiome.id === b.id
                      ? "bg-accent text-accent-ink font-semibold"
                      : "text-ink-soft hover:text-ink"
                  }`}
                >
                  0{b.index} {b.shortLabel}
                </button>
              ))}
            </div>

            {/* Action Buttons: Simultaneous Multi-Touch Sprint + Jump/Paraglider */}
            <div className="pointer-events-auto flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onPointerDown={(e) => {
                  e.stopPropagation();
                  e.preventDefault();
                  keysRef.current.shift = true;
                }}
                onPointerUp={(e) => {
                  e.stopPropagation();
                  keysRef.current.shift = false;
                }}
                onPointerCancel={() => (keysRef.current.shift = false)}
                onPointerLeave={() => (keysRef.current.shift = false)}
                aria-label="Sprint"
                className={`${
                  isCompactLandscape ? "w-9 h-9" : "w-11 h-11"
                } rounded-full bg-surface border border-line-strong flex items-center justify-center text-ink active:scale-95 shadow-lg cursor-pointer touch-none select-none`}
                title="Hold to Sprint (Shift)"
              >
                <Zap className="w-4 h-4" />
              </button>
              <button
                type="button"
                onPointerDown={(e) => {
                  e.stopPropagation();
                  e.preventDefault();
                  handleJumpOrGlide();
                }}
                onClick={(e) => {
                  // Fallback for keyboard Enter/Space accessibility activation
                  if (e.detail === 0) handleJumpOrGlide();
                }}
                aria-label="Jump or Paraglide"
                className={`${
                  isCompactLandscape ? "w-10 h-10" : "w-12 h-12"
                } rounded-full bg-accent text-accent-ink flex items-center justify-center active:scale-95 shadow-xl cursor-pointer touch-none select-none`}
                title="Jump / Paraglide (Space)"
              >
                <Wind className={isCompactLandscape ? "w-4 h-4" : "w-5 h-5"} />
              </button>
            </div>
          </div>

          {/* Mobile Portrait Compact Region Warps */}
          {!isCompactLandscape && (
            <div className="pointer-events-auto flex md:hidden items-center gap-1.5 overflow-x-auto no-scrollbar bg-surface border border-line-strong rounded-2xl px-2 py-1.5 shadow-xl">
              {WorldBiomes.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => warpToPoint(b.x, b.z + 10.5, Math.PI * 0.9)}
                  className={`px-2.5 py-1 rounded-lg font-mono text-[10px] whitespace-nowrap transition-colors cursor-pointer ${
                    currentBiome.id === b.id
                      ? "bg-accent text-accent-ink font-semibold"
                      : "text-ink-soft hover:text-ink"
                  }`}
                >
                  0{b.index} {b.shortLabel}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ================================================================
          INTERACTIVE RPG MODALS
         ================================================================ */}
      <AnimatePresence>
        {openNpc && !openProject && !openBoss && !showStats && (
          <NpcDialogueBox
            npc={openNpc.npc}
            biomeTitle={openNpc.biomeTitle}
            onClose={() => setOpenNpc(null)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {openProject && (
          <ProjectStationModal
            project={openProject}
            inspectedSet={inspectedProjects}
            onSelectProject={handleOpenProject}
            onWarpToProject={handleWarpToProject}
            onClose={() => setOpenProject(null)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {openBoss && (
          <BossChallengeModal
            boss={openBoss}
            defeated={defeatedBosses.has(openBoss.id)}
            onDefeat={handleDefeatBoss}
            onClose={() => setOpenBoss(null)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showStats && (
          <CharacterSheetModal
            level={level}
            xp={xp}
            shardsCount={collectedShards.size}
            totalShards={CollectibleShards.length}
            inspectedCount={inspectedProjects.size}
            defeatedBossIds={defeatedBosses}
            bossList={BossGuardians}
            onClose={() => setShowStats(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default WorldPage;
