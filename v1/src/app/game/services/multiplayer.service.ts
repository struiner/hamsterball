import { Injectable } from '@angular/core';
import { BehaviorSubject, Subject,filter,firstValueFrom } from 'rxjs';
import { NETWORK_CONFIG } from '../config/network.config';
import { MultiplayerMessage } from '../network/multiplayer-protocol.model';
import { parseNetworkMessage,validateNetworkMessage } from '../network/network-message.validator';
import { SignalingClientService } from '../network/signaling/signaling-client.service';
import { ConnectionDiagnostics } from '../network/connection-diagnostics.model';

export type MultiplayerConnectionStatus = 'offline' | 'connecting' | 'connected' | 'failed' | 'closed';

@Injectable({ providedIn: 'root' })
export class MultiplayerService {
  readonly status$ = new BehaviorSubject<MultiplayerConnectionStatus>('offline');
  readonly messages$ = new Subject<MultiplayerMessage>();
  readonly diagnostics$=new BehaviorSubject<ConnectionDiagnostics>({webrtcState:'none',iceState:'none',dataChannelState:'none',signalingState:'idle',roomCode:null,role:null,protocolVersion:NETWORK_CONFIG.protocolVersion});

  private peer: RTCPeerConnection | null = null;
  private channel: RTCDataChannel | null = null;
  constructor(private signaling:SignalingClientService){signaling.state$.subscribe(s=>this.diagnostics$.next({...this.diagnostics$.value,signalingState:s.status,roomCode:s.roomCode,role:s.role}));}

  async createAutomatedHostConnection():Promise<string>{const created=firstValueFrom(this.signaling.messages$.pipe(filter(m=>m.type==='room-created')));await this.signaling.createRoom();const room=(await created).roomCode;await firstValueFrom(this.signaling.messages$.pipe(filter(m=>m.type==='peer-joined'&&m.roomCode===room)));const offer=JSON.parse(await this.createHostOffer()) as RTCSessionDescriptionInit;const answer=firstValueFrom(this.signaling.messages$.pipe(filter(m=>m.type==='answer'&&m.roomCode===room)));this.signaling.send({type:'offer',roomCode:room,sdp:offer});const answerMessage=await answer;if(answerMessage.type!=='answer')throw new Error('Signaling server returned an invalid answer.');await this.acceptAnswer(JSON.stringify(answerMessage.sdp));return room;}

  async joinAutomatedConnection(roomCode:string):Promise<void>{const offerPromise=firstValueFrom(this.signaling.messages$.pipe(filter(m=>m.type==='offer')));await this.signaling.joinRoom(roomCode);const offer=await offerPromise;const answer=JSON.parse(await this.joinOffer(JSON.stringify(offer.sdp))) as RTCSessionDescriptionInit;this.signaling.send({type:'answer',roomCode:offer.roomCode,sdp:answer});}
  async retryAutomatedHostConnection():Promise<string>{this.close();await new Promise(resolve=>setTimeout(resolve,NETWORK_CONFIG.signaling.reconnectDelayMs));return this.createAutomatedHostConnection();}
  async retryAutomatedGuestConnection(roomCode:string):Promise<void>{this.close();await new Promise(resolve=>setTimeout(resolve,NETWORK_CONFIG.signaling.reconnectDelayMs));return this.joinAutomatedConnection(roomCode);}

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
    this.signaling.leave();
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
      this.updateDiagnostics(peer);
      if (peer.connectionState === 'connected') {
        this.status$.next('connected');
      } else if (peer.connectionState === 'failed' || peer.connectionState === 'disconnected') {
        this.status$.next('failed');
      } else if (peer.connectionState === 'closed') {
        this.status$.next('closed');
      }
    };
    peer.oniceconnectionstatechange=()=>this.updateDiagnostics(peer);
    this.peer = peer;
    return peer;
  }

  private bindChannel(channel: RTCDataChannel): void {
    channel.onopen = () => {
      this.status$.next('connected');
      this.updateDiagnostics();
    };
    channel.onclose = () => {this.status$.next('closed');this.updateDiagnostics();};
    channel.onerror = () => {this.status$.next('failed');this.updateDiagnostics();};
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
  private updateDiagnostics(peer=this.peer){this.diagnostics$.next({...this.diagnostics$.value,webrtcState:peer?.connectionState??'none',iceState:peer?.iceConnectionState??'none',dataChannelState:this.channel?.readyState??'none'});}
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
