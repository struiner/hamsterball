import { PlayerState } from '../models/player.model';

export class PlayerRenderer {
  draw(context: CanvasRenderingContext2D, player: PlayerState): void {
    const pulse = Math.sin(player.animation.wobble) * 2;
    const alpha = player.hidden ? 0.42 : 1;
    const color = player.color === 'blue' ? '#66b5ff' : '#ff7bb8';
    const cheek = player.color === 'blue' ? '#bfe6ff' : '#ffd0e3';

    context.save();
    context.globalAlpha *= alpha;

    context.shadowColor = player.animation.hitFlashMs > 0 ? '#ffffff' : color;
    context.shadowBlur = player.animation.hitFlashMs > 0 ? 22 : 8;
    context.fillStyle = 'rgba(198, 238, 255, 0.24)';
    context.strokeStyle = 'rgba(255, 255, 255, 0.82)';
    context.lineWidth = 3;
    context.beginPath();
    context.arc(player.x, player.y, player.radius + pulse, 0, Math.PI * 2);
    context.fill();

    if (player.invincibleTimerMs > 0) {
      context.globalAlpha = 0.72 + Math.sin(player.animation.wobble * 3) * 0.16;
      context.strokeStyle = '#7ee7ff'; context.lineWidth = 5; context.shadowColor = '#7ee7ff'; context.shadowBlur = 14;
      context.beginPath(); context.arc(player.x, player.y, player.radius + 14, 0, Math.PI * 2); context.stroke();
    }
    context.stroke();

    context.shadowBlur = 0;
    context.fillStyle = color;
    context.beginPath();
    context.arc(player.x - 2, player.y + 1, player.radius * 0.56, 0, Math.PI * 2);
    context.fill();

    context.fillStyle = cheek;
    context.beginPath();
    context.arc(player.x + player.aimX * 7 - 6, player.y + player.aimY * 7 + 3, 5, 0, Math.PI * 2);
    context.arc(player.x + player.aimX * 7 + 6, player.y + player.aimY * 7 + 3, 5, 0, Math.PI * 2);
    context.fill();

    context.fillStyle = '#1e2430';
    context.beginPath();
    context.arc(player.x + player.aimX * 11 - 4, player.y + player.aimY * 11 - 3, 2.5, 0, Math.PI * 2);
    context.arc(player.x + player.aimX * 11 + 4, player.y + player.aimY * 11 - 3, 2.5, 0, Math.PI * 2);
    context.fill();

    if (player.respawnTimerMs > 0) {
      context.strokeStyle = 'rgba(255, 242, 190, 0.78)';
      context.lineWidth = 2;
      context.beginPath();
      context.arc(player.x, player.y, player.radius + 10 + Math.sin(player.animation.wobble * 2) * 4, 0, Math.PI * 2);
      context.stroke();
    }

    context.restore();
  }
}
