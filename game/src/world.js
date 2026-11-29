// Advanced Verlet integration physics engine
import { CONFIG } from './config.js';

export class Particle {
  constructor(x, y, radius = 12, isStatic = false, color = '#38bdf8') {
    this.x = x;
    this.y = y;
    this.oldX = x;
    this.oldY = y;
    this.radius = radius;
    this.isStatic = isStatic;
    this.color = color;
    this.mass = radius * radius;
    this.pinned = isStatic;
  }

  update(dt, gravityX, gravityY, friction) {
    if (this.pinned) return;
    const vx = (this.x - this.oldX) * friction;
    const vy = (this.y - this.oldY) * friction;
    this.oldX = this.x;
    this.oldY = this.y;
    this.x += vx + gravityX * dt * dt;
    this.y += vy + gravityY * dt * dt;
  }

  constrain(width, height, bounce) {
    if (this.pinned) return;
    const r = this.radius;
    // Ground
    if (this.y + r > height) {
      this.y = height - r;
      const vy = (this.y - this.oldY) * bounce;
      this.oldY = this.y + vy;
    }
    // Ceiling
    if (this.y - r < 0) {
      this.y = r;
      const vy = (this.y - this.oldY) * bounce;
      this.oldY = this.y + vy;
    }
    // Right wall
    if (this.x + r > width) {
      this.x = width - r;
      const vx = (this.x - this.oldX) * bounce;
      this.oldX = this.x + vx;
    }
    // Left wall
    if (this.x - r < 0) {
      this.x = r;
      const vx = (this.x - this.oldX) * bounce;
      this.oldX = this.x + vx;
    }
  }
}

export class DistanceConstraint {
  constructor(p1, p2, distance, stiffness = 1.0, tearDistance = Infinity, color = '#64748b') {
    this.p1 = p1;
    this.p2 = p2;
    this.distance = distance ?? Math.hypot(p1.x - p2.x, p1.y - p2.y);
    this.stiffness = stiffness;
    this.tearDistance = tearDistance;
    this.color = color;
    this.broken = false;
  }

  resolve() {
    if (this.broken) return;
    const dx = this.p2.x - this.p1.x;
    const dy = this.p2.y - this.p1.y;
    const dist = Math.hypot(dx, dy);
    if (dist > this.tearDistance) {
      this.broken = true;
      return;
    }
    if (dist === 0) return;
    const diff = (dist - this.distance) / dist * this.stiffness * 0.5;
    const offsetX = dx * diff;
    const offsetY = dy * diff;

    if (!this.p1.pinned && !this.p2.pinned) {
      this.p1.x += offsetX;
      this.p1.y += offsetY;
      this.p2.x -= offsetX;
      this.p2.y -= offsetY;
    } else if (!this.p1.pinned) {
      this.p1.x += offsetX * 2;
      this.p1.y += offsetY * 2;
    } else if (!this.p2.pinned) {
      this.p2.x -= offsetX * 2;
      this.p2.y -= offsetY * 2;
    }
  }
}

export class World {
  constructor(width = 1000, height = 750) {
    this.width = width;
    this.height = height;
    this.particles = [];
    this.constraints = [];
    this.gravityY = CONFIG.GRAVITY_Y;
    this.gravityX = CONFIG.GRAVITY_X;
    this.bounce = CONFIG.BOUNCE;
    this.friction = CONFIG.FRICTION;
    this.gravityWells = [];
  }

  addParticle(p) {
    this.particles.push(p);
    return p;
  }

  addConstraint(c) {
    this.constraints.push(c);
    return c;
  }

  clear() {
    this.particles = [];
    this.constraints = [];
    this.gravityWells = [];
  }

  step(dt) {
    const subSteps = 6;
    const sdt = dt / subSteps;

    for (let s = 0; s < subSteps; s++) {
      // 1. Gravity wells
      for (const p of this.particles) {
        if (p.pinned) continue;
        for (const well of this.gravityWells) {
          const dx = well.x - p.x;
          const dy = well.y - p.y;
          const distSq = dx * dx + dy * dy + 100;
          const force = (well.strength * 10000) / distSq;
          const dist = Math.sqrt(distSq);
          p.x += (dx / dist) * force * sdt * sdt;
          p.y += (dy / dist) * force * sdt * sdt;
        }
      }

      // 2. Particle motion
      for (const p of this.particles) {
        p.update(sdt, this.gravityX, this.gravityY, this.friction);
      }

      // 3. Constraints
      for (const c of this.constraints) {
        c.resolve();
      }

      // 4. Particle-to-particle collisions (Rigid body repulsion)
      for (let i = 0; i < this.particles.length; i++) {
        const p1 = this.particles[i];
        for (let j = i + 1; j < this.particles.length; j++) {
          const p2 = this.particles[j];
          const dx = p2.x - p1.x;
          const dy = p2.y - p1.y;
          const dist = Math.hypot(dx, dy);
          const minDist = p1.radius + p2.radius;
          if (dist < minDist && dist > 0.001) {
            const overlap = (minDist - dist) * 0.5;
            const nx = dx / dist;
            const ny = dy / dist;
            if (!p1.pinned && !p2.pinned) {
              p1.x -= nx * overlap;
              p1.y -= ny * overlap;
              p2.x += nx * overlap;
              p2.y += ny * overlap;
            } else if (!p1.pinned) {
              p1.x -= nx * overlap * 2;
              p1.y -= ny * overlap * 2;
            } else if (!p2.pinned) {
              p2.x += nx * overlap * 2;
              p2.y += ny * overlap * 2;
            }
          }
        }
      }

      // 5. World boundaries
      for (const p of this.particles) {
        p.constrain(this.width, this.height, this.bounce);
      }
    }

    // Clean up broken constraints
    this.constraints = this.constraints.filter(c => !c.broken);
  }
}
