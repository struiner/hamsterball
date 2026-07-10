import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class GameLoopService {
  private rafId: number | null = null;
  private lastTime = 0;
  private accumulator = 0;
  private readonly fixedStepMs = 1000 / 60;

  start(step: (dtMs: number) => void, render: (alpha: number) => void): void {
    this.stop();
    this.lastTime = performance.now();
    this.accumulator = 0;

    const loop = (now: number) => {
      const delta = Math.min(100, now - this.lastTime);
      this.lastTime = now;
      this.accumulator += delta;

      while (this.accumulator >= this.fixedStepMs) {
        step(this.fixedStepMs);
        this.accumulator -= this.fixedStepMs;
      }

      render(this.accumulator / this.fixedStepMs);
      this.rafId = window.requestAnimationFrame(loop);
    };

    this.rafId = window.requestAnimationFrame(loop);
  }

  stop(): void {
    if (this.rafId !== null) {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }
}
