# PhysixLab 2D - Interactive Physics Sandbox Game

[![make.fun · best-physics-sandbox-game-20261129-0300](https://make.fun/badge/best-physics-sandbox-game-20261129-0300.svg)](https://make.fun/bounty/best-physics-sandbox-game-20261129-0300?utm_source=github&utm_medium=readme&utm_campaign=best-physics-sandbox-game-20261129-0300)
[![rank](https://make.fun/badge/best-physics-sandbox-game-20261129-0300/tieru9236-create/physics-sandbox-universe/rank.svg)](https://make.fun/bounty/best-physics-sandbox-game-20261129-0300/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-physics-sandbox-game-20261129-0300)
[![reward](https://make.fun/badge/best-physics-sandbox-game-20261129-0300/tieru9236-create/physics-sandbox-universe/reward.svg)](https://make.fun/bounty/best-physics-sandbox-game-20261129-0300?utm_source=github&utm_medium=readme&utm_campaign=best-physics-sandbox-game-20261129-0300)

**PhysixLab 2D** is an interactive, high-performance 2D physics sandbox game built with zero external runtime dependencies using a sub-stepped Verlet integration physics engine.

## Features
- **Rigid & Soft-Body Dynamics**: Full Verlet distance constraint solver supporting tearable cloth meshes, ropes, and rigid geometric polygons.
- **Fluid & Particle Simulation**: Real-time particle repulsion and fluid flow with boundary reflections.
- **Orbital Gravity Wells**: Inverse-square gravitational attractors and planetary orbital simulations.
- **Interactive Tool Palette**: Real-time drag/throw interaction, ball spawners, box generators, fluid emitters, and anchor walls.
- **Configurable Environmental Parameters**: Dynamic live tweaking of gravity, restitution (bounce coefficient), and atmospheric friction.
- **Built-in Interactive Scenarios**:
  - Newton's Cradle (momentum & impulse demonstration)
  - Cloth Tearing Stress Test
  - Fluid Funnel & Dam Break
  - Solar / Orbital Gravity Simulation

## Controls
- **Left Mouse Click / Drag**: Spawn selected tool object or drag/interact with physical bodies.
- **Sidebar**: Select tools, tweak physics parameters, switch preset scenarios, pause/resume simulation, or clear the world.

## Build & Run
```bash
# Serve locally
node serve.ts
# Open http://localhost:8080
```

Built for the [make.fun best-physics-sandbox-game bounty](https://make.fun/bounty/best-physics-sandbox-game-20261129-0300).

## License
MIT License.
