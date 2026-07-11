import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GameCanvasComponent } from './game/game-canvas.component';
import { StartMenuComponent, MenuAction } from './menu/start-menu.component';
import { LobbyComponent } from './menu/lobby/lobby.component';
import { SettingsComponent } from './menu/settings/settings.component';
import { CreditsComponent } from './menu/credits/credits.component';
import { MapSelectComponent } from './menu/map-select/map-select.component';
import { MapEditorComponent } from './editor/map-editor.component';
import { MapSelection } from './game/models/map-selection.model';
import { MatchMode } from './game/network/multiplayer-protocol.model';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, StartMenuComponent, GameCanvasComponent, LobbyComponent, SettingsComponent, CreditsComponent,MapSelectComponent,MapEditorComponent],
  template: `
    <main class="app-shell">
      <app-start-menu *ngIf="screen === 'menu'" (action)="onMenuAction($event)"></app-start-menu>
      <app-map-select *ngIf="screen === 'map-select'" (start)="startGame($event)" (editor)="screen='editor'" (back)="returnToMenu()"></app-map-select>
      <app-map-editor *ngIf="screen === 'editor'" (back)="screen='map-select'"></app-map-editor>
      <app-game-canvas *ngIf="screen === 'game'" [mapSelection]="mapSelection" [matchMode]="matchMode" (returnLobby)="returnFromMatchToLobby()" (exit)="returnToMenu()"></app-game-canvas>
      <app-lobby *ngIf="screen === 'host'" mode="host" [mapSelection]="mapSelection" (startOnline)="startOnline($event)" (back)="returnToMenu()"></app-lobby>
      <app-lobby *ngIf="screen === 'join'" mode="join" (startOnline)="startOnline($event)" (back)="returnToMenu()"></app-lobby>
      <app-settings *ngIf="screen === 'settings'" (back)="returnToMenu()"></app-settings>
      <app-credits *ngIf="screen === 'credits'" (back)="returnToMenu()"></app-credits>
    </main>
  `,
  styleUrls: ['./app.component.css']
})
export class AppComponent {
  screen: 'menu' | 'map-select'|'editor'|'game' | 'host' | 'join' | 'settings' | 'credits' = 'menu';
  mapSelection?:MapSelection;
  matchMode?:MatchMode;
  selectingHostMap=false;

  onMenuAction(action: MenuAction): void {
    if (action === 'play-local') {
      this.screen = 'map-select';
    } else if (action === 'host-game') {
      this.selectingHostMap=true;this.screen = 'map-select';
    } else if (action === 'join-game') {
      this.screen = 'join';
    } else if (action === 'settings') {
      this.screen = 'settings';
    } else if (action === 'credits') {
      this.screen = 'credits';
    }
  }
  startGame(selection:MapSelection):void{this.mapSelection=selection;if(this.selectingHostMap){this.selectingHostMap=false;this.screen='host';return;}this.matchMode={kind:'offline-local',selection};this.screen='game';}
  startOnline(mode:MatchMode):void{this.mapSelection=undefined;this.matchMode=mode;this.screen='game';}
  returnFromMatchToLobby():void{this.screen=this.matchMode?.kind==='guest-online'?'join':this.matchMode?.kind==='host-online'?'host':'map-select';}

  returnToMenu(): void {
    this.matchMode=undefined;this.mapSelection=undefined;this.selectingHostMap=false;
    this.screen = 'menu';
  }
}
