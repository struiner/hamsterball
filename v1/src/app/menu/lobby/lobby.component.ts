import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Observable } from 'rxjs';
import { MultiplayerService } from '../../game/services/multiplayer.service';
import { MultiplayerConnectionStatus } from '../../game/services/multiplayer.service';
import { SpriteButtonComponent } from '../../shared/ui/sprite-button/sprite-button.component';
import { SpritePanelComponent } from '../../shared/ui/sprite-panel/sprite-panel.component';
import { MatchMode } from '../../game/network/multiplayer-protocol.model';import { SettingsStorageService } from '../../game/services/settings-storage.service';
import { MapSelection } from '../../game/models/map-selection.model';
import { NetworkMatchService } from '../../game/network/network-match.service';

@Component({
  selector: 'app-lobby',
  standalone: true,
  imports: [CommonModule, FormsModule, SpriteButtonComponent, SpritePanelComponent],
  templateUrl: './lobby.component.html',
  styleUrls: ['./lobby.component.css']
})
export class LobbyComponent {
  @Input({ required: true }) mode: 'host' | 'join' = 'host';
  @Input() mapSelection?:MapSelection;
  @Output() back = new EventEmitter<void>();
  @Output() startOnline = new EventEmitter<MatchMode>();

  localSignal = '';
  remoteSignal = '';
  error = '';
  readonly status$: Observable<MultiplayerConnectionStatus>;

  constructor(private readonly multiplayer: MultiplayerService,private readonly settings:SettingsStorageService,readonly match:NetworkMatchService) {
    this.status$ = this.multiplayer.status$;
  }
  startMatch():void{if(this.multiplayer.status$.value!=='connected'){this.error='Connect the data channel before starting.';return;}if(this.mode==='host'){const map=this.settings.load().map,selection=this.mapSelection??{sourceType:'procedural' as const,procedural:{seed:map.seed,settings:map}};this.startOnline.emit({kind:'host-online',selection});}else this.startOnline.emit({kind:'guest-online'});}

  get title(): string {
    return this.mode === 'host' ? 'Host Game' : 'Join Game';
  }

  async createOffer(): Promise<void> {
    this.error = '';
    try {
      this.localSignal = await this.multiplayer.createHostOffer();
    } catch (error) {
      this.error = error instanceof Error ? error.message : String(error);
    }
  }

  async acceptAnswer(): Promise<void> {
    this.error = '';
    try {
      await this.multiplayer.acceptAnswer(this.remoteSignal);
    } catch (error) {
      this.error = error instanceof Error ? error.message : String(error);
    }
  }

  async joinOffer(): Promise<void> {
    this.error = '';
    try {
      this.localSignal = await this.multiplayer.joinOffer(this.remoteSignal);
    } catch (error) {
      this.error = error instanceof Error ? error.message : String(error);
    }
  }

  close(): void {
    this.multiplayer.close();
    this.back.emit();
  }
}
