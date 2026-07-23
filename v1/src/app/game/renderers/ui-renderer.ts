import { GameState } from '../models/game-state.model';
import { PlayerState } from '../models/player.model';
import { WEAPONS } from '../models/weapon.model';
import { SpriteAtlasService } from '../services/sprite-atlas.service';
import { DemoPlayerSnapshot } from '../../multiplayer/models/multiplayer-demo.model';

export class UiRenderer {
  constructor(private readonly atlas: SpriteAtlasService) {}

  drawHud(context: CanvasRenderingContext2D, state: GameState, width: number): void {
    this.drawPlayerHud(context, state.players.p1, 18, 16, 'hud.player_panel.left');
    this.drawPlayerHud(context, state.players.p2, width - 318, 16, 'hud.player_panel.right');
    this.atlas.draw(context, 'hud.timer_panel.center', width / 2 - 76, 16, {
      width: 152,
      height: 50,
      fallbackWidth: 152,
      fallbackHeight: 50
    });

    context.fillStyle = '#fff2c8';
    context.font = '700 16px ui-monospace, monospace';
    context.textAlign = 'center';
    context.fillText(`${state.players.p1.score} : ${state.players.p2.score}`, width / 2, 48);
    context.textAlign = 'left';
  }

  drawSinglePlayerHud(context:CanvasRenderingContext2D,state:GameState,width:number,players:DemoPlayerSnapshot[]):void {
    this.drawPlayerHud(context,state.players.p1,18,16,'hud.player_panel.left');
    const remotes=players.slice(1,8),row=24,height=28+remotes.length*row;context.fillStyle='rgba(8,12,18,.82)';context.fillRect(width-238,18,220,height);
    context.fillStyle='#fff2c8';context.font='800 12px ui-monospace, monospace';context.fillText(`REMOTE ROSTER · ${remotes.length}`,width-224,38);
    remotes.forEach((p,index)=>{context.fillStyle=index%2?'#ffd2e4':'#dff8ff';context.fillText(`${p.displayName.padEnd(8)} HP ${p.health}/${p.maxHealth}  ${p.score}pt  z${p.zLevel}`,width-224,60+index*row);});
  }

  private drawPlayerHud(
    context: CanvasRenderingContext2D,
    player: PlayerState,
    x: number,
    y: number,
    spriteId: string
  ): void {
    this.atlas.draw(context, spriteId, x, y, { width: 300, height: 74, fallbackWidth: 300, fallbackHeight: 74 });
    const weapon = WEAPONS[player.weaponId];
    this.atlas.draw(context, weapon.iconSpriteId, x + 18, y + 19, { width: 34, height: 34, fallbackWidth: 34, fallbackHeight: 34 });

    context.fillStyle = '#fff2c8';
    context.font = '800 15px ui-monospace, monospace';
    context.fillText(player.name, x + 64, y + 25);

    context.font = '700 13px ui-monospace, monospace';
    context.fillStyle = player.respawnTimerMs > 0 ? '#ffe391' : '#dff8ff';
    context.fillText(`HP ${Math.max(0, player.hp)}/${player.maxHp}`, x + 64, y + 45);
    context.fillStyle = '#ffd2e4';
    context.fillText(weapon.name, x + 64, y + 63);
  }
}
