import { AfterViewInit, Component, ElementRef, EventEmitter, HostListener, Input, OnDestroy, Output, ViewChild } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { MapSelection } from './models/map-selection.model';
import { MatchStartupService } from './services/match-startup.service';
import { MatchMode,MultiplayerMessage,NetworkPlayerInput } from './network/multiplayer-protocol.model';import { NetworkMatchService } from './network/network-match.service';import { applySnapshot,hostInputs } from './network/net-sync.system';
import { CommonModule } from '@angular/common';
import { GameLoopService } from './services/game-loop.service';
import { GameStateService } from './services/game-state.service';
import { SpriteAtlasService } from './services/sprite-atlas.service';
import { GameRenderer } from './renderers/game-renderer';
import { InputTracker } from './systems/input.system';
import { SpriteAtlasLoadStatus } from './services/sprite-atlas.service';
import { MatchLifecycleService } from './services/match-lifecycle.service';import { MatchLifecycleState } from './models/match-lifecycle.model';
import { SettingsStorageService } from './services/settings-storage.service';import { AudioService } from './audio/audio.service';
import { ErrorReportComponent } from '../shared/error-report/error-report.component';
import { GameSettings } from './services/settings-storage.service';
import { mapHasVerticality,summarizeVerticalStats } from './models/vertical-readability.helpers';
import { MockHostService } from '../multiplayer/mock-host/mock-host.service';
import { SnapshotInterpolationBuffer } from '../multiplayer/interpolation/snapshot-interpolation-buffer';
import { AuthoritativeMatchSnapshot,DemoPlayerSnapshot } from '../multiplayer/models/multiplayer-demo.model';
import { WebSocketClientTransport } from '../multiplayer/websocket/websocket-client-transport';

@Component({
  selector: 'app-game-canvas',
  standalone: true,
  imports: [CommonModule,ErrorReportComponent],
  templateUrl: './game-canvas.component.html',
  styleUrls: ['./game-canvas.component.css']
})
export class GameCanvasComponent implements AfterViewInit, OnDestroy {
  @Input() mapSelection?: MapSelection;
  @Input() matchMode?:MatchMode;
  @ViewChild('gameCanvas', { static: true }) canvasRef!: ElementRef<HTMLCanvasElement>;
  @Output() exit = new EventEmitter<void>();
  @Output() returnLobby = new EventEmitter<void>();

  get statusText(){return this.activeMode?.kind==='mock-host-demo'?'Multiplayer Demo · Mock host authoritative · WASD + Space':'Local split-screen: WASD + Space / Arrows + Enter';}
  get isMultiplayerDemo(){return this.activeMode?.kind==='mock-host-demo'||this.activeMode?.kind==='websocket-hosted';}
  get demoDiagnostics(){const ws=this.websocket;if(this.activeMode?.kind==='websocket-hosted')return{transport:'websocket',url:ws?.url??this.activeMode.config.url,connection:ws?.connected?'connected':'connecting',room:ws?.roomCode||'—',assignedPlayer:ws?.assignedPlayerId||'—',pingMs:ws?.pingMs??0,clockDeltaMs:ws?.clockDeltaMs??0,hostTickHz:60,snapshotRateHz:15,latencyMs:ws?.pingMs??0,jitterMs:0,packetLossPercent:0,interpolationEnabled:true,interpolationDelayMs:this.activeMode.config.interpolationDelayMs,sequence:ws?.sequence??0,mapHash:ws?.mapHash||'—',players:ws?.playerCount??0,buffered:this.interpolation.size,dropped:this.interpolation.dropped,outOfOrder:this.interpolation.outOfOrder,averageIntervalMs:Math.round(this.interpolation.averageIntervalMs),lastSnapshotAgeMs:ws?.lastSnapshotAt?Math.round(performance.now()-ws.lastSnapshotAt):0,visibleRemotes:Math.max(0,this.demoPlayers.length-1)};return{...this.mockHost.diagnostics,url:'in-memory',connection:this.mockHost.connected?'connected':'offline',room:'mock',assignedPlayer:'nibbles',pingMs:this.mockHost.diagnostics.latencyMs,clockDeltaMs:0,buffered:this.interpolation.size,dropped:this.interpolation.dropped,outOfOrder:this.interpolation.outOfOrder,averageIntervalMs:Math.round(this.interpolation.averageIntervalMs),lastSnapshotAgeMs:this.lastSnapshotReceivedAt?Math.round(performance.now()-this.lastSnapshotReceivedAt):0,visibleRemotes:Math.max(0,this.demoPlayers.length-1)};}
  get demoLocalZLevel(){return this.stateService.state.players.p1.zLevel;}
  atlasStatus: SpriteAtlasLoadStatus = 'idle';
  startupError='';
  latencyMs:number|null=null;networkStatus='offline';private remoteInput:NetworkPlayerInput|null=null;private networkInputSequence=0;
  lifecycleState!:MatchLifecycleState;peerRematchRequested=false;highContrast=false;connectionLost=false;debugOverlay=false;showVerticalTutorial=false;fps=0;renderMs=0;private activeMode?:MatchMode;private countdownSecond=-1;private countdownActive=false;private frames=0;private fpsSince=performance.now();

