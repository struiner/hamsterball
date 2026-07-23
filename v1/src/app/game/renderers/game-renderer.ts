import { Rect } from '../models/arena.model';
import { GameState } from '../models/game-state.model';
import { Camera, cameraForPlayer } from '../systems/minimap.system';
import { SpriteAtlasService } from '../services/sprite-atlas.service';
import { MinimapRenderer } from './minimap-renderer';
import { PlayerRenderer } from './player-renderer';
import { ProjectileRenderer } from './projectile-renderer';
import { UiRenderer } from './ui-renderer';
import { WorldRenderer } from './world-renderer';
import { EffectsRenderer } from './effects-renderer';
import { DEFAULT_HEIGHT_BADGES,DEFAULT_VERTICAL_EFFECTS,HeightBadgeSettings,VerticalEffectsSettings } from '../models/vertical-readability.model';
import { effectScale } from '../models/vertical-readability.helpers';
import { CameraMode,DemoPlayerSnapshot,MULTIPLAYER_CAPACITY } from '../../multiplayer/models/multiplayer-demo.model';

interface Viewport extends Rect {
  camera: Camera;
  label: string;
  playerId:'p1'|'p2';
}

export class GameRenderer {
  private readonly worldRenderer: WorldRenderer;
  private readonly playerRenderer:PlayerRenderer;
  private readonly projectileRenderer:ProjectileRenderer;
  private readonly effectsRenderer=new EffectsRenderer();
  private readonly minimapRenderer: MinimapRenderer;
  private readonly uiRenderer: UiRenderer;

  constructor(atlas: SpriteAtlasService,private readonly motion={reducedMotion:false,screenShake:true},private readonly readability:{heightBadges:HeightBadgeSettings;verticalEffects:VerticalEffectsSettings}={heightBadges:DEFAULT_HEIGHT_BADGES,verticalEffects:DEFAULT_VERTICAL_EFFECTS}) {
    this.playerRenderer=new PlayerRenderer(atlas);
    this.projectileRenderer=new ProjectileRenderer(atlas);
    this.worldRenderer = new WorldRenderer(atlas);
    this.minimapRenderer = new MinimapRenderer(atlas);
    this.uiRenderer = new UiRenderer(atlas);
  }

  render(context: CanvasRenderingContext2D, state: GameState, width: number, height: number, cameraMode:CameraMode='split-screen',demoPlayers:DemoPlayerSnapshot[]=[]): void {
    context.clearRect(0, 0, width, height);
    context.fillStyle = '#070a10';
    context.fillRect(0, 0, width, height);

    if(cameraMode==='single-local-player'){
      const camera=cameraForPlayer(state.players.p1,width,height,state);
      const visible=demoPlayers.slice(0,MULTIPLAYER_CAPACITY.maxPlayersRendered);this.drawViewport(context,state,{x:0,y:0,w:width,h:height,camera,label:'Nibbles · Mock Host Client',playerId:'p1'},visible);
      this.uiRenderer.drawSinglePlayerHud(context,state,width,visible);
      this.minimapRenderer.draw(context,state,this.singleMinimapRect(width,height),{p1:camera},visible);
      return;
    }
    const halfWidth = Math.floor(width / 2);
    const leftCamera = cameraForPlayer(state.players.p1, halfWidth, height, state);
    const rightCamera = cameraForPlayer(state.players.p2, width - halfWidth, height, state);
    const left: Viewport = { x: 0, y: 0, w: halfWidth - 3, h: height, camera: leftCamera, label: 'Nibbles',playerId:'p1' };
    const right: Viewport = { x: halfWidth + 3, y: 0, w: width - halfWidth - 3, h: height, camera: rightCamera, label: 'Pickles',playerId:'p2' };

    this.drawViewport(context, state, left);
    this.drawViewport(context, state, right);

    context.fillStyle = '#05070c';
    context.fillRect(halfWidth - 3, 0, 6, height);
    context.strokeStyle = 'rgba(255,255,255,0.14)';
    context.beginPath();
    context.moveTo(halfWidth, 0);
    context.lineTo(halfWidth, height);
    context.stroke();

    this.uiRenderer.drawHud(context, state, width);
    this.minimapRenderer.draw(context, state, this.minimapRect(width, height), {
      p1: leftCamera,
      p2: rightCamera
    });
  }

