import { AfterViewInit, Component, ElementRef, EventEmitter, Input, OnChanges, Output, SimpleChanges, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SpriteAtlasService } from '../../../game/services/sprite-atlas.service';
import { AudioService } from '../../../game/audio/audio.service';

@Component({
  selector: 'app-sprite-button',
  standalone: true,
  imports: [CommonModule],
  template: `
    <button
      type="button"
      class="sprite-button"
      [class.selected]="selected"
      [disabled]="disabled"
      (click)="activate()">
      <canvas #canvas class="button-bg"></canvas>
      <span class="button-content"><ng-content></ng-content></span>
    </button>
  `,
  styleUrls: ['./sprite-button.component.css']
})
export class SpriteButtonComponent implements AfterViewInit, OnChanges {
  @ViewChild('canvas', { static: true }) canvasRef!: ElementRef<HTMLCanvasElement>;
  @Input() spriteId = 'button.primary.play';
  @Input() selected = false;
  @Input() disabled = false;
  @Output() pressed = new EventEmitter<void>();

  constructor(private readonly atlas: SpriteAtlasService,private readonly audio:AudioService) {}
  activate():void{this.audio.play('ui.click');this.pressed.emit();}

  ngAfterViewInit(): void {
    void this.atlas.whenReady().then(() => this.draw());
    this.draw();
  }

  ngOnChanges(_changes: SimpleChanges): void {
    this.draw();
  }

  private draw(): void {
    if (!this.canvasRef) {
      return;
    }
    const canvas = this.canvasRef.nativeElement;
    const context = canvas.getContext('2d');
    if (!context) {
      return;
    }
    const width = 260;
    const height = 64;
    const ratio = window.devicePixelRatio || 1;
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.clearRect(0, 0, width, height);
    this.atlas.draw(context, this.spriteId, 0, 0, {
      width,
      height,
      fallbackWidth: width,
      fallbackHeight: height,
      opacity: this.disabled ? 0.45 : 1
    });
  }
}
