import { EditorSelection } from '../models/editor-selection.model';
export function drawEditorSelection(c:CanvasRenderingContext2D,s:EditorSelection|null){if(!s)return;const i=s.item,w='w'in i?i.w:('radius'in i?i.radius*2:40),h='h'in i?i.h:('radius'in i?i.radius*2:40),x='w'in i?i.x:i.x-w/2,y='h'in i?i.y:i.y-h/2;c.save();c.strokeStyle='#ffe28a';c.lineWidth=4;c.setLineDash([10,6]);c.strokeRect(x-4,y-4,w+8,h+8);c.restore();}

