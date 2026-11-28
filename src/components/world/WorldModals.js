import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  X,
  ArrowUpRight,
  Github,
  ShieldAlert,
  Sparkles,
  Award,
  CheckCircle2,
  Compass,
  FolderGit2,
  User,
  FileText,
  Mail,
} from "lucide-react";
import ProjectsData from "../../data/projects";
import AchievementsData from "../../data/achievements";
import ProfileData from "../../data/profile";
import ContactData from "../../data/contact";
import { PlayerRpgProfile, ProjectWorldSpots } from "../../data/worldChapters";
import { EDITORIAL_EASE } from "../motion/MotionPrimitives";

/**
 * Inspector Modal for any of the 12 portfolio projects with quick switcher tabs
 */
export const ProjectStationModal = ({
  project,
  inspectedSet,
  onSelectProject,
  onWarpToProject,
  onClose,
}) => {
  const [filterCat, setFilterCat] = useState("All");
  if (!project) return null;

  const categories = ["All", "AI & IoT", "AI & Automation", "AI & Data Science", "AI & ML", "Full-Stack"];
  const visibleProjects =
    filterCat === "All"
      ? ProjectsData
      : ProjectsData.filter((p) => p.category === filterCat);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-black/75 p-3 sm:p-6 flex items-center justify-center"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 12, scale: 0.97 }}
        transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-4xl max-h-[92%] rounded-3xl bg-surface border border-line-strong text-ink shadow-2xl overflow-hidden flex flex-col"
      >
        {/* Top Bar */}
        <div className="px-5 py-4 border-b border-line flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <FolderGit2 className="w-4 h-4 text-ink-soft shrink-0" />
            <span className="font-mono text-xs uppercase tracking-widest text-ink-soft truncate">
              Project Artifact Codex ({inspectedSet.size}/{ProjectsData.length} Discovered)
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close project inspector"
            className="w-8 h-8 rounded-full border border-line bg-canvas flex items-center justify-center text-ink hover:opacity-80 shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 overflow-y-auto flex-1">
          {/* Left: Selected Project Showcase */}
          <div className="lg:col-span-7 p-5 sm:p-7 space-y-5 border-b lg:border-b-0 lg:border-r border-line">
            <div className="rounded-2xl overflow-hidden border border-line bg-canvas aspect-video">
              <img
                src={project.image}
                alt={project.name}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="px-2.5 py-1 rounded-full bg-surface-strong border border-line font-mono text-[11px] uppercase tracking-wider text-ink">
                  {project.category}
                </span>
                <span className="font-mono text-xs text-ink-soft">
                  Station #{project.id}
                </span>
              </div>

              <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-ink m-0">
                {project.name}
              </h3>

              <p className="text-sm sm:text-base text-ink-soft leading-relaxed m-0">
                {project.description}
              </p>

              {/* Stack Icons */}
              {project.icons && (
                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  {project.icons.map((IconComp, idx) => (
                    <span
                      key={idx}
                      className="w-8 h-8 rounded-lg bg-canvas border border-line flex items-center justify-center text-base text-ink"
                    >
                      <IconComp />
                    </span>
                  ))}
                </div>
              )}

              {/* Actions */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                {project.github && project.github !== "#" && (
                  <a
                    href={project.github}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-accent text-accent-ink text-xs font-semibold hover:opacity-90"
                  >
                    <Github className="w-4 h-4" />
                    <span>GitHub Repository</span>
                  </a>
                )}
                {project.demo && project.demo !== "#" && (
                  <a
                    href={project.demo}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-line-strong bg-canvas text-ink text-xs font-semibold hover:opacity-85"
                  >
                    <span>Live Deployment</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </a>
                )}
                {onWarpToProject && (
                  <button
                    type="button"
                    onClick={() => onWarpToProject(project.id)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg border border-line bg-surface-strong text-ink text-xs font-mono hover:border-line-strong cursor-pointer"
                  >
                    <Compass className="w-3.5 h-3.5" />
                    <span>Warp Hero Here</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Right: Interactive All-12 Project Codex Switcher */}
          <div className="lg:col-span-5 p-4 sm:p-5 bg-canvas/50 flex flex-col gap-3">
            <div className="flex flex-wrap gap-1.5">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setFilterCat(cat)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-mono transition-colors cursor-pointer ${
                    filterCat === cat
                      ? "bg-accent text-accent-ink font-semibold"
                      : "bg-surface border border-line text-ink-soft hover:text-ink"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="space-y-1.5 overflow-y-auto max-h-[380px] pr-1">
              {visibleProjects.map((item) => {
                const selected = item.id === project.id;
                const spot = ProjectWorldSpots.find((s) => s.projectId === item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectProject(item)}
                    className={`w-full text-left px-3 py-2.5 rounded-xl border transition-colors flex items-center justify-between gap-2 cursor-pointer ${
                      selected
                        ? "bg-surface-strong border-line-strong text-ink"
                        : "bg-surface/60 border-line text-ink-soft hover:text-ink"
                    }`}
                  >
                    <div className="min-w-0">
                      <span className="block font-semibold text-xs sm:text-sm truncate text-ink">
                        {item.name}
                      </span>
                      <span className="font-mono text-[10px] uppercase tracking-wider text-ink-soft">
                        {item.category} &middot; {spot?.biomeId || "world"}
                      </span>
                    </div>
                    {inspectedSet.has(item.id) && (
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

/**
 * Interactive Boss Guardian Arena Modal (Choice + Slider Mini-Challenges)
 */
export const BossChallengeModal = ({ boss, defeated, onDefeat, onClose }) => {
  const [sliderVal, setSliderVal] = useState(42);
  const [feedback, setFeedback] = useState("");
  const [bossHp, setBossHp] = useState(defeated ? 0 : 100);

  if (!boss) return null;

  const handleOptionPick = (opt) => {
    if (opt.correct) {
      setBossHp(0);
      setFeedback(`Critical Hit! ${opt.hint}`);
      setTimeout(() => onDefeat(boss), 550);
    } else {
      setFeedback(`Not effective — ${opt.hint}`);
    }
  };

  const handleSliderDeploy = () => {
    if (sliderVal >= boss.targetMin && sliderVal <= boss.targetMax) {
      setBossHp(0);
      setFeedback("Perfect generalization sweet-spot! Variance neutralized!");
      setTimeout(() => onDefeat(boss), 550);
    } else if (sliderVal < boss.targetMin) {
      setFeedback("Too low — high bias / underfitting! Push higher into 75%–85%.");
    } else {
      setFeedback("Too rigid / overfitting leak! Dial back into 75%–85%.");
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-black/80 p-4 flex items-center justify-center"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.94 }}
        transition={{ duration: 0.26, ease: EDITORIAL_EASE }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg max-h-[92%] overflow-y-auto rounded-3xl bg-surface border border-line-strong text-ink p-6 sm:p-8 shadow-2xl space-y-5"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-widest text-rose-400">
              <ShieldAlert className="w-3.5 h-3.5" />
              Boss Guardian &middot; LV.{boss.level}
            </span>
            <h3 className="font-display text-2xl sm:text-3xl font-bold mt-1 text-ink">
              {boss.name}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close boss encounter"
            className="w-8 h-8 rounded-full border border-line bg-canvas flex items-center justify-center text-ink cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Boss HP Bar */}
        <div className="space-y-1.5">
          <div className="flex justify-between font-mono text-[11px] text-ink-soft">
            <span>GUARDIAN HP</span>
            <span>{bossHp} / 100</span>
          </div>
          <div className="h-2.5 rounded-full bg-canvas border border-line overflow-hidden">
            <div
              className="h-full bg-rose-500 transition-all duration-300"
              style={{ width: `${bossHp}%` }}
            />
          </div>
        </div>

        <p className="text-sm text-ink-soft leading-relaxed m-0">{boss.lore}</p>

        <div className="p-4 rounded-2xl bg-canvas border border-line space-y-3">
          <p className="text-xs sm:text-sm font-semibold text-ink m-0">
            {boss.prompt}
          </p>

          {boss.challengeType === "choice" ? (
            <div className="space-y-2">
              {boss.options.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleOptionPick(opt)}
                  className="w-full text-left px-3.5 py-2.5 rounded-xl border border-line bg-surface hover:border-line-strong text-xs sm:text-sm font-medium text-ink transition-colors cursor-pointer"
                >
                  {opt.label}
                </button>
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex justify-between font-mono text-xs text-ink">
                <span>{sliderVal}{boss.unit}</span>
                <span className="text-ink-soft">Target: {boss.targetMin}–{boss.targetMax}%</span>
              </div>
              <input
                type="range"
                min={boss.min}
                max={boss.max}
                value={sliderVal}
                onChange={(e) => setSliderVal(Number(e.target.value))}
                className="w-full accent-emerald-400 cursor-pointer"
              />
              <button
                type="button"
                onClick={handleSliderDeploy}
                className="w-full py-2.5 rounded-xl bg-accent text-accent-ink text-xs font-semibold hover:opacity-90 cursor-pointer"
              >
                Deploy Tuned Pipeline
              </button>
            </div>
          )}

          {feedback && (
            <p className="font-mono text-xs text-emerald-400 m-0 pt-1">
              {feedback}
            </p>
          )}
        </div>

        <div className="flex items-center justify-between font-mono text-xs text-ink-soft pt-1">
          <span>{boss.rewardTitle}</span>
          <span>+{boss.xpReward} XP</span>
        </div>
      </motion.div>
    </motion.div>
  );
};

/**
 * Character Sheet, RPG Stats, Relics & Credentials Modal
 */
export const CharacterSheetModal = ({
  level,
  xp,
  shardsCount,
  totalShards,
  inspectedCount,
  defeatedBossIds,
  bossList,
  onClose,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-black/75 p-4 flex items-center justify-center"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 12 }}
        transition={{ duration: 0.25, ease: EDITORIAL_EASE }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[90%] overflow-y-auto rounded-3xl bg-surface border border-line-strong text-ink p-6 sm:p-8 shadow-2xl space-y-6"
      >
        <div className="flex items-center justify-between gap-4 border-b border-line pb-4">
          <div className="flex items-center gap-3">
            <img
              src={ProfileData.img}
              alt={ProfileData.name}
              className="w-12 h-12 rounded-xl object-cover border border-line"
            />
            <div>
              <span className="font-mono text-[11px] uppercase tracking-widest text-ink-soft">
                Lv.{level} &middot; {xp} XP
              </span>
              <h3 className="font-display text-xl font-bold text-ink m-0">
                {ProfileData.name}
              </h3>
              <span className="font-mono text-xs text-ink-soft">
                {PlayerRpgProfile.classTitle}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close character sheet"
            className="w-8 h-8 rounded-full border border-line bg-canvas flex items-center justify-center text-ink cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Stat Bars */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {PlayerRpgProfile.stats.map((st) => (
            <div key={st.label} className="p-3.5 rounded-2xl bg-canvas border border-line space-y-2">
              <div className="flex justify-between font-mono text-xs">
                <span className="text-ink">{st.label}</span>
                <span className="text-ink-soft">{st.value}</span>
              </div>
              <div className="h-1.5 rounded-full bg-surface-strong overflow-hidden">
                <div className="h-full bg-ink" style={{ width: `${st.value}%` }} />
              </div>
            </div>
          ))}
        </div>

        {/* Progress Counters & Relics */}
        <div className="grid grid-cols-3 gap-3 text-center">
          <div className="p-3 rounded-2xl bg-canvas border border-line">
            <span className="block font-display text-xl font-bold text-ink">{shardsCount}/{totalShards}</span>
            <span className="font-mono text-[10px] uppercase text-ink-soft">Lore Shards</span>
          </div>
          <div className="p-3 rounded-2xl bg-canvas border border-line">
            <span className="block font-display text-xl font-bold text-ink">{inspectedCount}/{ProjectsData.length}</span>
            <span className="font-mono text-[10px] uppercase text-ink-soft">Projects</span>
          </div>
          <div className="p-3 rounded-2xl bg-canvas border border-line">
            <span className="block font-display text-xl font-bold text-ink">{defeatedBossIds.size}/{bossList.length}</span>
            <span className="font-mono text-[10px] uppercase text-ink-soft">Bosses Cleared</span>
          </div>
        </div>

        {/* Honors & Credentials */}
        <div className="space-y-2.5">
          <span className="font-mono text-xs uppercase tracking-widest text-ink-soft flex items-center gap-1.5">
            <Award className="w-3.5 h-3.5" /> Verified Badges &amp; Relics
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {AchievementsData.map((ach) => (
              <div key={ach.id} className="p-3 rounded-xl bg-canvas border border-line">
                <span className="font-mono text-[10px] uppercase text-ink-soft block">{ach.badge}</span>
                <span className="text-xs font-semibold text-ink block mt-0.5">{ach.title}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Direct Guild Links */}
        <div className="pt-3 border-t border-line flex flex-wrap items-center justify-between gap-3">
          <a
            href={`mailto:${ContactData.email}`}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-accent text-accent-ink text-xs font-semibold"
          >
            <Mail className="w-3.5 h-3.5" />
            <span>Contact Sanjay</span>
          </a>
          <a
            href={`${process.env.PUBLIC_URL}${ProfileData.resume}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-line-strong bg-canvas text-ink text-xs font-semibold"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Resume PDF</span>
          </a>
        </div>
      </motion.div>
    </motion.div>
  );
};

/**
 * NPC Dialogue Popup Box
 */
export const NpcDialogueBox = ({ npc, biomeTitle, onClose }) => {
  const [replyText, setReplyText] = useState("");
  if (!npc) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 10 }}
      className="fixed inset-x-0 bottom-20 sm:bottom-24 z-40 px-4 pointer-events-none flex justify-center"
    >
      <div className="pointer-events-auto w-full max-w-2xl rounded-2xl bg-surface border border-line-strong p-5 shadow-2xl space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-lg bg-accent text-accent-ink flex items-center justify-center shrink-0">
              <User className="w-4 h-4" />
            </span>
            <div>
              <span className="font-mono text-[10px] uppercase tracking-widest text-ink-soft block">
                {biomeTitle} &middot; {npc.role}
              </span>
              <h4 className="font-display text-base font-bold text-ink m-0">
                {npc.name}
              </h4>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close NPC dialogue"
            className="w-7 h-7 rounded-full border border-line bg-canvas flex items-center justify-center text-ink cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        <p className="text-xs sm:text-sm text-ink leading-relaxed m-0">
          {replyText || npc.line}
        </p>

        <div className="flex flex-wrap gap-2 pt-1">
          {npc.choices.map((c, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setReplyText(c.reply)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-canvas border border-line hover:border-line-strong text-xs font-medium text-ink cursor-pointer"
            >
              <Sparkles className="w-3 h-3 text-amber-400" />
              <span>{c.label}</span>
            </button>
          ))}
        </div>
      </div>
    </motion.div>
  );
};