  private context!: CanvasRenderingContext2D;
  private readonly input = new InputTracker();
  private readonly renderer: GameRenderer;
  private readonly settings:GameSettings;
  private readonly interpolation=new SnapshotInterpolationBuffer();private latestDemoSnapshot?:AuthoritativeMatchSnapshot;private demoPlayers:DemoPlayerSnapshot[]=[];private lastSnapshotReceivedAt=0;private websocket?:WebSocketClientTransport;

  constructor(
    private readonly gameLoop: GameLoopService,
    private readonly stateService: GameStateService,
    private readonly atlas: SpriteAtlasService
    ,private readonly startup:MatchStartupService,private readonly network:NetworkMatchService,private readonly lifecycle:MatchLifecycleService,private readonly settingsStorage:SettingsStorageService,private readonly audio:AudioService,private readonly mockHost:MockHostService
  ) {
    this.atlasStatus = this.atlas.status;
    const settings=settingsStorage.load();this.settings=settings;this.highContrast=settings.accessibility.highContrastUi;this.debugOverlay=settings.debugOverlay;this.renderer = new GameRenderer(this.atlas,settings.accessibility,{heightBadges:settings.heightBadges,verticalEffects:settings.verticalEffects});this.audio.setMasterVolume(settings.masterVolume);this.audio.setSfxVolume(settings.sfxVolume);this.audio.setMuted(settings.muted);
  }

  async ngAfterViewInit(): Promise<void> {
    const context = this.canvasRef.nativeElement.getContext('2d');
    if (!context) {
      throw new Error('Game canvas could not create a 2D context.');
    }

    this.context = context;
    const mode=this.matchMode??(this.mapSelection?{kind:'offline-local' as const,selection:this.mapSelection}:undefined);if(mode?.kind==='host-online'){const result=await firstValueFrom(this.network.startHost(mode.selection));if(!result.ok){this.startupError=result.error;return;}this.stateService.startState(result.state);}else if(mode?.kind==='guest-online'){try{const result=await firstValueFrom(this.network.startGuest());if(!result.ok){this.startupError=result.error;return;}this.stateService.startState(result.state);}catch(e){this.startupError=e instanceof Error?e.message:String(e);return;}}else if(mode){const selection=mode.kind==='mock-host-demo'||mode.kind==='websocket-hosted'?mode.config.selection:mode.selection;const result=await firstValueFrom(this.startup.startLocalMatch(selection));if(!result.ok){this.startupError=result.error.message;return;}this.stateService.startState(result.state);if(mode.kind==='mock-host-demo'){this.interpolation.clear();this.mockHost.start(result.state,mode.config);this.mockHost.snapshots$.subscribe(snapshot=>this.acceptDemoSnapshot(snapshot));}else if(mode.kind==='websocket-hosted'){this.interpolation.clear();this.websocket=new WebSocketClientTransport(mode.config.url);this.websocket.snapshots$.subscribe(snapshot=>this.acceptDemoSnapshot(snapshot));this.websocket.events$.subscribe(event=>{if(event.type==='error'){this.startupError=event.message;this.connectionLost=true;}else if(event.type==='disconnected'){this.connectionLost=true;this.lifecycle.pause();}});this.websocket.connectHosted(mode.config);}}else this.stateService.reset();
    this.activeMode=mode;this.showVerticalTutorial=mapHasVerticality(this.stateService.state.map)&&!this.settings.verticalTutorialDismissed;this.lifecycle.start(mode?.kind==='host-online'?'host':mode?.kind==='guest-online'?'guest':'offline-local');this.lifecycle.state$.subscribe(s=>{this.lifecycleState=s;if(s.phase==='countdown'){if(!this.countdownActive){this.countdownActive=true;this.countdownSecond=-1;this.audio.play('match.countdown.start');}const second=Math.ceil((s.countdownMs??0)/1000);if(second>0&&second!==this.countdownSecond){this.countdownSecond=second;this.audio.play('match.countdown.tick');}}else if(this.countdownActive){if(s.phase==='playing')this.audio.play('match.countdown.end');this.countdownActive=false;this.countdownSecond=-1;}});
    this.network.remoteInput$.subscribe(m=>this.remoteInput=m.input);this.network.snapshots$.subscribe(m=>{if(mode?.kind==='guest-online'&&!this.connectionLost)applySnapshot(this.stateService.state,m.state);});this.network.latencyMs$.subscribe(x=>this.latencyMs=x);this.network.status$.subscribe(x=>{this.networkStatus=x;if(mode?.kind!=='offline-local'&&(x==='failed'||x==='closed')){this.connectionLost=true;this.lifecycle.pause();}});this.network.lifecycleMessages$.subscribe(m=>this.handleLifecycleMessage(m));
    this.resizeCanvas();
    this.input.start();
    window.addEventListener('resize', this.resizeCanvas);

    void this.atlas.whenReady().then(() => {
      this.atlasStatus = this.atlas.status;
      this.render();
    });

    this.gameLoop.start(
      (dtMs) => {this.lifecycle.update(dtMs);if(this.input.consumePauseRequest())this.togglePause();if(this.lifecycle.state.phase!=='playing')return;const inputs=this.input.snapshot();if(mode?.kind==='mock-host-demo'){this.mockHost.sendClientInput({sequence:this.networkInputSequence++,input:inputs.p1});this.mockHost.advance(dtMs);const winner=this.lifecycle.checkVictory(this.stateService.state);if(winner)this.audio.play('match.victory');return;}if(mode?.kind==='websocket-hosted'){this.websocket?.sendClientInput({sequence:this.networkInputSequence++,input:inputs.p1});return;}if(mode?.kind==='guest-online'){this.network.sendInput(toNetworkInput(inputs.p2),this.networkInputSequence++);return;}if(mode?.kind==='host-online'){this.stateService.step(hostInputs(inputs,this.remoteInput),dtMs);if(this.stateService.state.tick%4===0)this.network.sendSnapshot(this.stateService.state,this.stateService.state.tick);}else this.stateService.step(inputs,dtMs);const winner=this.lifecycle.checkVictory(this.stateService.state);if(winner){this.audio.play('match.victory');if(mode?.kind==='host-online')this.network.sendRoundOver(winner,this.stateService.state);}},
      () => this.render()
    );
  }

