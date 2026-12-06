# 🛺 Auto Rickshaw Rush — 3D Arcade Racing Game

A fast-paced 3D Indian street arcade racing game built with **React**, **Vite**, and **Three.js**. Race classic yellow-and-green Indian auto-rickshaws (plus unlockable **Bull Cart Rush Turbo** and **3D Pro** vehicles) through bustling Indian cities, expressways, deserts, neon night circuits, and coastal bridges.

---

## ✨ Features

- **5 Distinct Indian Racing Tracks**
  - **Mumbai City Streets** — Daytime bazaar, Sea-Link flyover & heavy traffic
  - **Delhi Expressway** — Golden sunset highway, metro tunnel & speed traps
  - **Jaipur Desert Road** — Pink City heritage arches & sharp desert hairpins
  - **Bengaluru Night Circuit** — Neon tech towers, streetlights & headlights
  - **Coastal Highway** — Animated ocean & elevated Sea-Link cable-stayed bridge

- **5 Game Modes**
  - **Quick Race** — 8-racer competition with selectable **1 / 3 / 5 laps** and **Normal / Heavy Rush** traffic
  - **Career Mode** — 5 progressive championship events with coin rewards
  - **Police Chase** — Outrun highway patrol cruisers with flashing sirens & escape meter
  - **Time Trial** — Solo hot-lap mode with saved track records
  - **Free Roam** — Explore the streets, hit jumps, weave traffic, and farm coins

- **Arcade Driving & Street Mechanics**
  - **Drifting & Nitro Boost** with tire smoke, blue exhaust flames & speed lines
  - **Interactive Indian Horn (`H`)** — Honk behind traffic cars and buses to make them move aside
  - **Roadside Pickups & Track Events** — Steaming *Garam Chai* cups, spinning Gold Coins, Tricolor Boost Pads, Airborne Jump Ramps, Speed Trap Radar Gates & Slipstream Drafting
  - **Desi Combo Multiplier (`x2–x5`)** & 3D tumbling **Destructible Props**
  - **3 Camera Views (`C`)** — Chase Cam, Low Action Cam, and Handlebar Driver POV

- **Garage, Tuning & Persistence**
  - 5 classic Indian rides + 6 unlockable **3D Pro (`.glb`)** player vehicles
  - Custom body paint colors & 4 upgradeable stats (**Engine, Handling, Brakes, Nitro**)
  - Progress, coins, upgrades & best lap times saved automatically in `localStorage`

- **Procedural Web Audio Engine**
  - Synthesized auto-rickshaw engine audio, dual-tone horn, tire screech, nitro whoosh, police sirens, smash SFX, and upbeat Desi-synth racing music (no external MP3 files required)

- **Desktop & Mobile Ready**
  - Live HiDPI radar **Mini-Map** with boost pads, opponents, police beacons & race progress bar
  - Multi-touch on-screen controls for phones/tablets + full keyboard support

---

## 🎮 Controls

| Action | Keyboard | Mobile Touch |
| :--- | :--- | :--- |
| **Accelerate** | `W` / `↑` | **GAS** button (bottom-right) |
| **Brake / Reverse** | `S` / `↓` | **BRAKE** button (bottom-right) |
| **Steer Left / Right** | `A` / `D` or `←` / `→` | **◀ / ▶** pads (bottom-left) |
| **Drift** | `Space` | **DRIFT** button |
| **Nitro Boost** | `Shift` | **NITRO** button |
| **Horn (Clear Traffic)** | `H` | **🔊** button (top-center) |
| **Switch Camera** | `C` | **📷** button (top-center) |

---

## 🛠 Tech Stack

- **React 18** + **Vite**
- **Three.js** (`GLTFLoader`, `DRACOLoader`, `MeshoptDecoder`)
- **Web Audio API** (procedural SFX & music synthesizer)
- **HTML5 Canvas** (live Mini-Map & procedural road/building/sign textures)
- **Lucide React** icons & **CSS3** glassmorphic arcade HUD
- **LocalStorage** persistence

---

## 🚀 Run Locally

```bash
# 1. Clone the repository
git clone https://github.com/<your-username>/<your-repo-name>.git
cd <your-repo-name>

# 2. Install dependencies
npm install

# 3. Start development server
npm run dev
