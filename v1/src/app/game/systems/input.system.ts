import { EMPTY_INPUT, PlayerInputMap } from '../models/player.model';

export class InputTracker {
  private readonly keys = new Set<string>();
  private listening = false;
  private pauseRequested=false;

  start(): void {
    if (this.listening) {
      return;
    }
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
    this.listening = true;
  }

  stop(): void {
    if (!this.listening) {
      return;
    }
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    this.keys.clear();
    this.listening = false;
  }

  snapshot(): PlayerInputMap {
    return {
      p1: {
        up: this.keys.has('KeyW'),
        down: this.keys.has('KeyS'),
        left: this.keys.has('KeyA'),
        right: this.keys.has('KeyD'),
        fire: this.keys.has('Space')
      },
      p2: {
        up: this.keys.has('ArrowUp'),
        down: this.keys.has('ArrowDown'),
        left: this.keys.has('ArrowLeft'),
        right: this.keys.has('ArrowRight'),
        fire: this.keys.has('Enter')
      }
    };
  }
  consumePauseRequest():boolean{const value=this.pauseRequested;this.pauseRequested=false;return value;}

  private handleKeyDown = (event: KeyboardEvent): void => {
    this.keys.add(event.code);
    if(event.code==='Escape'&&!event.repeat)this.pauseRequested=true;
    if (this.shouldPreventDefault(event.code)) {
      event.preventDefault();
    }
  };

  private handleKeyUp = (event: KeyboardEvent): void => {
    this.keys.delete(event.code);
  };

  private shouldPreventDefault(code: string): boolean {
    return code === 'Space' || code === 'Enter' || code.startsWith('Arrow');
  }
}

export function emptyInputMap(): PlayerInputMap {
  return {
    p1: { ...EMPTY_INPUT },
    p2: { ...EMPTY_INPUT }
  };
}
