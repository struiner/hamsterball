import { AfterViewInit, Component, ElementRef, Input, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SpriteAtlasService } from '../../../game/services/sprite-atlas.service';

@Component({
  selector: 'app-sprite-panel',
  standalone: true,
  imports: [CommonModule],
  template: `
    <section class="sprite-panel">
      <canvas #canvas class="panel-bg"></canvas>
      <div class="panel-content"><ng-content></ng-content></div>
    </section>
  `,
  styleUrls: ['./sprite-panel.component.css']
})
export class SpritePanelComponent implements AfterViewInit {
  @ViewChild('canvas', { static: true }) canvasRef!: ElementRef<HTMLCanvasElement>;
  @Input() spriteId = 'dialog.panel.large';

  constructor(private readonly atlas: SpriteAtlasService) {}

  ngAfterViewInit(): void {
    void this.atlas.whenReady().then(() => this.draw());
    this.draw();
  }

  private draw(): void {
    const host = this.canvasRef.nativeElement.parentElement;
    const canvas = this.canvasRef.nativeElement;
    const context = canvas.getContext('2d');
    if (!host || !context) {
      return;
    }
    const rect = host.getBoundingClientRect();
    const width = Math.max(1, rect.width);
    const height = Math.max(1, rect.height);
    const ratio = window.devicePixelRatio || 1;
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.clearRect(0, 0, width, height);
    this.atlas.draw(context, this.spriteId, 0, 0, {
      width,
      height,
      fallbackWidth: width,
      fallbackHeight: height
    });
  }
}
