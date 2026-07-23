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
import { HelpComponent } from './menu/help/help.component';import { OnboardingComponent } from './menu/onboarding/onboarding.component';import { OnboardingStorageService } from './menu/onboarding/onboarding-storage.service';
import { SupportComponent } from './support/support.component';
import { MultiplayerDemoSettingsComponent } from './menu/multiplayer-demo/multiplayer-demo-settings.component';
import { MultiplayerDemoConfig,WebSocketHostedConfig } from './multiplayer/models/multiplayer-demo.model';
import { WebSocketHostedComponent } from './menu/websocket-hosted/websocket-hosted.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, StartMenuComponent, GameCanvasComponent, LobbyComponent, SettingsComponent, CreditsComponent,MapSelectComponent,MapEditorComponent,HelpComponent,OnboardingComponent,SupportComponent,MultiplayerDemoSettingsComponent,WebSocketHostedComponent],
  template: `
    <main class="app-shell">
      <app-start-menu *ngIf="screen === 'menu'" (action)="onMenuAction($event)"></app-start-menu>
      <app-map-select *ngIf="screen === 'map-select'" (start)="startGame($event)" (editor)="screen='editor'" (back)="returnToMenu()"></app-map-select>
      <app-map-editor *ngIf="screen === 'editor'" (testPlay)="testEditorMap($event)" (back)="screen='map-select'"></app-map-editor>
      <app-game-canvas *ngIf="screen === 'game'" [mapSelection]="mapSelection" [matchMode]="matchMode" (returnLobby)="returnFromMatchToLobby()" (exit)="returnFromGame()"></app-game-canvas>
      <app-lobby *ngIf="screen === 'host'" mode="host" [mapSelection]="mapSelection" (startOnline)="startOnline($event)" (back)="returnToMenu()"></app-lobby>
      <app-lobby *ngIf="screen === 'join'" mode="join" (startOnline)="startOnline($event)" (back)="returnToMenu()"></app-lobby>
      <app-settings *ngIf="screen === 'settings'" (back)="returnToMenu()"></app-settings>
      <app-credits *ngIf="screen === 'credits'" (back)="returnToMenu()"></app-credits>
      <app-help *ngIf="screen === 'help'" (back)="returnToMenu()" (reopenOnboarding)="showOnboarding=true;screen='menu'"></app-help>
      <app-support *ngIf="screen === 'support'" (back)="returnToMenu()"></app-support>
      <app-multiplayer-demo-settings *ngIf="screen === 'multiplayer-demo'" (start)="startMultiplayerDemo($event)" (back)="returnToMenu()"></app-multiplayer-demo-settings>
      <app-websocket-hosted *ngIf="screen === 'websocket-hosted'" (start)="startWebSocketHosted($event)" (back)="returnToMenu()"></app-websocket-hosted>
      <app-onboarding *ngIf="showOnboarding" (closed)="showOnboarding=false" (go)="openFromOnboarding($event)"></app-onboarding>
    </main>
  `,
  styleUrls: ['./app.component.css']
})
export class AppComponent {
  screen: 'menu' | 'map-select'|'editor'|'game' | 'host' | 'join' | 'settings' | 'help' | 'support' | 'credits'|'multiplayer-demo'|'websocket-hosted' = 'menu';showOnboarding:boolean;
  mapSelection?:MapSelection;
  matchMode?:MatchMode;
  selectingHostMap=false;
  testingEditorMap=false;
  constructor(onboarding:OnboardingStorageService){this.showOnboarding=onboarding.shouldShow();}
  openFromOnboarding(target:'help'|'settings'){this.showOnboarding=false;this.screen=target;}

  onMenuAction(action: MenuAction): void {
    if (action === 'play-local') {
      this.screen = 'map-select';
    } else if (action === 'host-game') {
      this.selectingHostMap=true;this.screen = 'map-select';
    } else if (action === 'join-game') {
      this.screen = 'join';
    } else if(action==='multiplayer-demo'){
      this.screen='multiplayer-demo';
    } else if(action==='websocket-hosted'){
      this.screen='websocket-hosted';
    } else if (action === 'settings') {
      this.screen = 'settings';
    } else if(action==='editor'){sessionStorage.removeItem('hbb.editor.open');this.screen='editor';
    } else if(action==='help'){this.screen='help';
    } else if(action==='support'){this.screen='support';
    } else if (action === 'credits') {
      this.screen = 'credits';
    }
  }
  startGame(selection:MapSelection):void{this.mapSelection=selection;if(this.selectingHostMap){this.selectingHostMap=false;this.screen='host';return;}this.matchMode={kind:'offline-local',selection};this.screen='game';}
  testEditorMap(selection:MapSelection):void{this.testingEditorMap=true;this.startGame(selection);}
  returnFromGame():void{if(this.testingEditorMap){this.testingEditorMap=false;this.screen='editor';return;}this.returnToMenu();}
  startOnline(mode:MatchMode):void{this.mapSelection=undefined;this.matchMode=mode;this.screen='game';}
  startMultiplayerDemo(config:MultiplayerDemoConfig):void{this.mapSelection=undefined;this.matchMode={kind:'mock-host-demo',config};this.screen='game';}
  startWebSocketHosted(config:WebSocketHostedConfig):void{this.mapSelection=undefined;this.matchMode={kind:'websocket-hosted',config};this.screen='game';}
  returnFromMatchToLobby():void{this.screen=this.matchMode?.kind==='guest-online'?'join':this.matchMode?.kind==='host-online'?'host':'map-select';}

  returnToMenu(): void {
    this.matchMode=undefined;this.mapSelection=undefined;this.selectingHostMap=false;this.testingEditorMap=false;
    this.screen = 'menu';
  }
}
