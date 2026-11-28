/**
 * World of Sanjay — 3D Third-Person "Breath of the Wild" Valley Data
 * Open 320x320 valley (x, z in [-160, 160]) with deterministic terrain height,
 * winding stone trails, central river & bridge crossing, 6 Story Landmarks,
 * all 12 Project Shrines, 3 Boss Guardians, and 7 Collectible Relic Orbs.
 */

export const WORLD_HALF = 152;
export const WATER_LEVEL = -1.6;

export const WorldBiomes = [
  {
    id: "kumbakonam",
    index: 1,
    shortLabel: "Home",
    x: -95,
    z: 82,
    baseHeight: 1.4,
    era: "Origin Chapter",
    location: "Kumbakonam, Tamil Nadu",
    landmark: "Kumbakonam Courtyard",
    title: "Home — Where Curiosity Ignited",
    subtitle: "Late nights tinkering with logic back in Kumbakonam.",
    questHint: "Meet Origin Chronicler or inspect Shrines #11–#12, then follow the road East!",
    accent: "#f59e0b",
    buildingStyle: "home",
    npc: {
      name: "Origin Chronicler",
      role: "Kumbakonam Home",
      line: "Every production system began right here in Kumbakonam—taking apart logic and asking how machines see, predict, and automate.",
      choices: [
        {
          label: "Inspect early data shrines",
          reply: "Visit Shrines #12 (Customer Sales) and #11 (Music Recommender) glowing just outside the courtyard!",
        },
        {
          label: "Where leads the trail?",
          reply: "Follow the golden trail East toward Christ The King Matric Hr Sec School!",
        },
      ],
    },
  },
  {
    id: "school",
    index: 2,
    shortLabel: "School",
    x: -28,
    z: 82,
    baseHeight: 2.6,
    era: "10th & 12th Standard",
    location: "Christ The King Matric Hr Sec School",
    landmark: "School Bell Tower",
    title: "School — 10th & 12th Foundations",
    subtitle: "Mathematics, structured discipline, and computer science.",
    questHint: "Speak with Faculty Mentor, check Shrines #9–#10, then climb North!",
    accent: "#60a5fa",
    buildingStyle: "school",
    npc: {
      name: "Faculty Mentor",
      role: "10th & 12th Foundation",
      line: "Strong fundamentals in math, physics, and logic built the launchpad for neural architectures later on.",
      choices: [
        {
          label: "Connect math to ML",
          reply: "Linear algebra & statistics shaped early ML Shrines #10 (Loan Prediction) and #9 (CIFAR-10 Vision) nearby.",
        },
        {
          label: "North to Perambalur",
          reply: "Ascend the northern highland road into DSEC's AI Citadel!",
        },
      ],
    },
  },
  {
    id: "college",
    index: 3,
    shortLabel: "DSEC",
    x: -28,
    z: -32,
    baseHeight: 5.8,
    era: "2022 – 2026",
    location: "DSEC · Perambalur",
    landmark: "AI Citadel (B.Tech AI & DS)",
    title: "College — AI Citadel (B.Tech AI & DS)",
    subtitle: "8.2 CGPA · IJCREM XAI Paper · UIDAI Finalist · Google AI Day.",
    questHint: "Challenge Boss Black-Box Colossus on the River Bridge East of DSEC!",
    accent: "#a78bfa",
    buildingStyle: "college",
    npc: {
      name: "Research Archivist",
      role: "DSEC Perambalur · CGPA 8.2/10",
      line: "Inside this Citadel, Sanjay published an Explainable AI paper in IJCREM, reached the UIDAI National Finals, and pitched at Google AI Day!",
      choices: [
        {
          label: "Explore the 4 campus shrines",
          reply: "Shrines #3 (Aquifer Deep ML), #4 (AI Inspection), #7 (XAI), and #8 (SPICO) glow across the citadel hill!",
        },
        {
          label: "Cross the River Bridge",
          reply: "Head East over the stone bridge and defeat Black-Box Colossus using SHAP Explainability!",
        },
      ],
    },
  },
  {
    id: "ibm",
    index: 4,
    shortLabel: "IBM",
    x: 68,
    z: -32,
    baseHeight: 5.4,
    era: "Jun 2025 – Jul 2025",
    location: "IBM SkillsBuild · AICTE Virtual",
    landmark: "Virtual Cloud Sanctuary",
    title: "Virtual Arena — IBM SkillsBuild (AICTE)",
    subtitle: "Remote engineering: EDA, tuning & Full-Stack systems.",
    questHint: "Visit Shrines #5–#6, defeat Overfit Hydra Southward, and reach Chennai!",
    accent: "#38bdf8",
    buildingStyle: "ibm",
    npc: {
      name: "Pipeline Architect",
      role: "AICTE Virtual Internship",
      line: "Across the bridge stands the IBM Virtual Lab—where Python ML pipelines, EDA, and hyperparameter tuning met real benchmarks.",
      choices: [
        {
          label: "Inspect Full-Stack builds",
          reply: "Payroll Automation (#5) and CRM Connect (#6) sit beside the cloud sanctuary.",
        },
        {
          label: "March South to Sortyx",
          reply: "Follow the South path past Overfit Hydra to reach Sortyx Ventures in Chennai!",
        },
      ],
    },
  },
  {
    id: "sortyx",
    index: 5,
    shortLabel: "Sortyx",
    x: 68,
    z: 68,
    baseHeight: 4.5,
    era: "Mar 2026 – Sep 2026",
    location: "Sortyx Ventures · Chennai",
    landmark: "Sortyx Sheikah Beacon Tower",
    title: "Production Spire — Sortyx Ventures",
    subtitle: "AI Engineer Offer · YOLO Vision, Jetson Nano, AWS & Agents.",
    questHint: "Inspect Flagships #1–#2, defeat Latency Leviathan, and soar to Open Horizon!",
    accent: "#34d399",
    buildingStyle: "sortyx",
    npc: {
      name: "Edge Vision Lead",
      role: "AI Engineer Offer Unlocked",
      line: "From AI Engineer Intern to full AI Engineer in Chennai—deploying YOLO/OpenCV on Jetson Nano, AWS IoT telemetry, and autonomous LLM pipelines!",
      choices: [
        {
          label: "Check Flagship Shrines",
          reply: "Shrine #1 (Intelligence & Monitoring Platform) and Shrine #2 (Grant Applier AI) await beside the tower!",
        },
        {
          label: "Ascend to Open Horizon",
          reply: "Defeat Latency Leviathan on the East ridge and paraglide toward the Open Horizon cliff!",
        },
      ],
    },
  },
  {
    id: "horizon",
    index: 6,
    shortLabel: "Horizon",
    x: 122,
    z: 14,
    baseHeight: 8.6,
    era: "Present & Beyond",
    location: "Open Horizon Sanctuary",
    landmark: "Horizon Summit Arch",
    title: "Horizon — The Journey Continues...",
    subtitle: "AI Engineer & Full-Stack Builder ready for the next quest.",
    questHint: "Overlook unlocked! Connect via Email, Resume PDF, or glide across the valley.",
    accent: "#f43f5e",
    buildingStyle: "horizon",
    npc: {
      name: "Guild Master Compass",
      role: "Ongoing Chapter",
      line: "From Kumbakonam curiosity to production AI—Sanjay continues crafting Vision, LLMs, SaaS & Full-Stack platforms. Ready to build together?",
      choices: [
        {
          label: "Check Stats & Badges",
          reply: "Open Stats [C] anytime to review skill mastery, relics, Email, and Resume PDF!",
        },
        {
          label: "Leap & Paraglide!",
          reply: "Jump off the Horizon cliff and press Space mid-air to paraglide back across the valley!",
        },
      ],
    },
  },
];

