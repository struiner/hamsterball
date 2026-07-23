import { GameState } from '../models/game-state.model';
import { ProjectileState, SplatState } from '../models/projectile.model';
import { PlayerInputMap, PLAYER_IDS, otherPlayerId } from '../models/player.model';
import { WEAPONS } from '../models/weapon.model';
import { circleRectOverlap } from './collision.system';
import { GAME_BALANCE } from '../config/game-balance.config';
import { addVisualEffect } from './effects.system';
import { createVerticalPlaytestStats } from '../models/vertical-playtest-stats.model';

export function updateWeapons(state: GameState, inputs: PlayerInputMap, dtMs: number): void {
  for (const playerId of PLAYER_IDS) {
    const player = state.players[playerId];
    player.cooldownMs = Math.max(0, player.cooldownMs - dtMs);

    if (player.respawnTimerMs > 0 || !inputs[playerId].fire || player.cooldownMs > 0) {
      continue;
    }

    fireWeapon(state, playerId);
  }

  updateProjectiles(state, dtMs);
  updateSplats(state, dtMs);
  updateImpacts(state, dtMs);
}

export function fireWeapon(state: GameState, playerId: 'p1' | 'p2'): void {
  const player = state.players[playerId];
  const config = WEAPONS[player.weaponId];
  const aimLength = Math.hypot(player.aimX, player.aimY) || 1;
  const aimX = player.aimX / aimLength;
  const aimY = player.aimY / aimLength;

  if (config.id === 'crumb') {
    state.projectiles.push({
      id: `mine-${state.tick}-${playerId}`,
      weaponId: config.id,
      ownerId: playerId,
      x: player.x - aimX * 30,
      y: player.y - aimY * 30,
      zLevel: player.zLevel,
      vx: 0,
      vy: 0,
      radius: config.projectileRadius,
      lifeMs: config.lifeMs,
      damage: config.damage,
      bouncesRemaining: 0,
      armedAtMs: state.elapsedMs + GAME_BALANCE.mineArmingMs
    });
  } else {
    state.projectiles.push({
      id: `shot-${state.tick}-${playerId}-${state.projectiles.length}`,
      weaponId: config.id,
      ownerId: playerId,
      x: player.x + aimX * (player.radius + config.projectileRadius + 2),
      y: player.y + aimY * (player.radius + config.projectileRadius + 2),
      zLevel: player.zLevel,
      vx: aimX * config.speed,
      vy: aimY * config.speed,
      radius: config.projectileRadius,
      lifeMs: config.lifeMs,
      damage: config.damage,
      bouncesRemaining: config.id === 'bubble' ? 2 : 0,
      armedAtMs: 0
    });
  }

  player.cooldownMs = config.cooldownMs;
}

function updateProjectiles(state: GameState, dtMs: number): void {
  const dt = dtMs / 1000;

  for (let index = state.projectiles.length - 1; index >= 0; index -= 1) {
    const projectile = state.projectiles[index];
    const oldX = projectile.x;
    const oldY = projectile.y;
    projectile.x += projectile.vx * dt;
    projectile.y += projectile.vy * dt;
    projectile.lifeMs -= dtMs;

    if (projectile.weaponId === 'crumb') {
      handleMine(state, projectile, index);
      continue;
    }

    const obstacle = state.map.collisionRects.find((candidate) => (candidate.zLevel ?? 0) === (projectile.zLevel??0) &&
      circleRectOverlap(projectile.x, projectile.y, projectile.radius, candidate)
    );
    if (obstacle) {
      if (projectile.weaponId === 'bubble' && projectile.bouncesRemaining > 0) {
        const crossedVertical = oldX < obstacle.x || oldX > obstacle.x + obstacle.w;
        if (crossedVertical) {
          projectile.vx *= -1;
        } else {
          projectile.vy *= -1;
        }
        projectile.x = oldX + projectile.vx * dt * 0.35;
        projectile.y = oldY + projectile.vy * dt * 0.35;
        projectile.bouncesRemaining -= 1;
        addImpact(state, projectile.x, projectile.y, '#b6ecff');
      } else {
        if (projectile.weaponId === 'jam') {
          addSplat(state, projectile.x, projectile.y);
        }
        addImpact(state, projectile.x, projectile.y, projectile.weaponId === 'jam' ? '#ff73b7' : '#f6d78a');
        state.projectiles.splice(index, 1);
      }
      continue;
    }

    const target = state.players[otherPlayerId(projectile.ownerId)];
    const overlapsTarget=Math.hypot(target.x-projectile.x,target.y-projectile.y)<target.radius+projectile.radius;
    if(!projectile.heightMismatchNotified&&target.respawnTimerMs===0&&target.zLevel!==(projectile.zLevel??0)&&overlapsTarget){projectile.heightMismatchNotified=true;state.verticalStats??=createVerticalPlaytestStats();state.verticalStats.heightMismatchNearMisses++;const level=state.verticalEffects?.heightMismatchFeedback??'normal';if(level!=='off')addVisualEffect(state.visualEffects,'pickup-sparkle',projectile.x,projectile.y,target.zLevel>(projectile.zLevel??0)?'#ffe49a':'#8acbff',level==='reduced'?100:180,level==='reduced'?.16:.35);}
    if (
      target.respawnTimerMs === 0 && target.zLevel === (projectile.zLevel??0) &&
      overlapsTarget
    ) {
      if (target.invincibleTimerMs > 0) {
        addImpact(state, projectile.x, projectile.y, '#7ee7ff');
        state.projectiles.splice(index, 1);
        continue;
      }
      target.hp -= projectile.damage;
      target.animation.hitFlashMs = 180;
      if (projectile.weaponId === 'jam') {
        target.slowTimerMs = GAME_BALANCE.jamSlowMs;
        addSplat(state, projectile.x, projectile.y);
      }
      addImpact(state, projectile.x, projectile.y, projectile.weaponId === 'bubble' ? '#b6ecff' : '#ff73b7');
      state.projectiles.splice(index, 1);
      continue;
    }

    if (
      projectile.lifeMs <= 0 ||
      projectile.x < -80 ||
      projectile.y < -80 ||
      projectile.x > state.map.width + 80 ||
      projectile.y > state.map.height + 80
    ) {
      state.projectiles.splice(index, 1);
    }
  }
}

