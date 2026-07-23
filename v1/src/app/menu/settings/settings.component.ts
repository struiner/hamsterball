import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { GameSettings, SettingsStorageService } from '../../game/services/settings-storage.service';
import { SpritePanelComponent } from '../../shared/ui/sprite-panel/sprite-panel.component';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [CommonModule, FormsModule, SpritePanelComponent],
  templateUrl: './settings.component.html',
  styleUrls: ['./settings.component.css']
})
export class SettingsComponent {
  @Output() back = new EventEmitter<void>();
  settings: GameSettings;

  constructor(private readonly storage: SettingsStorageService) {
    this.settings = this.storage.load();
  }

  save(): void {
    this.storage.save(this.settings);
  }
  resetVerticalTutorial():void{this.settings.verticalTutorialDismissed=false;this.save();}
}
