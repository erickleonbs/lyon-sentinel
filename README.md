# 🛡️ Lyon Sentinel

An automated keymapper, controller agent, and soundboard assistant designed for games like Five Nights at Freddy's (FNAF) and Maze Zombie. It automates inputs, binds key actions, tests video camera grids, and plays local audio cues dynamically.

## ✨ Features

- **Automated FNAF Keymapping**: Automatically navigates FNAF game camera panels, switches feeds, and triggers defensive buttons.
- **Maze Zombie Keymapper**: Custom automation mapping movement inputs and action keys.
- **Camera Grid Inspector**: Tests camera response and manages multiple camera setups.
- **Audio Soundboard**: Dynamic sound effect dispatcher (jumpscares, alerts, ambient noise cues).

## 🛠️ Tech Stack

- **Runtime**: Node.js
- **Key Hooks & Automation**: RobotJS / Robot-related node automation bindings
- **Audio Delivery**: Node-based audio player modules

## 🚀 Getting Started

### Prerequisites

- Node.js (v16+)
- OS-level permissions for key hooking / accessibility automation (required by RobotJS on macOS/Windows)

### Installation

1. Install npm dependencies:
   ```bash
   npm install
   ```

### Usage

1. Run the main sentinel daemon:
   ```bash
   node sentinel.js
   ```

2. Test keymapping scripts individually:
   ```bash
   node fnaf_keymapper.js
   # or
   node maze_zombiekeymapper.js
   ```

3. Test camera grids:
   ```bash
   node test_camaras.js
   ```
