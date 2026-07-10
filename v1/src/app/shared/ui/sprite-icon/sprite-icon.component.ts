import { AfterViewInit, Component, ElementRef, Input, OnChanges, SimpleChanges, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SpriteAtlasService } from '../../../game/services/sprite-atlas.service';

@Component({
  selector: 'app-sprite-icon',
  standalone: true,
  imports: [CommonModule],
  template: '<canvas #canvas class="sprite-icon" [style.width.px]="width" [style.height.px]="height"></canvas>',
  styles: [':host{display:inline-grid;place-items:center}.sprite-icon{display:block}']
})
export class SpriteIconComponent implements AfterViewInit, OnChanges {
  @ViewChild('canvas', { static: true }) canvasRef!: ElementRef<HTMLCanvasElement>;
  @Input({ required: true }) spriteId = '';
  @Input() width = 32;
  @Input() height = 32;

  constructor(private readonly atlas: SpriteAtlasService) {}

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
    const ratio = window.devicePixelRatio || 1;
    canvas.width = this.width * ratio;
    canvas.height = this.height * ratio;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.clearRect(0, 0, this.width, this.height);
    this.atlas.draw(context, this.spriteId, 0, 0, {
      width: this.width,
      height: this.height,
      fallbackWidth: this.width,
      fallbackHeight: this.height
    });
  }
}
