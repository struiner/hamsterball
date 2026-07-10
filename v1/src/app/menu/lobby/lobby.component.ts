import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Observable } from 'rxjs';
import { MultiplayerService } from '../../game/services/multiplayer.service';
import { MultiplayerConnectionStatus } from '../../game/services/multiplayer.service';
import { SpriteButtonComponent } from '../../shared/ui/sprite-button/sprite-button.component';
import { SpritePanelComponent } from '../../shared/ui/sprite-panel/sprite-panel.component';

@Component({
  selector: 'app-lobby',
  standalone: true,
  imports: [CommonModule, FormsModule, SpriteButtonComponent, SpritePanelComponent],
  templateUrl: './lobby.component.html',
  styleUrls: ['./lobby.component.css']
})
export class LobbyComponent {
  @Input({ required: true }) mode: 'host' | 'join' = 'host';
  @Output() back = new EventEmitter<void>();

  localSignal = '';
  remoteSignal = '';
  error = '';
  readonly status$: Observable<MultiplayerConnectionStatus>;

  constructor(private readonly multiplayer: MultiplayerService) {
    this.status$ = this.multiplayer.status$;
  }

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
