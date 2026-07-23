import { Observable } from 'rxjs';
import { AuthoritativeMatchSnapshot,ClientInputEnvelope,MultiplayerConnectionEvent,MultiplayerSessionDescriptor,MultiplayerTransportKind } from '../models/multiplayer-demo.model';

export interface MultiplayerClientTransport {
  readonly kind: MultiplayerTransportKind;
  readonly connected: boolean;
  readonly snapshots$: Observable<AuthoritativeMatchSnapshot>;
  readonly events$: Observable<MultiplayerConnectionEvent>;
  connect(session: MultiplayerSessionDescriptor): void;
  disconnect(): void;
  sendClientInput(input: ClientInputEnvelope): void;
}