// Stone trail segments connecting every region across the 3D terrain
export const RoadSegments = [
  { x1: -95, z1: 82, x2: -28, z2: 82 }, // Home -> School
  { x1: -28, z1: 82, x2: -28, z2: -32 }, // School -> DSEC
  { x1: -28, z1: -32, x2: 68, z2: -32 }, // DSEC -> Bridge -> IBM
  { x1: 68, z1: -32, x2: 68, z2: 68 }, // IBM -> Sortyx
  { x1: 68, z1: 68, x2: 122, z2: 14 }, // Sortyx -> Horizon Summit
];

export const RiverSpec = {
  zCrossBridge: -32,
  bridgeHalfW: 5.5,
  getRiverCenterX: (z) => 18 + Math.sin(z * 0.035) * 7,
  riverHalfWidth: 11,
};

export function distPointToSegment(px, pz, x1, z1, x2, z2) {
  const vx = x2 - x1;
  const vz = z2 - z1;
  const wx = px - x1;
  const wz = pz - z1;
  const c1 = vx * wx + vz * wz;
  if (c1 <= 0) return { dist: Math.hypot(px - x1, pz - z1), t: 0 };
  const c2 = vx * vx + vz * vz;
  if (c2 <= c1) return { dist: Math.hypot(px - x2, pz - z2), t: 1 };
  const t = c1 / c2;
  const projX = x1 + t * vx;
  const projZ = z1 + t * vz;
  return { dist: Math.hypot(px - projX, pz - projZ), t };
}

