import { Injectable } from '@angular/core';
import { BehaviorSubject, Subject } from 'rxjs';
import { NETWORK_CONFIG } from '../config/network.config';
import { MultiplayerMessage } from '../network/multiplayer-protocol.model';
import { parseNetworkMessage,validateNetworkMessage } from '../network/network-message.validator';

export type MultiplayerConnectionStatus = 'offline' | 'connecting' | 'connected' | 'failed' | 'closed';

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
    this.channel = peer.createDataChannel(NETWORK_CONFIG.dataChannelName);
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
      iceServers: [...NETWORK_CONFIG.iceServers]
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
    };
    channel.onclose = () => this.status$.next('closed');
    channel.onerror = () => this.status$.next('failed');
    channel.onmessage = (event: MessageEvent<string>) => {
      const message = parseNetworkMessage(event.data);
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
      const timeout = window.setTimeout(resolve, NETWORK_CONFIG.iceGatheringTimeoutMs);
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
  return parseNetworkMessage(text);
}

export const validateMultiplayerMessage=validateNetworkMessage;

function parseSessionDescription(text: string, expectedType: RTCSdpType): RTCSessionDescriptionInit {
  const value = JSON.parse(text) as Partial<RTCSessionDescriptionInit>;
  if (value.type !== expectedType || typeof value.sdp !== 'string') {
    throw new Error(`Expected a valid ${expectedType} session description.`);
  }
  return { type: value.type, sdp: value.sdp };
}
