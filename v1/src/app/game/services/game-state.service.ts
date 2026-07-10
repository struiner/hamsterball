import { Injectable } from '@angular/core';
import { GameState, SerializableGameState } from '../models/game-state.model';
import { PlayerState } from '../models/player.model';
import { PlayerInputMap } from '../models/player.model';
import { WeaponId } from '../models/weapon.model';
import { createInitialPickups, generateArena } from '../systems/arena-generation.system';
import { updateMovement } from '../systems/movement.system';
import { updatePickups } from '../systems/pickup.system';
import { resolveDefeats } from '../systems/respawn.system';
import { updateWeapons } from '../systems/weapon.system';

@Injectable({ providedIn: 'root' })
export class GameStateService {
  private currentState = createInitialGameState();

  get state(): GameState {
    return this.currentState;
  }

  reset(seed = 20260709): GameState {
    this.currentState = createInitialGameState(seed);
    return this.currentState;
  }

  step(inputs: PlayerInputMap, dtMs: number): GameState {
    this.currentState.elapsedMs += dtMs;
    updateMovement(this.currentState, inputs, dtMs);
    updatePickups(this.currentState, dtMs);
    updateWeapons(this.currentState, inputs, dtMs);
    resolveDefeats(this.currentState);
    this.currentState.tick += 1;
    return this.currentState;
  }

  serializableSnapshot(): SerializableGameState {
    const players = {
      p1: pickSerializablePlayer(this.currentState.players.p1),
      p2: pickSerializablePlayer(this.currentState.players.p2)
    };

    return {
      tick: this.currentState.tick,
      elapsedMs: this.currentState.elapsedMs,
      players,
      pickups: this.currentState.pickups,
      projectiles: this.currentState.projectiles,
      splats: this.currentState.splats
    };
  }
}

export function createInitialGameState(seed = 20260709): GameState {
  const arena = generateArena(seed);
  return {
    tick: 0,
    elapsedMs: 0,
    arena,
    players: {
      p1: createPlayer('p1', 'Nibbles', 'blue', arena.spawns.p1.x, arena.spawns.p1.y, 'bubble', 1),
      p2: createPlayer('p2', 'Pickles', 'pink', arena.spawns.p2.x, arena.spawns.p2.y, 'jam', -1)
    },
    pickups: createInitialPickups(),
    projectiles: [],
    splats: [],
    impacts: []
  };
}

function createPlayer(
  id: PlayerState['id'],
  name: string,
  color: PlayerState['color'],
  x: number,
  y: number,
  weaponId: WeaponId,
  aimX: number
): PlayerState {
  return {
    id,
    name,
    color,
    x,
    y,
    vx: 0,
    vy: 0,
    radius: 24,
    aimX,
    aimY: 0,
    hp: 5,
    maxHp: 5,
    score: 0,
    weaponId,
    hidden: false,
    respawnTimerMs: 0,
    cooldownMs: 0,
    slowTimerMs: 0,
    animation: {
      wobble: 0,
      hitFlashMs: 0
    }
  };
}

function pickSerializablePlayer(player: PlayerState): SerializableGameState['players']['p1'] {
  return {
    x: player.x,
    y: player.y,
    vx: player.vx,
    vy: player.vy,
    hp: player.hp,
    score: player.score,
    weaponId: player.weaponId,
    hidden: player.hidden,
    respawnTimerMs: player.respawnTimerMs
  };
}
