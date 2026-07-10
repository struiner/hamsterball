import { parseMultiplayerMessage, validateMultiplayerMessage } from './multiplayer.service';

describe('multiplayer message validation', () => {
  it('rejects unknown message types', () => {
    expect(validateMultiplayerMessage({ type: 'teleport', x: 1 })).toBeNull();
  });

  it('rejects malformed input messages', () => {
    expect(validateMultiplayerMessage({ type: 'input', playerId: 'p1', tick: 1, input: { up: true } })).toBeNull();
  });

  it('accepts valid ping messages from JSON', () => {
    expect(parseMultiplayerMessage(JSON.stringify({ type: 'ping', t: 42 }))).toEqual({ type: 'ping', t: 42 });
  });
});