  ngOnDestroy(): void {
    this.gameLoop.stop();
    this.input.stop();
    if(this.activeMode?.kind==='mock-host-demo')this.mockHost.disconnect();else if(this.activeMode?.kind==='websocket-hosted')this.websocket?.disconnect();else if(this.activeMode?.kind!=='offline-local')this.network.close();
    window.removeEventListener('resize', this.resizeCanvas);
  }

  backToMenu(): void {
    this.exit.emit();
  }
  dismissVerticalTutorial(permanent:boolean):void{this.showVerticalTutorial=false;if(permanent){this.settings.verticalTutorialDismissed=true;this.settingsStorage.save(this.settings);}}
  get verticalStatsSummary(){const state=this.stateService.state;if(!mapHasVerticality(state.map)||!state.verticalStats||(!this.settings.showVerticalStatsAfterMatch&&!this.debugOverlay))return null;return summarizeVerticalStats(state.verticalStats);}
  @HostListener('window:keydown',['$event'])toggleDebug(event:KeyboardEvent){if(event.key==='F3'){event.preventDefault();this.debugOverlay=!this.debugOverlay;}}
  get debugStats(){const s=this.stateService.state,vertical=(id:'p1'|'p2')=>{const p=s.players[id],region=s.map.heightRegions?.find(r=>r.zLevel===p.zLevel&&p.x>=r.x&&p.x<=r.x+r.w&&p.y>=r.y&&p.y<=r.y+r.h),transition=s.map.verticalTransitions?.find(t=>t.fromLevel===p.zLevel&&p.x>=t.x&&p.x<=t.x+t.w&&p.y>=t.y&&p.y<=t.y+t.h);return`${id.toUpperCase()} z${p.zLevel} · region ${region?.id??'main'} · transition ${transition?.id??'—'} · cooldown ${Math.ceil(p.transitionCooldownMs)} · ${p.zOffset>0?'AIRBORNE':'grounded'} · collision z${p.zLevel}`;};return{tick:s.tick,mapId:s.map.id,mapSize:`${s.map.width}×${s.map.height}`,objects:s.map.objectLayers.length,projectiles:s.projectiles.length,effects:s.visualEffects.length,pickups:s.pickups.length,role:this.activeMode?.kind??'offline-local',p1Vertical:vertical('p1'),p2Vertical:vertical('p2')};}
  togglePause():void{const online=this.activeMode?.kind==='host-online'||this.activeMode?.kind==='guest-online';if(this.lifecycle.state.phase==='playing'){this.lifecycle.pause();this.audio.play('match.pause');if(online)this.network.sendPause(this.activeMode?.kind==='host-online'?'p1':'p2',this.stateService.state.tick);}else if(this.lifecycle.state.phase==='paused'){this.lifecycle.resume();this.audio.play('match.resume');if(online)this.network.sendResume(this.activeMode?.kind==='host-online'?'p1':'p2',this.stateService.state.tick);}}
  rematch():void{if(this.activeMode?.kind==='offline-local'||this.activeMode?.kind==='mock-host-demo'){const state=this.lifecycle.rematch(this.stateService.state);this.stateService.startState(state);if(this.activeMode.kind==='mock-host-demo'){this.interpolation.clear();this.latestDemoSnapshot=undefined;this.demoPlayers=[];this.mockHost.start(state,this.activeMode.config);}return;}const me=this.activeMode?.kind==='host-online'?'p1':'p2';if(this.peerRematchRequested){this.network.acceptRematch(me);this.resetForRematch();}else this.network.requestRematch(me);}
  goToLobby():void{if(this.activeMode?.kind!=='offline-local')this.network.returnToLobby(this.activeMode?.kind==='host-online'?'p1':'p2');this.returnLobby.emit();}
  private resetForRematch(){this.stateService.startState(this.lifecycle.rematch(this.stateService.state));this.peerRematchRequested=false;}
  private handleLifecycleMessage(m:MultiplayerMessage):void{if(m.type==='pause')this.lifecycle.pause();else if(m.type==='resume')this.lifecycle.resume(m.countdownMs);else if(m.type==='round-over')this.lifecycle.forceMatchOver(m.winnerId);else if(m.type==='rematch-request')this.peerRematchRequested=true;else if(m.type==='rematch-accept')this.resetForRematch();else if(m.type==='return-to-lobby')this.returnLobby.emit();}

