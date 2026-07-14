export function drawEditorGrid(c:CanvasRenderingContext2D,width:number,height:number,tile:number){c.save();c.strokeStyle='rgba(255,255,255,.12)';c.lineWidth=1;for(let x=0;x<=width;x+=tile){c.beginPath();c.moveTo(x,0);c.lineTo(x,height);c.stroke();}for(let y=0;y<=height;y+=tile){c.beginPath();c.moveTo(0,y);c.lineTo(width,y);c.stroke();}c.restore();}

