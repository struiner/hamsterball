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

  readonly statusText = 'Local split-screen: WASD + Space / Arrows + Enter';
  atlasStatus: SpriteAtlasLoadStatus = 'idle';
  startupError='';
  latencyMs:number|null=null;networkStatus='offline';private remoteInput:NetworkPlayerInput|null=null;private networkInputSequence=0;
  lifecycleState!:MatchLifecycleState;peerRematchRequested=false;highContrast=false;connectionLost=false;debugOverlay=false;showVerticalTutorial=false;fps=0;renderMs=0;private activeMode?:MatchMode;private countdownSecond=-1;private frames=0;private fpsSince=performance.now();

  private context!: CanvasRenderingContext2D;
  private readonly input = new InputTracker();
  private readonly renderer: GameRenderer;
  private readonly settings:GameSettings;

  constructor(
    private readonly gameLoop: GameLoopService,
    private readonly stateService: GameStateService,
    private readonly atlas: SpriteAtlasService
    ,private readonly startup:MatchStartupService,private readonly network:NetworkMatchService,private readonly lifecycle:MatchLifecycleService,private readonly settingsStorage:SettingsStorageService,private readonly audio:AudioService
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
    const mode=this.matchMode??(this.mapSelection?{kind:'offline-local' as const,selection:this.mapSelection}:undefined);if(mode?.kind==='host-online'){const result=await firstValueFrom(this.network.startHost(mode.selection));if(!result.ok){this.startupError=result.error;return;}this.stateService.startState(result.state);}else if(mode?.kind==='guest-online'){try{const result=await firstValueFrom(this.network.startGuest());if(!result.ok){this.startupError=result.error;return;}this.stateService.startState(result.state);}catch(e){this.startupError=e instanceof Error?e.message:String(e);return;}}else if(mode){const result=await firstValueFrom(this.startup.startLocalMatch(mode.selection));if(!result.ok){this.startupError=result.error.message;return;}this.stateService.startState(result.state);}else this.stateService.reset();
    this.activeMode=mode;this.showVerticalTutorial=mapHasVerticality(this.stateService.state.map)&&!this.settings.verticalTutorialDismissed;this.lifecycle.start(mode?.kind==='host-online'?'host':mode?.kind==='guest-online'?'guest':'offline-local');this.lifecycle.state$.subscribe(s=>{this.lifecycleState=s;if(s.phase==='countdown'){const second=Math.ceil((s.countdownMs??0)/1000);if(second!==this.countdownSecond){this.countdownSecond=second;this.audio.play(second===0?'match.countdown.start':'match.countdown.tick');}}});
    this.network.remoteInput$.subscribe(m=>this.remoteInput=m.input);this.network.snapshots$.subscribe(m=>{if(mode?.kind==='guest-online'&&!this.connectionLost)applySnapshot(this.stateService.state,m.state);});this.network.latencyMs$.subscribe(x=>this.latencyMs=x);this.network.status$.subscribe(x=>{this.networkStatus=x;if(mode?.kind!=='offline-local'&&(x==='failed'||x==='closed')){this.connectionLost=true;this.lifecycle.pause();}});this.network.lifecycleMessages$.subscribe(m=>this.handleLifecycleMessage(m));
    this.resizeCanvas();
    this.input.start();
    window.addEventListener('resize', this.resizeCanvas);

    void this.atlas.whenReady().then(() => {
      this.atlasStatus = this.atlas.status;
      this.render();
    });

    this.gameLoop.start(
      (dtMs) => {this.lifecycle.update(dtMs);if(this.input.consumePauseRequest())this.togglePause();if(this.lifecycle.state.phase!=='playing')return;const inputs=this.input.snapshot();if(mode?.kind==='guest-online'){this.network.sendInput(toNetworkInput(inputs.p2),this.networkInputSequence++);return;}if(mode?.kind==='host-online'){this.stateService.step(hostInputs(inputs,this.remoteInput),dtMs);if(this.stateService.state.tick%4===0)this.network.sendSnapshot(this.stateService.state,this.stateService.state.tick);}else this.stateService.step(inputs,dtMs);const winner=this.lifecycle.checkVictory(this.stateService.state);if(winner){this.audio.play('match.victory');if(mode?.kind==='host-online')this.network.sendRoundOver(winner,this.stateService.state);}},
      () => this.render()
    );
  }

  ngOnDestroy(): void {
    this.gameLoop.stop();
    this.input.stop();
    if(this.activeMode?.kind!=='offline-local')this.network.close();
    window.removeEventListener('resize', this.resizeCanvas);
  }

  backToMenu(): void {
    this.exit.emit();
  }
  dismissVerticalTutorial(permanent:boolean):void{this.showVerticalTutorial=false;if(permanent){this.settings.verticalTutorialDismissed=true;this.settingsStorage.save(this.settings);}}
  get verticalStatsSummary(){const state=this.stateService.state;if(!mapHasVerticality(state.map)||!state.verticalStats||(!this.settings.showVerticalStatsAfterMatch&&!this.debugOverlay))return null;return summarizeVerticalStats(state.verticalStats);}
  @HostListener('window:keydown',['$event'])toggleDebug(event:KeyboardEvent){if(event.key==='F3'){event.preventDefault();this.debugOverlay=!this.debugOverlay;}}
  get debugStats(){const s=this.stateService.state,vertical=(id:'p1'|'p2')=>{const p=s.players[id],region=s.map.heightRegions?.find(r=>r.zLevel===p.zLevel&&p.x>=r.x&&p.x<=r.x+r.w&&p.y>=r.y&&p.y<=r.y+r.h),transition=s.map.verticalTransitions?.find(t=>t.fromLevel===p.zLevel&&p.x>=t.x&&p.x<=t.x+t.w&&p.y>=t.y&&p.y<=t.y+t.h);return`${id.toUpperCase()} z${p.zLevel} · region ${region?.id??'main'} · transition ${transition?.id??'—'} · cooldown ${Math.ceil(p.transitionCooldownMs)} · ${p.zOffset>0?'AIRBORNE':'grounded'} · collision z${p.zLevel}`;};return{tick:s.tick,mapId:s.map.id,mapSize:`${s.map.width}×${s.map.height}`,objects:s.map.objectLayers.length,projectiles:s.projectiles.length,effects:s.visualEffects.length,pickups:s.pickups.length,role:this.activeMode?.kind??'offline-local',p1Vertical:vertical('p1'),p2Vertical:vertical('p2')};}
  togglePause():void{const online=this.activeMode?.kind!=='offline-local';if(this.lifecycle.state.phase==='playing'){this.lifecycle.pause();this.audio.play('match.pause');if(online)this.network.sendPause(this.activeMode?.kind==='host-online'?'p1':'p2',this.stateService.state.tick);}else if(this.lifecycle.state.phase==='paused'){this.lifecycle.resume();this.audio.play('match.resume');if(online)this.network.sendResume(this.activeMode?.kind==='host-online'?'p1':'p2',this.stateService.state.tick);}}
  rematch():void{if(this.activeMode?.kind==='offline-local'){this.stateService.startState(this.lifecycle.rematch(this.stateService.state));return;}const me=this.activeMode?.kind==='host-online'?'p1':'p2';if(this.peerRematchRequested){this.network.acceptRematch(me);this.resetForRematch();}else this.network.requestRematch(me);}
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
    if(!this.debugOverlay){this.renderer.render(this.context,this.stateService.state,width,height);return;}const started=performance.now();this.renderer.render(this.context,this.stateService.state,width,height);this.renderMs=performance.now()-started;this.frames++;const now=performance.now();if(now-this.fpsSince>=500){this.fps=Math.round(this.frames*1000/(now-this.fpsSince));this.frames=0;this.fpsSince=now;}
  }
}
function toNetworkInput(i:{up:boolean;down:boolean;left:boolean;right:boolean;fire:boolean}):NetworkPlayerInput{const x=(i.right?1:0)-(i.left?1:0),y=(i.down?1:0)-(i.up?1:0),l=Math.hypot(x,y)||1;return{...i,aimX:x/l,aimY:y/l};}