  private resizeCanvas = (): void => {
    if (!this.context) {
      return;
    }

    const canvas = this.canvasRef.nativeElement;
    const ratio = window.devicePixelRatio || 1;
    const width = canvas.clientWidth || 960;
    const height = canvas.clientHeight || 640;
    canvas.width = Math.floor(width * ratio);
    canvas.height = Math.floor(height * ratio);
    this.context.setTransform(ratio, 0, 0, ratio, 0, 0);
    this.render();
  };

  private render(): void {
    if (!this.context) {
      return;
    }

    const canvas = this.canvasRef.nativeElement;
    const width = canvas.clientWidth || 960;
    const height = canvas.clientHeight || 640;
    const hosted=this.activeMode?.kind==='mock-host-demo'||this.activeMode?.kind==='websocket-hosted',cameraMode=hosted?'single-local-player' as const:'split-screen' as const;if(hosted&&this.latestDemoSnapshot){const delay=this.activeMode?.kind==='mock-host-demo'||this.activeMode?.kind==='websocket-hosted'?this.activeMode.config.interpolationDelayMs:100,sampled=this.interpolation.sample(this.latestDemoSnapshot.serverTimeMs-delay);if(sampled){const localId=this.activeMode?.kind==='websocket-hosted'?this.websocket?.assignedPlayerId:'nibbles',local=this.latestDemoSnapshot.players.find(p=>p.id===localId);this.demoPlayers=sampled.players.map(p=>p.id===localId&&local?local:p);}}if(!this.debugOverlay){this.renderer.render(this.context,this.stateService.state,width,height,cameraMode,this.demoPlayers);return;}const started=performance.now();this.renderer.render(this.context,this.stateService.state,width,height,cameraMode,this.demoPlayers);this.renderMs=performance.now()-started;this.frames++;const now=performance.now();if(now-this.fpsSince>=500){this.fps=Math.round(this.frames*1000/(now-this.fpsSince));this.frames=0;this.fpsSince=now;}
  }
  private acceptDemoSnapshot(snapshot:AuthoritativeMatchSnapshot){if(this.connectionLost||!this.interpolation.push(snapshot))return;this.latestDemoSnapshot=snapshot;this.demoPlayers=snapshot.players;this.lastSnapshotReceivedAt=performance.now();if(snapshot.state)applySnapshot(this.stateService.state,snapshot.state);}
}
function toNetworkInput(i:{up:boolean;down:boolean;left:boolean;right:boolean;fire:boolean}):NetworkPlayerInput{const x=(i.right?1:0)-(i.left?1:0),y=(i.down?1:0)-(i.up?1:0),l=Math.hypot(x,y)||1;return{...i,aimX:x/l,aimY:y/l};}
