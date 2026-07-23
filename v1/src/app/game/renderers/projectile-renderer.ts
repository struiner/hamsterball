import { ImpactEffect, ProjectileState, SplatState } from '../models/projectile.model';
import { SpriteAtlasService } from '../services/sprite-atlas.service';

export class ProjectileRenderer {
  constructor(private readonly atlas?:SpriteAtlasService){}
  drawSplat(context: CanvasRenderingContext2D, splat: SplatState): void {
    context.save();
    context.fillStyle = 'rgba(255, 95, 160, 0.34)';
    context.strokeStyle = 'rgba(255, 205, 230, 0.6)';
    context.lineWidth = 2;
    context.beginPath();
    context.ellipse(splat.x, splat.y, splat.radius * 1.25, splat.radius * 0.72, 0.2, 0, Math.PI * 2);
    context.fill();
    context.stroke();
    context.restore();
  }

  drawProjectile(context: CanvasRenderingContext2D, projectile: ProjectileState, elapsedMs: number): void {
    context.save();
    const spriteId=`projectile.${projectile.weaponId}`;
    if(this.atlas?.has(spriteId)){
      const size=Math.max(24,projectile.radius*2.8);
      this.atlas.draw(context,spriteId,projectile.x-size/2,projectile.y-size/2,{width:size,height:size});
      if(projectile.weaponId==='crumb'&&elapsedMs>=projectile.armedAtMs){context.strokeStyle='rgba(255,232,153,.65)';context.lineWidth=2;context.beginPath();context.arc(projectile.x,projectile.y,projectile.radius+7,0,Math.PI*2);context.stroke();}
      context.restore();return;
    }
    if (projectile.weaponId === 'bubble') {
      context.fillStyle = 'rgba(148, 226, 255, 0.42)';
      context.strokeStyle = '#d6f7ff';
      context.lineWidth = 2;
      context.beginPath();
      context.arc(projectile.x, projectile.y, projectile.radius, 0, Math.PI * 2);
      context.fill();
      context.stroke();
    } else if (projectile.weaponId === 'jam') {
      context.fillStyle = '#ff5da8';
      context.strokeStyle = '#ffd0e5';
      context.lineWidth = 2;
      context.beginPath();
      context.arc(projectile.x, projectile.y, projectile.radius, 0, Math.PI * 2);
      context.fill();
      context.stroke();
    } else {
      const armed = elapsedMs >= projectile.armedAtMs;
      context.fillStyle = armed ? '#f4c96e' : '#8e7350';
      context.strokeStyle = armed ? '#fff2be' : '#c8b28d';
      context.lineWidth = 2;
      context.beginPath();
      context.arc(projectile.x, projectile.y, projectile.radius, 0, Math.PI * 2);
      context.fill();
      context.stroke();
      if (armed) {
        context.strokeStyle = 'rgba(255, 232, 153, 0.56)';
        context.beginPath();
        context.arc(projectile.x, projectile.y, projectile.radius + 7, 0, Math.PI * 2);
        context.stroke();
      }
    }
    context.restore();
  }

  drawImpact(context: CanvasRenderingContext2D, impact: ImpactEffect): void {
    const progress = impact.ageMs / impact.lifeMs;
    context.save();
    context.globalAlpha *= 1 - progress;
    context.strokeStyle = impact.color;
    context.lineWidth = 3;
    context.beginPath();
    context.arc(impact.x, impact.y, 8 + progress * 28, 0, Math.PI * 2);
    context.stroke();
    context.restore();
  }
}