function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * Deterministic 3D Valley Heightmap:
 * Combines rolling Hyrule-like hills, smoothed trails, flat biome plazas,
 * and a sunken river valley crossed at the central stone bridge.
 */
export function getTerrainHeight(x, z) {
  // Base organic hill waves
  let h =
    Math.sin(x * 0.032) * Math.cos(z * 0.032) * 3.8 +
    Math.sin(x * 0.075 + 1.2) * Math.sin(z * 0.068) * 1.4;

  // Gentle rise on outer mountain rim to naturally frame the valley
  const edgeDist = Math.max(Math.abs(x), Math.abs(z));
  if (edgeDist > 125) {
    h += smoothstep(125, 160, edgeDist) * 14;
  }

  // Blend smoothly toward each biome plaza's target height
  for (const b of WorldBiomes) {
    const d = Math.hypot(x - b.x, z - b.z);
    if (d < 26) {
      const flatten = 1 - smoothstep(11, 26, d);
      h = h * (1 - flatten) + b.baseHeight * flatten;
    }
  }

  // Smooth elevation along interconnecting trails
  for (let i = 0; i < RoadSegments.length; i++) {
    const seg = RoadSegments[i];
    const bStart = WorldBiomes[i];
    const bEnd = WorldBiomes[i + 1];
    const { dist, t } = distPointToSegment(x, z, seg.x1, seg.z1, seg.x2, seg.z2);
    if (dist < 10) {
      const roadH = bStart.baseHeight * (1 - t) + bEnd.baseHeight * t;
      const blend = 1 - smoothstep(3.5, 10, dist);
      h = h * (1 - blend) + roadH * blend;
    }
  }

  // Carve central winding river channel below WATER_LEVEL
  const riverX = RiverSpec.getRiverCenterX(z);
  const dRiver = Math.abs(x - riverX);
  if (dRiver < RiverSpec.riverHalfWidth + 6) {
    const riverBlend = 1 - smoothstep(RiverSpec.riverHalfWidth - 2, RiverSpec.riverHalfWidth + 6, dRiver);
    h = h * (1 - riverBlend) + -4.2 * riverBlend;
  }

  return h;
}

/**
 * Walkable ground surface height accounting for the raised Bridge deck over the river!
 */
export function getWalkableHeight(x, z) {
  const terrainH = getTerrainHeight(x, z);
  // Check arched stone bridge spanning across the river along z = RiverSpec.zCrossBridge
  const bridgeCenterX = RiverSpec.getRiverCenterX(RiverSpec.zCrossBridge);
  if (
    Math.abs(z - RiverSpec.zCrossBridge) <= RiverSpec.bridgeHalfW &&
    Math.abs(x - bridgeCenterX) <= 17
  ) {
    const normX = (x - bridgeCenterX) / 17;
    const archH = 5.6 + (1 - normX * normX) * 1.4;
    return Math.max(terrainH, archH);
  }
  return terrainH;
}

export function getRoadFactor(x, z) {
  let minD = 999;
  for (const seg of RoadSegments) {
    const { dist } = distPointToSegment(x, z, seg.x1, seg.z1, seg.x2, seg.z2);
    if (dist < minD) minD = dist;
  }
  return 1 - smoothstep(2.4, 5.2, minD);
}

// All 12 Project Shrines distributed across the 3D terrain around their biomes
export const ProjectWorldSpots = [
  { projectId: "12", biomeId: "kumbakonam", x: -72, z: 66 },
  { projectId: "11", biomeId: "kumbakonam", x: -64, z: 100 },
  { projectId: "10", biomeId: "school", x: -12, z: 68 },
  { projectId: "9", biomeId: "school", x: -45, z: 46 },
  { projectId: "7", biomeId: "college", x: -48, z: -18 },
  { projectId: "8", biomeId: "college", x: -10, z: -12 },
  { projectId: "3", biomeId: "college", x: -10, z: -50 },
  { projectId: "4", biomeId: "college", x: -46, z: -48 },
  { projectId: "5", biomeId: "ibm", x: 52, z: -12 },
  { projectId: "6", biomeId: "ibm", x: 86, z: -14 },
  { projectId: "1", biomeId: "sortyx", x: 50, z: 54 },
  { projectId: "2", biomeId: "sortyx", x: 86, z: 54 },
];

