# Sanjay Krishnan S — AI Engineer & Developer Portfolio

Personal portfolio website for **Sanjay Krishnan S**, redesigned around a warm stone / warm charcoal editorial aesthetic, GPU-composited motion, responsive mobile swipe interactions, and an interactive **3D Third-Person RPG ("World of Sanjay")** at `/world`.

Live URL: [https://sanjaykrishnan.vercel.app/](https://sanjaykrishnan.vercel.app/)

---

## Key Features

### Main Portfolio (`/`)
- **Intro Curtain & Masked Typography**: Monospace preloader (`000` → `100`) leading into the `< AI ENGINEER & DEVELOPER />` hero heading with opposite horizontal scroll parallax and full-width cursor-illuminated code tapestry (`IntroCurtain.js`, `HeroAboutSection.js`, `CodeGlyphBackground.js`).
- **3D Travelling Portrait**: Pre-baked monochrome portrait that flips cleanly (`rotateY 0 → 180deg`) from Hero into the Biography section on GPU transforms (`PortraitJourney.js`).
- **Radial View Transition Theme Toggle**: Warm Charcoal Dark (`#171716`) ↔ Warm Stone Light (`#f7f4f0`) circular expanding transition anchored to the theme toggle button (`Navbar.js`), paired with a full-height navigation drawer with gravity-drop close animation.
- **Tech Stack Mosaic & Mobile Tab Switcher**: Organized domain skill tiles covering AI/ML, Full-Stack development, Cloud/Databases, and Edge/IoT (`Skills.js`).
- **Featured Projects (12 Builds)**: Folder-styled cards with category filters, inline spotlight expansion (no popups), and a drag-swipeable folder deck on mobile (`Projects.js`).
- **Interactive Freelance & Services Stage (8 Tracks)**: Numbered capability index with live hover-synced preview folio stage expanding cleanly on selection (`Services.js`).
- **Scroll-Driven Experience & Academic Roadmap**: Career roles (`Sortyx Ventures`, `IBM SkillsBuild AICTE`) unified with Education (`B.Tech AI & Data Science`), traced by a live scroll-synced feathered bow arrow along the desktop Bezier curve and mobile vertical rail (`Experience.js`).
- **Achievements, Publications & Certifications**: Inline expandable honors (`IJCREM XAI Publication`, `UIDAI National Finalist`, `Google AI Day`) and compact verified credentials (`Achievements.js`).
- **Multi-Gateway Contact Form**: Submissions via Web3Forms with FormSubmit AJAX and direct Email / Gmail / WhatsApp fallbacks (`Contact.js`), plus direct Resume PDF download (`/Sanjay_Krishnan_S.pdf`).

### World of Sanjay — 3D Third-Person RPG (`/world`)
Code-split via `React.lazy` so Three.js loads only when visiting `/world` (`WorldPage.js`, `sceneBuilders.js`, `WorldModals.js`, `worldChapters.js`).
- **Cel-Shaded 3D Open Valley**: Styled with `three` (`MeshToonMaterial` + quantized gradient maps), rolling terrain hills, river bridge crossing, and daylight/twilight sync.
- **6 Life-Story Regions**: *Kumbakonam (Origin)* → *Christ The King Matric Hr Sec School (10th & 12th)* → *DSEC Perambalur (B.Tech AI & DS)* → *IBM SkillsBuild (AICTE Virtual)* → *Sortyx Ventures (Chennai AI Engineer Offer)* → *Open Horizon Overlook*.
- **Third-Person Controls & Traversal**:
  - **Move**: `W/A/S/D` or Arrow keys (Desktop) / Virtual 360° Thumbstick (Mobile).
  - **Orbit Camera**: Drag mouse/touch or `Q` / `E`.
  - **Sprint & Paraglide**: Hold `Shift` to sprint; press `Space` to jump and press `Space` again mid-air to deploy the paraglider with a radial stamina ring.
  - **Interact**: Press `F` / `Enter` near NPCs, **all 12 Project Shrines**, or **3 Boss Guardians** (*Black-Box Colossus*, *Overfit Hydra*, *Latency Leviathan*) with interactive mini-challenges.
  - **Mobile Landscape Mode**: Attempts native fullscreen landscape orientation lock on mobile and provides a 90° rotated widescreen stage fallback.

---

## Tech Stack

- **Framework**: React 18 (`react-scripts` 5)
- **Routing**: `react-router-dom` v6
- **Animations**: `framer-motion`
- **3D Engine (`/world`)**: `three` (lazy-loaded WebGL canvas)
- **Styling & Icons**: Tailwind CSS, `lucide-react`, `react-icons`
- **Notifications & Contact**: `react-toastify`, Web3Forms / FormSubmit

---

## Project Structure

```text
src/
├── App.js                        # Root router, IntroCurtain & ToastContainer
├── index.css                     # Editorial dark/light tokens, radial transitions & folder styles
├── components/
│   ├── CodeGlyphBackground.js    # Edge-to-edge code canvas with cursor illumination
│   ├── HeroAboutSection.js       # Hero composition & Biography section
│   ├── IntroCurtain.js           # Telemetry preloader curtain
│   ├── Navbar.js                 # Floating header pill, theme toggle & gravity menu drawer
│   ├── PortraitJourney.js        # GPU-composited portrait flight & hero scroll split
│   ├── Skills.js                 # Tech stack mosaic & mobile domain switcher
│   ├── Projects.js               # 12 featured projects & mobile swipe deck
│   ├── Services.js               # 8 freelance capability tracks & interactive preview stage
│   ├── Experience.js             # Timeline with scroll-driven desktop/mobile arrows
│   ├── Achievements.js           # Publications, hackathons & certifications
│   ├── Contact.js                # Multi-fallback contact form
│   ├── Footer.js                 # Editorial footer & back-to-top
│   ├── motion/MotionPrimitives.js
│   └── world/
│       ├── sceneBuilders.js      # Three.js toon terrain, avatar, landmarks, shrines & bosses
│       └── WorldModals.js        # All-12 Project Codex, Boss Arenas, NPCs & Character Sheet
├── data/                         # Portfolio content sources (profile, projects, experience, etc.)
└── pages/
    ├── HomePage.js               # Main single-page portfolio layout
    └── WorldPage.js              # Lazy-loaded 3D Third-Person RPG experience
```

---

## Local Development

```bash
# Install dependencies
npm install

# Start development server at http://localhost:3000
npm start

# Build production bundle to build/
npm run build
```

---

## Deployment (Vercel)

Includes `vercel.json` SPA rewrites (`"/(.*)" -> "/index.html"`) so direct links and refreshes on `/world` resolve cleanly.

```bash
# Auto-deploy via GitHub main branch
git add .
git commit -m "Update portfolio"
git push origin main
```

Or deploy directly using Vercel CLI:

```bash
npx vercel --prod
```
