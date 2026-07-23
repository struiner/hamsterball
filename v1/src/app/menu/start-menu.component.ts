import { AfterViewInit, Component, ElementRef, EventEmitter, Output, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SpriteAtlasService } from '../game/services/sprite-atlas.service';
import { SpriteButtonComponent } from '../shared/ui/sprite-button/sprite-button.component';
import { SpritePanelComponent } from '../shared/ui/sprite-panel/sprite-panel.component';

export type MenuAction = 'play-local' | 'host-game' | 'join-game' | 'multiplayer-demo' | 'websocket-hosted' | 'editor' | 'settings' | 'help' | 'support' | 'credits';

interface MenuItem {
  id: MenuAction;
  label: string;
  spriteId: string;
}

@Component({
  selector: 'app-start-menu',
  standalone: true,
  imports: [CommonModule, SpriteButtonComponent, SpritePanelComponent],
  templateUrl: './start-menu.component.html',
  styleUrls: ['./start-menu.component.css']
})
export class StartMenuComponent implements AfterViewInit {
  @ViewChild('logoCanvas', { static: true }) logoCanvasRef!: ElementRef<HTMLCanvasElement>;
  @Output() action = new EventEmitter<MenuAction>();

  readonly actions: MenuItem[] = [
    { id: 'play-local', label: 'Play Local', spriteId: 'button.primary.play' },
    { id: 'host-game', label: 'Host Game', spriteId: 'button.accent.blue.join' },
    { id: 'join-game', label: 'Join Game', spriteId: 'button.accent.pink.ready' },
    { id: 'multiplayer-demo', label: 'Multiplayer Demo', spriteId: 'button.accent.green.store' },
    { id: 'websocket-hosted', label: 'WebSocket Hosted Demo', spriteId: 'button.accent.blue.join' },
    { id: 'editor', label: 'Map Editor', spriteId: 'button.secondary.options' },
    { id: 'settings', label: 'Settings', spriteId: 'button.secondary.options' },
    { id: 'help', label: 'Help & Controls', spriteId: 'button.accent.green.store' },
    { id: 'support', label: 'Support / Patreon', spriteId: 'button.accent.pink.ready' },
    { id: 'credits', label: 'Credits', spriteId: 'button.accent.green.store' }
  ];
  status = 'Local first-playable ready';

  constructor(private readonly atlas: SpriteAtlasService) {}

  ngAfterViewInit(): void {
    void this.atlas.whenReady().then(() => this.drawLogo());
    this.drawLogo();
  }

  onSelect(item: MenuItem): void {
    this.status = `${item.label} selected`;
    this.action.emit(item.id);
  }

  private drawLogo(): void {
    const canvas = this.logoCanvasRef.nativeElement;
    const context = canvas.getContext('2d');
    if (!context) {
      return;
    }

    const rect = canvas.getBoundingClientRect();
    const ratio = window.devicePixelRatio || 1;
    canvas.width = rect.width * ratio;
    canvas.height = rect.height * ratio;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.clearRect(0, 0, rect.width, rect.height);

    const gradient = context.createLinearGradient(0, 0, rect.width, rect.height);
    gradient.addColorStop(0, '#263247');
    gradient.addColorStop(0.5, '#17202c');
    gradient.addColorStop(1, '#0c1119');
    context.fillStyle = gradient;
    context.fillRect(0, 0, rect.width, rect.height);

    for (let i = 0; i < 18; i += 1) {
      const x = (i * 87) % rect.width;
      const y = 28 + ((i * 53) % Math.max(80, rect.height - 50));
      context.fillStyle = i % 2 === 0 ? 'rgba(102,181,255,0.12)' : 'rgba(255,123,184,0.12)';
      context.beginPath();
      context.arc(x, y, 16 + (i % 4) * 4, 0, Math.PI * 2);
      context.fill();
    }

    this.atlas.draw(context, 'logo.hamster_ball_battle', 24, 16, {
      width: Math.min(330, rect.width - 48),
      height: 210,
      fallbackWidth: Math.min(330, rect.width - 48),
      fallbackHeight: 210
    });
    context.fillStyle = 'rgba(255,248,223,0.78)';
    context.font = '800 15px ui-monospace, monospace';
    context.fillText('Nibbles vs Pickles in local split-screen chaos', 28, rect.height - 26);
  }
}
