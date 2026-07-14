import { CollisionRect } from '../../game/models/map.model';import { EditableMapDocument } from '../models/editable-map-document.model';import { uid } from './editor-placement.system';
export function createCollision(d:EditableMapDocument,x:number,y:number,w=96,h=64):CollisionRect{const c:CollisionRect={id:uid('collision'),x,y,w:Math.max(1,w),h:Math.max(1,h),kind:'solid',generated:false};d.collisionRects.push(c);return c;}
export function resizeCollision(c:CollisionRect,w:number,h:number){c.w=Math.max(1,w);c.h=Math.max(1,h);}
export function detachCollision(c:CollisionRect){c.generated=false;c.sourceObjectId=undefined;}
