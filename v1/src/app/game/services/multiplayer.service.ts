import { Injectable } from '@angular/core';
import { BehaviorSubject, Subject } from 'rxjs';
import { PlayerInput } from '../models/player.model';
import { SerializableGameState } from '../models/game-state.model';

export type MultiplayerConnectionStatus = 'offline' | 'connecting' | 'connected' | 'failed' | 'closed';

export type MultiplayerMessage =
  | { type: 'hello'; version: number }
  | { type: 'arena-seed'; seed: number }
  | { type: 'input'; playerId: string; input: PlayerInput; tick: number }
  | { type: 'state'; tick: number; state: SerializableGameState }
  | { type: 'ping'; t: number }
  | { type: 'pong'; t: number };

@Injectable({ providedIn: 'root' })
export class MultiplayerService {
  readonly status$ = new BehaviorSubject<MultiplayerConnectionStatus>('offline');
  readonly messages$ = new Subject<MultiplayerMessage>();

  private peer: RTCPeerConnection | null = null;
  private channel: RTCDataChannel | null = null;

  async createHostOffer(): Promise<string> {
    this.close();
    this.status$.next('connecting');
    const peer = this.createPeer();
    this.channel = peer.createDataChannel('hamsterball');
    this.bindChannel(this.channel);
    const offer = await peer.createOffer();
    await peer.setLocalDescription(offer);
    await this.waitForIce(peer);
    return JSON.stringify(peer.localDescription);
  }

  async joinOffer(remoteOfferText: string): Promise<string> {
    this.close();
    this.status$.next('connecting');
    const peer = this.createPeer();
    peer.ondatachannel = (event) => {
      this.channel = event.channel;
      this.bindChannel(this.channel);
    };
    await peer.setRemoteDescription(parseSessionDescription(remoteOfferText, 'offer'));
    const answer = await peer.createAnswer();
    await peer.setLocalDescription(answer);
    await this.waitForIce(peer);
    return JSON.stringify(peer.localDescription);
  }

  async acceptAnswer(remoteAnswerText: string): Promise<void> {
    if (!this.peer) {
      throw new Error('Create an offer before accepting an answer.');
    }
    await this.peer.setRemoteDescription(parseSessionDescription(remoteAnswerText, 'answer'));
  }

  send(message: MultiplayerMessage): void {
    if (this.channel?.readyState === 'open') {
      this.channel.send(JSON.stringify(message));
    }
  }

  close(): void {
    this.channel?.close();
    this.peer?.close();
    this.channel = null;
    this.peer = null;
    if (this.status$.value !== 'offline') {
      this.status$.next('closed');
    }
  }

  private createPeer(): RTCPeerConnection {
    const peer = new RTCPeerConnection({
      iceServers: [{ urls: 'stun:stun.l.google.com:19302' }]
    });
    peer.onconnectionstatechange = () => {
      if (peer.connectionState === 'connected') {
        this.status$.next('connected');
      } else if (peer.connectionState === 'failed' || peer.connectionState === 'disconnected') {
        this.status$.next('failed');
      } else if (peer.connectionState === 'closed') {
        this.status$.next('closed');
      }
    };
    this.peer = peer;
    return peer;
  }

  private bindChannel(channel: RTCDataChannel): void {
    channel.onopen = () => {
      this.status$.next('connected');
      this.send({ type: 'hello', version: 1 });
    };
    channel.onclose = () => this.status$.next('closed');
    channel.onerror = () => this.status$.next('failed');
    channel.onmessage = (event: MessageEvent<string>) => {
      const message = parseMultiplayerMessage(event.data);
      if (message) {
        this.messages$.next(message);
      }
    };
  }

  private waitForIce(peer: RTCPeerConnection): Promise<void> {
    if (peer.iceGatheringState === 'complete') {
      return Promise.resolve();
    }

    return new Promise((resolve) => {
      const timeout = window.setTimeout(resolve, 1500);
      const handleStateChange = () => {
        if (peer.iceGatheringState === 'complete') {
          window.clearTimeout(timeout);
          peer.removeEventListener('icegatheringstatechange', handleStateChange);
          resolve();
        }
      };
      peer.addEventListener('icegatheringstatechange', handleStateChange);
    });
  }
}

export function parseMultiplayerMessage(text: string): MultiplayerMessage | null {
  try {
    return validateMultiplayerMessage(JSON.parse(text));
  } catch {
    return null;
  }
}

export function validateMultiplayerMessage(value: unknown): MultiplayerMessage | null {
  if (!isRecord(value) || typeof value['type'] !== 'string') {
    return null;
  }

  switch (value['type']) {
    case 'hello':
      return typeof value['version'] === 'number' ? { type: 'hello', version: value['version'] } : null;
    case 'arena-seed':
      return typeof value['seed'] === 'number' ? { type: 'arena-seed', seed: value['seed'] } : null;
    case 'input':
      return typeof value['playerId'] === 'string' &&
        typeof value['tick'] === 'number' &&
        isPlayerInput(value['input'])
        ? { type: 'input', playerId: value['playerId'], input: value['input'], tick: value['tick'] }
        : null;
    case 'state':
      return typeof value['tick'] === 'number' && isRecord(value['state'])
        ? ({ type: 'state', tick: value['tick'], state: value['state'] as unknown as SerializableGameState })
        : null;
    case 'ping':
      return typeof value['t'] === 'number' ? { type: 'ping', t: value['t'] } : null;
    case 'pong':
      return typeof value['t'] === 'number' ? { type: 'pong', t: value['t'] } : null;
    default:
      return null;
  }
}

function parseSessionDescription(text: string, expectedType: RTCSdpType): RTCSessionDescriptionInit {
  const value = JSON.parse(text) as Partial<RTCSessionDescriptionInit>;
  if (value.type !== expectedType || typeof value.sdp !== 'string') {
    throw new Error(`Expected a valid ${expectedType} session description.`);
  }
  return { type: value.type, sdp: value.sdp };
}

function isPlayerInput(value: unknown): value is PlayerInput {
  return (
    isRecord(value) &&
    typeof value['up'] === 'boolean' &&
    typeof value['down'] === 'boolean' &&
    typeof value['left'] === 'boolean' &&
    typeof value['right'] === 'boolean' &&
    typeof value['fire'] === 'boolean'
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object';
}