// 3 3D Boss Guardians blocking key story crossings
export const BossGuardians = [
  {
    id: "boss-blackbox",
    biomeId: "college",
    x: 18,
    z: -32, // Right on the arched river bridge!
    name: "Black-Box Colossus",
    level: 24,
    rewardTitle: "Relic: SHAP Clarity Lens",
    xpReward: 150,
    challengeType: "choice",
    lore: "A dense neural monolith guards the Central River Bridge! Deploy the Explainable AI breakthrough from Sanjay's IJCREM research.",
    prompt: "Which architecture makes automated grading predictions transparent and auditable?",
    options: [
      { id: "a", label: "Hide validation accuracy metrics", correct: false, hint: "Concealing scores lowers trust." },
      { id: "b", label: "Integrate SHAP (SHapley Additive exPlanations)", correct: true, hint: "Verified IJCREM paper approach!" },
      { id: "c", label: "Increase batch size infinitely", correct: false, hint: "Batch size doesn't explain feature attribution." },
    ],
  },
  {
    id: "boss-overfit",
    biomeId: "ibm",
    x: 68,
    z: 18, // Mid-trail between IBM Sanctuary and Sortyx Tower!
    name: "Overfit Hydra",
    level: 32,
    rewardTitle: "Relic: Cross-Val Crown",
    xpReward: 175,
    challengeType: "slider",
    lore: "The sales model memorizes training patterns along the Cloud Highway! Tune K-Fold Validation Generalization into 75%–85%.",
    prompt: "Align K-Fold Validation Confidence between 75% and 85% to defeat variance:",
    min: 10,
    max: 100,
    targetMin: 75,
    targetMax: 85,
    unit: "% Validation Generalization",
  },
  {
    id: "boss-latency",
    biomeId: "sortyx",
    x: 96,
    z: 42, // Guarding the climb toward Horizon Overlook!
    name: "Latency Leviathan",
    level: 45,
    rewardTitle: "Relic: Jetson Edge Core",
    xpReward: 225,
    challengeType: "choice",
    lore: "Real-time camera frames bottleneck before the Horizon Peak! Trigger Sanjay's Sortyx Ventures production breakthrough.",
    prompt: "Select the edge deployment strategy that achieves real-time camera & AWS telemetry:",
    options: [
      { id: "a", label: "Uncompressed raw video upload over slow polling", correct: false, hint: "Creates huge bandwidth bottlenecks." },
      { id: "b", label: "YOLO / OpenCV inference on NVIDIA Jetson Nano + telemetry sync", correct: true, hint: "Real-time edge processing!" },
      { id: "c", label: "Run CPU-only single-threaded loops weekly", correct: false, hint: "Fails real-time detection requirements." },
    ],
  },
];

// 7 Floating Relic Orbs scattered along scenic peaks and trails
export const CollectibleShards = [
  { id: "s1", x: -58, z: 82, label: "Kumbakonam Logic Spark", xp: 35 },
  { id: "s2", x: -28, z: 32, label: "10th & 12th Discipline Crest", xp: 35 },
  { id: "s3", x: -28, z: -2, label: "DSEC AI & DS Emblem", xp: 40 },
  { id: "s4", x: 38, z: -32, label: "UIDAI National Finalist Shard", xp: 45 },
  { id: "s5", x: 68, z: -2, label: "AICTE x IBM Tuning Core", xp: 40 },
  { id: "s6", x: 68, z: 42, label: "Sortyx AI Engineer Seal", xp: 50 },
  { id: "s7", x: 108, z: 28, label: "Google AI Day Torch", xp: 50 },
];

export const PlayerRpgProfile = {
  classTitle: "AI Engineer & Full-Stack Builder",
  stats: [
    { label: "Computer Vision & Edge", value: 94 },
    { label: "Deep Learning & XAI", value: 91 },
    { label: "LLMs & Agent Workflows", value: 90 },
    { label: "Full-Stack & Cloud IoT", value: 88 },
  ],
};
