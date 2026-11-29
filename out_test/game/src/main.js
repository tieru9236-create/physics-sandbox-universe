// Main Game Controller, Renderer and Presets for PhysixLab 2D
import { World, Particle, DistanceConstraint } from './world.js';

window.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  
  // Set real canvas dimensions
  function resize() {
    canvas.width = canvas.parentElement.clientWidth;
    canvas.height = canvas.parentElement.clientHeight;
    if (world) {
      world.width = canvas.width;
      world.height = canvas.height;
    }
  }
  resize();
  window.addEventListener('resize', resize);

  const world = new World(canvas.width, canvas.height);
  let currentTool = 'ball';
  let isPaused = false;
  let dragParticle = null;
  let mouseX = 0;
  let mouseY = 0;
  let isMouseDown = false;

  // Preset Builders
  function buildCradle() {
    world.clear();
    world.gravityY = 980;
    const startX = world.width / 2 - 100;
    const yTop = 80;
    const length = 220;
    const r = 20;

    for (let i = 0; i < 5; i++) {
      const topX = startX + i * (r * 2);
      const pin = world.addParticle(new Particle(topX, yTop, 6, true, '#94a3b8'));
      
      // Pull back first ball
      const bobX = (i === 0) ? topX - 180 : topX;
      const bobY = (i === 0) ? yTop + 140 : yTop + length;
      const bob = world.addParticle(new Particle(bobX, bobY, r, false, '#38bdf8'));
      world.addConstraint(new DistanceConstraint(pin, bob, length, 1.0, Infinity, '#64748b'));
    }
  }

  function buildCloth() {
    world.clear();
    world.gravityY = 700;
    const cols = 20;
    const rows = 14;
    const spacing = 18;
    const startX = (world.width - cols * spacing) / 2;
    const startY = 60;
    const grid = [];

    for (let y = 0; y < rows; y++) {
      grid[y] = [];
      for (let x = 0; x < cols; x++) {
        const isPinned = (y === 0 && (x % 4 === 0 || x === cols - 1));
        const color = isPinned ? '#f59e0b' : '#38bdf8';
        const p = world.addParticle(new Particle(startX + x * spacing, startY + y * spacing, 4, isPinned, color));
        grid[y][x] = p;

        if (x > 0) {
          world.addConstraint(new DistanceConstraint(grid[y][x - 1], p, spacing, 0.9, spacing * 3.5, '#475569'));
        }
        if (y > 0) {
          world.addConstraint(new DistanceConstraint(grid[y - 1][x], p, spacing, 0.9, spacing * 3.5, '#475569'));
        }
      }
    }
  }

  function buildFluid() {
    world.clear();
    world.gravityY = 800;
    // Static funnel walls
    const w = world.width;
    const h = world.height;
    for (let i = 0; i < 15; i++) {
      world.addParticle(new Particle(w * 0.2 + i * 20, h * 0.4 + i * 15, 12, true, '#64748b'));
      world.addParticle(new Particle(w * 0.8 - i * 20, h * 0.4 + i * 15, 12, true, '#64748b'));
    }

    // Spawn 140 fluid particles
    for (let x = 0; x < 12; x++) {
      for (let y = 0; y < 10; y++) {
        world.addParticle(new Particle(w * 0.35 + x * 16, 50 + y * 16, 7, false, '#06b6d4'));
      }
    }
  }

  function buildGalaxy() {
    world.clear();
    world.gravityY = 0; // zero gravity
    const cx = world.width / 2;
    const cy = world.height / 2;
    
    // Central supermassive well
    world.gravityWells.push({ x: cx, y: cy, strength: 120 });
    world.addParticle(new Particle(cx, cy, 25, true, '#f43f5e'));

    // Orbiting particles
    for (let i = 0; i < 80; i++) {
      const angle = (i / 80) * Math.PI * 2;
      const dist = 80 + Math.random() * 240;
      const px = cx + Math.cos(angle) * dist;
      const py = cy + Math.sin(angle) * dist;
      const p = new Particle(px, py, 6, false, '#a855f7');
      // Set initial tangent velocity for orbital motion
      const speed = Math.sqrt(1200000 / dist) * 0.016;
      p.oldX = px + Math.sin(angle) * speed;
      p.oldY = py - Math.cos(angle) * speed;
      world.addParticle(p);
    }
  }

  // Load initial scene
  buildCradle();

  // Tool Click Handlers
  document.querySelectorAll('.tool-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tool-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentTool = btn.dataset.tool;
      document.getElementById('hud-mode').textContent = `TOOL: ${btn.textContent.toUpperCase()}`;
    });
  });

  // Slider inputs
  document.getElementById('slider-gravity').addEventListener('input', e => {
    world.gravityY = parseFloat(e.target.value) * 100;
    document.getElementById('val-gravity').textContent = e.target.value;
  });
  document.getElementById('slider-bounce').addEventListener('input', e => {
    world.bounce = parseFloat(e.target.value);
    document.getElementById('val-bounce').textContent = e.target.value;
  });
  document.getElementById('slider-friction').addEventListener('input', e => {
    world.friction = parseFloat(e.target.value);
    document.getElementById('val-friction').textContent = e.target.value;
  });

  // Preset buttons
  document.getElementById('btn-scene-cradle').addEventListener('click', buildCradle);
  document.getElementById('btn-scene-cloth').addEventListener('click', buildCloth);
  document.getElementById('btn-scene-fluid').addEventListener('click', buildFluid);
  document.getElementById('btn-scene-galaxy').addEventListener('click', buildGalaxy);

  document.getElementById('btn-pause').addEventListener('click', () => {
    isPaused = !isPaused;
    document.getElementById('btn-pause').textContent = isPaused ? 'Resume' : 'Pause / Step';
  });
  document.getElementById('btn-clear').addEventListener('click', () => world.clear());

  // Mouse interaction
  canvas.addEventListener('mousedown', e => {
    isMouseDown = true;
    const rect = canvas.getBoundingClientRect();
    mouseX = e.clientX - rect.left;
    mouseY = e.clientY - rect.top;

    if (currentTool === 'grab') {
      let minDist = 30;
      dragParticle = null;
      for (const p of world.particles) {
        const d = Math.hypot(p.x - mouseX, p.y - mouseY);
        if (d < minDist) {
          minDist = d;
          dragParticle = p;
        }
      }
    } else if (currentTool === 'ball') {
      world.addParticle(new Particle(mouseX, mouseY, 16, false, '#38bdf8'));
    } else if (currentTool === 'box') {
      // Create rigid square using 4 particles and cross constraints
      const s = 30;
      const p1 = world.addParticle(new Particle(mouseX - s, mouseY - s, 8, false, '#e2e8f0'));
      const p2 = world.addParticle(new Particle(mouseX + s, mouseY - s, 8, false, '#e2e8f0'));
      const p3 = world.addParticle(new Particle(mouseX + s, mouseY + s, 8, false, '#e2e8f0'));
      const p4 = world.addParticle(new Particle(mouseX - s, mouseY + s, 8, false, '#e2e8f0'));
      world.addConstraint(new DistanceConstraint(p1, p2, s * 2, 1.0, Infinity, '#94a3b8'));
      world.addConstraint(new DistanceConstraint(p2, p3, s * 2, 1.0, Infinity, '#94a3b8'));
      world.addConstraint(new DistanceConstraint(p3, p4, s * 2, 1.0, Infinity, '#94a3b8'));
      world.addConstraint(new DistanceConstraint(p4, p1, s * 2, 1.0, Infinity, '#94a3b8'));
      world.addConstraint(new DistanceConstraint(p1, p3, s * 2.828, 1.0, Infinity, '#94a3b8'));
      world.addConstraint(new DistanceConstraint(p2, p4, s * 2.828, 1.0, Infinity, '#94a3b8'));
    } else if (currentTool === 'fluid') {
      for (let i = 0; i < 5; i++) {
        world.addParticle(new Particle(mouseX + (Math.random() - 0.5) * 20, mouseY + (Math.random() - 0.5) * 20, 7, false, '#06b6d4'));
      }
    } else if (currentTool === 'wall') {
      world.addParticle(new Particle(mouseX, mouseY, 18, true, '#64748b'));
    } else if (currentTool === 'blackhole') {
      world.gravityWells.push({ x: mouseX, y: mouseY, strength: 80 });
      world.addParticle(new Particle(mouseX, mouseY, 20, true, '#f43f5e'));
    }
  });

  window.addEventListener('mousemove', e => {
    const rect = canvas.getBoundingClientRect();
    mouseX = e.clientX - rect.left;
    mouseY = e.clientY - rect.top;
    if (dragParticle) {
      dragParticle.x = mouseX;
      dragParticle.y = mouseY;
      dragParticle.oldX = mouseX;
      dragParticle.oldY = mouseY;
    }
  });

  window.addEventListener('mouseup', () => {
    isMouseDown = false;
    dragParticle = null;
  });

  // Main Render Loop
  let lastTime = performance.now();
  function render(time) {
    requestAnimationFrame(render);
    const dt = Math.min((time - lastTime) / 1000, 0.033);
    lastTime = time;

    if (!isPaused) {
      world.step(dt || 0.016);
    }

    // Clear
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw grid
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)';
    ctx.lineWidth = 1;
    for (let x = 0; x < canvas.width; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, canvas.height);
      ctx.stroke();
    }
    for (let y = 0; y < canvas.height; y += 40) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(canvas.width, y);
      ctx.stroke();
    }

    // Draw Constraints
    for (const c of world.constraints) {
      ctx.beginPath();
      ctx.moveTo(c.p1.x, c.p1.y);
      ctx.lineTo(c.p2.x, c.p2.y);
      ctx.strokeStyle = c.color;
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // Draw Particles
    for (const p of world.particles) {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.fill();
      ctx.strokeStyle = p.pinned ? '#f59e0b' : 'rgba(255,255,255,0.4)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    // Draw Wells
    for (const w of world.gravityWells) {
      ctx.beginPath();
      ctx.arc(w.x, w.y, 40, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(244, 63, 94, 0.3)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // Update HUD
    document.getElementById('hud-bodies').textContent = `PARTICLES: ${world.particles.length} | CONSTRAINTS: ${world.constraints.length}`;
  }

  requestAnimationFrame(render);
});
