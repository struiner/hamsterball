import { PlayerInput } from '../../game/models/player.model';
import { GameState } from '../../game/models/game-state.model';

export function mockRemoteInput(state:GameState):PlayerInput {
  const bot=state.players.p2,target=state.players.p1,dx=target.x-bot.x,dy=target.y-bot.y,distance=Math.hypot(dx,dy);
  const phase=Math.floor(state.tick/180)%4;
  const pursue=distance<720;
  const horizontal=pursue?dx:(phase===0?1:phase===2?-1:0);
  const vertical=pursue?dy:(phase===1?1:phase===3?-1:0);
  bot.aimX=distance>0?dx/distance:1;bot.aimY=distance>0?dy/distance:0;
  return {up:vertical< -24,down:vertical>24,left:horizontal< -24,right:horizontal>24,fire:pursue&&distance<520&&bot.zLevel===target.zLevel&&state.tick%24===0};
}