  private drawViewport(context: CanvasRenderingContext2D, state: GameState, viewport: Viewport,demoPlayers?:DemoPlayerSnapshot[]): void {
    context.save();
    context.beginPath();
    context.rect(viewport.x, viewport.y, viewport.w, viewport.h);
    context.clip();

    context.translate(viewport.x - viewport.camera.x, viewport.y - viewport.camera.y);
    const shake=state.visualEffects.find(e=>e.type==='screen-shake');if(shake&&this.motion.screenShake&&!this.motion.reducedMotion){const power=(1-shake.ageMs/shake.lifeMs)*5*shake.intensity*effectScale(this.readability.verticalEffects.bounceShake);context.translate(Math.sin(shake.ageMs*.11)*power,Math.cos(shake.ageMs*.13)*power);}
    this.worldRenderer.drawFloor(context, state);
    this.worldRenderer.drawHidingSpots(context, state);
    this.worldRenderer.drawTransitionHints(context,state,state.players[viewport.playerId],this.readability.verticalEffects.transitionHints);

    for (const splat of state.splats) {
      this.projectileRenderer.drawSplat(context, splat);
    }

    for (const pickup of state.pickups) {
      this.worldRenderer.drawPickup(context, pickup);
    }

    for (const projectile of state.projectiles.filter(p=>(p.zLevel??0)<=0)) {
      this.projectileRenderer.drawProjectile(context, projectile, state.elapsedMs);
    }

    if(!demoPlayers)for (const player of Object.values(state.players).filter(p=>p.zLevel<=0))this.playerRenderer.draw(context, player,state.elapsedMs,this.readability.heightBadges);
    else for(const player of demoPlayers.filter(p=>p.zLevel<=0))this.playerRenderer.drawDemoPlayer(context,player,state.elapsedMs);

    // Furniture canopies render over actors so traversing their concealment
    // zones genuinely hides an entire hamsterball.
    this.worldRenderer.drawObstacles(context, state);

    // Elevated actors render after furniture canopies: they are standing on
    // the authored platform surface, never underneath the level-0 furniture.
    for(const projectile of state.projectiles.filter(p=>(p.zLevel??0)>0))this.projectileRenderer.drawProjectile(context,projectile,state.elapsedMs);
    if(!demoPlayers)for(const player of Object.values(state.players).filter(p=>p.zLevel>0))this.playerRenderer.draw(context,player,state.elapsedMs,this.readability.heightBadges);
    else for(const player of demoPlayers.filter(p=>p.zLevel>0))this.playerRenderer.drawDemoPlayer(context,player,state.elapsedMs);

    for (const impact of state.impacts) {
      this.projectileRenderer.drawImpact(context, impact);
    }
    for(const effect of state.visualEffects)this.effectsRenderer.draw(context,effect);

    context.restore();

    context.save();
    context.fillStyle = 'rgba(8, 12, 18, 0.58)';
    context.fillRect(viewport.x + 14, viewport.y + 92, 112, 28);
    context.fillStyle = '#fff2c8';
    context.font = '800 13px ui-monospace, monospace';
    context.fillText(viewport.label, viewport.x + 26, viewport.y + 111);
    context.restore();
  }

  private minimapRect(width: number, height: number): Rect {
    const mapWidth = Math.min(310, Math.max(230, width * 0.28));
    const mapHeight = Math.round(mapWidth * 0.62);
    return {
      x: width / 2 - mapWidth / 2,
      y: height - mapHeight - 18,
      w: mapWidth,
      h: mapHeight
    };
  }
  private singleMinimapRect(width:number,height:number):Rect{const w=Math.min(260,Math.max(190,width*.22)),h=Math.round(w*.62);return{x:width-w-20,y:height-h-20,w,h};}
}
