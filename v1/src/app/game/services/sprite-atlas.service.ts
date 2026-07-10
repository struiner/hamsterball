import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export interface SpriteAtlasEntry {
  id: string;
  description?: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface DrawSpriteOptions {
  width?: number;
  height?: number;
  scale?: number;
  opacity?: number;
  flipX?: boolean;
  fallbackWidth?: number;
  fallbackHeight?: number;
}

interface AtlasData {
  sprites: SpriteAtlasEntry[];
}

export type SpriteAtlasLoadStatus = 'idle' | 'loading' | 'ready' | 'error';

@Injectable({ providedIn: 'root' })
export class SpriteAtlasService {
  readonly status$ = new BehaviorSubject<SpriteAtlasLoadStatus>('idle');

  private readonly atlasUrl = 'assets/primary_spritesheet.json';
  private readonly imageUrl = 'assets/primary_spritesheet.png';
  private readonly spriteMap = new Map<string, SpriteAtlasEntry>();
  private image: HTMLImageElement | null = null;
  private readyPromise: Promise<boolean> | null = null;
  private lastErrorMessage = '';

  get status(): SpriteAtlasLoadStatus {
    return this.status$.value;
  }

  get lastError(): string {
    return this.lastErrorMessage;
  }

  whenReady(): Promise<boolean> {
    if (this.readyPromise) {
      return this.readyPromise;
    }

    this.status$.next('loading');
    this.readyPromise = this.loadAtlas()
      .then((atlas) => this.loadImage(this.imageUrl).then((image) => ({ atlas, image })))
      .then(({ atlas, image }) => {
        this.spriteMap.clear();
        for (const sprite of atlas.sprites) {
          this.spriteMap.set(sprite.id, sprite);
        }
        this.image = image;
        this.status$.next('ready');
        this.lastErrorMessage = '';
        return true;
      })
      .catch((error: unknown) => {
        this.spriteMap.clear();
        this.image = null;
        this.status$.next('error');
        this.lastErrorMessage = error instanceof Error ? error.message : String(error);
        return false;
      });

    return this.readyPromise;
  }

  get(id: string): SpriteAtlasEntry | null {
    return this.spriteMap.get(id) ?? null;
  }

  has(id: string): boolean {
    return this.spriteMap.has(id);
  }

  draw(
    context: CanvasRenderingContext2D,
    id: string,
    dx: number,
    dy: number,
    options: DrawSpriteOptions = {}
  ): void {
    const sprite = this.get(id);
    const scale = options.scale ?? 1;
    const fallbackWidth = options.fallbackWidth ?? options.width ?? 64;
    const fallbackHeight = options.fallbackHeight ?? options.height ?? 32;

    if (!sprite || !this.image) {
      this.drawFallback(context, id, dx, dy, fallbackWidth, fallbackHeight, options.opacity ?? 1);
      return;
    }

    const width = options.width ?? sprite.width * scale;
    const height = options.height ?? sprite.height * scale;
    const opacity = options.opacity ?? 1;

    context.save();
    context.globalAlpha *= opacity;
    if (options.flipX) {
      context.translate(dx + width, dy);
      context.scale(-1, 1);
      context.drawImage(this.image, sprite.x, sprite.y, sprite.width, sprite.height, 0, 0, width, height);
    } else {
      context.drawImage(this.image, sprite.x, sprite.y, sprite.width, sprite.height, dx, dy, width, height);
    }
    context.restore();
  }

  drawSprite(
    context: CanvasRenderingContext2D,
    id: string,
    x: number,
    y: number,
    width?: number,
    height?: number,
    options?: { scale?: number; alpha?: number }
  ): void {
    this.draw(context, id, x, y, {
      width,
      height,
      scale: options?.scale,
      opacity: options?.alpha
    });
  }

  private async loadAtlas(): Promise<AtlasData> {
    const response = await fetch(this.atlasUrl);
    if (!response.ok) {
      throw new Error(`Sprite atlas request failed: ${response.status} ${response.statusText}`);
    }

    const data = (await response.json()) as Partial<AtlasData>;
    if (!Array.isArray(data.sprites)) {
      throw new Error('Sprite atlas is malformed: missing sprites array');
    }

    return { sprites: data.sprites.filter(isSpriteEntry) };
  }

  private loadImage(src: string): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
      const image = new Image();
      const timeout = window.setTimeout(() => reject(new Error(`Sprite image timed out: ${src}`)), 5000);
      image.onload = () => {
        window.clearTimeout(timeout);
        resolve(image);
      };
      image.onerror = () => {
        window.clearTimeout(timeout);
        reject(new Error(`Sprite image failed to load: ${src}`));
      };
      image.src = src;
    });
  }

  private drawFallback(
    context: CanvasRenderingContext2D,
    id: string,
    x: number,
    y: number,
    width: number,
    height: number,
    opacity: number
  ): void {
    context.save();
    context.globalAlpha *= opacity;
    context.fillStyle = 'rgba(44, 55, 72, 0.92)';
    context.strokeStyle = 'rgba(255, 223, 141, 0.75)';
    context.lineWidth = 2;
    context.fillRect(x, y, width, height);
    context.strokeRect(x + 1, y + 1, Math.max(1, width - 2), Math.max(1, height - 2));
    context.fillStyle = 'rgba(255, 243, 206, 0.86)';
    context.font = '10px ui-monospace, monospace';
    context.fillText(id.slice(0, 28), x + 6, y + Math.min(height - 6, 17));
    context.restore();
  }
}

function isSpriteEntry(value: unknown): value is SpriteAtlasEntry {
  if (!value || typeof value !== 'object') {
    return false;
  }
  const entry = value as Partial<SpriteAtlasEntry>;
  return (
    typeof entry.id === 'string' &&
    typeof entry.x === 'number' &&
    typeof entry.y === 'number' &&
    typeof entry.width === 'number' &&
    typeof entry.height === 'number'
  );
}
