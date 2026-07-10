import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GameCanvasComponent } from './game/game-canvas.component';
import { StartMenuComponent, MenuAction } from './menu/start-menu.component';
import { LobbyComponent } from './menu/lobby/lobby.component';
import { SettingsComponent } from './menu/settings/settings.component';
import { CreditsComponent } from './menu/credits/credits.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, StartMenuComponent, GameCanvasComponent, LobbyComponent, SettingsComponent, CreditsComponent],
  template: `
    <main class="app-shell">
      <app-start-menu *ngIf="screen === 'menu'" (action)="onMenuAction($event)"></app-start-menu>
      <app-game-canvas *ngIf="screen === 'game'" (exit)="returnToMenu()"></app-game-canvas>
      <app-lobby *ngIf="screen === 'host'" mode="host" (back)="returnToMenu()"></app-lobby>
      <app-lobby *ngIf="screen === 'join'" mode="join" (back)="returnToMenu()"></app-lobby>
      <app-settings *ngIf="screen === 'settings'" (back)="returnToMenu()"></app-settings>
      <app-credits *ngIf="screen === 'credits'" (back)="returnToMenu()"></app-credits>
    </main>
  `,
  styleUrls: ['./app.component.css']
})
export class AppComponent {
  screen: 'menu' | 'game' | 'host' | 'join' | 'settings' | 'credits' = 'menu';

  onMenuAction(action: MenuAction): void {
    if (action === 'play-local') {
      this.screen = 'game';
    } else if (action === 'host-game') {
      this.screen = 'host';
    } else if (action === 'join-game') {
      this.screen = 'join';
    } else if (action === 'settings') {
      this.screen = 'settings';
    } else if (action === 'credits') {
      this.screen = 'credits';
    }
  }

  returnToMenu(): void {
    this.screen = 'menu';
  }
}