function handleMine(state: GameState, mine: ProjectileState, index: number): void {
  const enemy = state.players[otherPlayerId(mine.ownerId)];
  if (mine.lifeMs <= 0) {
    state.projectiles.splice(index, 1);
    return;
  }

  if (state.elapsedMs < mine.armedAtMs || enemy.respawnTimerMs > 0) {
    return;
  }

  if (enemy.zLevel === (mine.zLevel??0) && Math.hypot(enemy.x - mine.x, enemy.y - mine.y) < enemy.radius + mine.radius + 6) {
    if (enemy.invincibleTimerMs > 0) { addImpact(state, mine.x, mine.y, '#7ee7ff'); state.projectiles.splice(index, 1); return; }
    enemy.hp -= mine.damage;
    enemy.slowTimerMs = GAME_BALANCE.jamSlowMs;
    enemy.animation.hitFlashMs = 220;
    addSplat(state, mine.x, mine.y);
    addImpact(state, mine.x, mine.y, '#f2c878');
    state.projectiles.splice(index, 1);
  }
}

function updateSplats(state: GameState, dtMs: number): void {
  for (let index = state.splats.length - 1; index >= 0; index -= 1) {
    const splat = state.splats[index];
    if (state.elapsedMs >= splat.expiresAtMs) {
      state.splats.splice(index, 1);
      continue;
    }

    for (const playerId of PLAYER_IDS) {
      const player = state.players[playerId];
      if (player.zLevel === (splat.zLevel??0) && Math.hypot(player.x - splat.x, player.y - splat.y) < player.radius + splat.radius) {
        player.slowTimerMs = Math.max(player.slowTimerMs, 120);
      }
    }
  }

  for (const splat of state.splats) {
    splat.expiresAtMs -= 0 * dtMs;
  }
}

function updateImpacts(state: GameState, dtMs: number): void {
  for (let index = state.impacts.length - 1; index >= 0; index -= 1) {
    const impact = state.impacts[index];
    impact.ageMs += dtMs;
    if (impact.ageMs >= impact.lifeMs) {
      state.impacts.splice(index, 1);
    }
  }
}

function addSplat(state: GameState, x: number, y: number): SplatState {
  const source=state.projectiles.find(projectile=>Math.hypot(projectile.x-x,projectile.y-y)<1);
  const splat: SplatState = {
    id: `splat-${state.tick}-${state.splats.length}`,
    x,
    y,
    zLevel: source?.zLevel ?? 0,
    radius: GAME_BALANCE.splatRadius,
    expiresAtMs: state.elapsedMs + GAME_BALANCE.splatLifetimeMs
  };
  state.splats.push(splat);
  return splat;
}

function addImpact(state: GameState, x: number, y: number, color: string): void {
  addVisualEffect(state.visualEffects,'hit-burst',x,y,color,360,1);addVisualEffect(state.visualEffects,'screen-shake',x,y,color,180,1);
  state.impacts.push({
    id: `impact-${state.tick}-${state.impacts.length}`,
    x,
    y,
    color,
    ageMs: 0,
    lifeMs: GAME_BALANCE.impactLifetimeMs
  });
}
