import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SpritePanelComponent } from '../../shared/ui/sprite-panel/sprite-panel.component';

@Component({
  selector: 'app-credits',
  standalone: true,
  imports: [CommonModule, SpritePanelComponent],
  templateUrl: './credits.component.html',
  styleUrls: ['./credits.component.css']
})
export class CreditsComponent {
  @Output() back = new EventEmitter<void>();
}
