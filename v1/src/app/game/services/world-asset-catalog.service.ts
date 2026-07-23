import { Injectable } from '@angular/core';
import { WorldAssetDefinition } from '../models/world-asset.model';

const asset = (spriteId: string, sheetId: string, type: WorldAssetDefinition['type'], w: number, h: number, tags: string[], hide = false): WorldAssetDefinition => ({
  id: spriteId, spriteId, sheetId, type, naturalWidth: w, naturalHeight: h, category:type==='rug'?'rug':type==='plant'?'plant':type==='snack'?'snack':type==='toy'?'toy':type==='clutter'?'clutter':w>=200?'majorFurniture':'mediumFurniture',minScale:1.5,maxScale:4,rarity:w>=220?'setpiece':'common',
  collisionPolicy: type === 'rug' || type === 'decoration' ? 'none' : 'inset-box',
  collisionInset: { top: Math.round(h * .18), right: Math.round(w * .12), bottom: Math.round(h * .1), left: Math.round(w * .12) },
  blocksMovement: type !== 'rug' && type !== 'decoration', blocksProjectiles: ['sofa', 'cabinet'].includes(type),
  providesCover: ['sofa', 'table', 'cabinet', 'plant'].includes(type), canHideBehind: hide,
  placementWeight: 1, tags
});

const CURATED_ASSETS: readonly WorldAssetDefinition[] = [
  asset('world.living.sofa','battle-furniture','sofa',64,64,['large','living-room'],true),
  asset('world.living.armchair','battle-furniture','chair',64,64,['living-room'],true),
  asset('world.living.coffee_table','battle-furniture','table',64,64,['living-room'],true),
  asset('world.living.tv_cabinet','battle-furniture','cabinet',64,64,['living-room'],true),
  asset('world.living.bookcase','battle-furniture','cabinet',64,64,['living-room'],true),
  asset('world.kitchen.table','battle-furniture','table',64,64,['kitchen'],true),
  asset('world.kitchen.island','battle-furniture','cabinet',64,64,['large','kitchen'],true),
  asset('world.kitchen.lower_cabinet','battle-furniture','cabinet',64,64,['kitchen'],true),
  asset('world.kitchen.refrigerator','battle-furniture','cabinet',64,64,['large','kitchen'],true),
  asset('world.kitchen.oven','battle-furniture','cabinet',64,64,['kitchen'],false),
  asset('world.storage.toy_chest','battle-furniture','toy',64,64,['play-corner','living-room'],true),
  asset('world.decor.tall_plant','battle-furniture','plant',64,64,['living-room'],true),
  asset('world.plant.succulent','battle-decorations','plant',64,64,['living-room'],false),
  asset('world.decor.books','battle-decorations','clutter',64,64,['living-room'],false),
  asset('world.toy.blocks','battle-decorations','toy',64,64,['play-corner','living-room'],false),
  asset('world.toy.car','battle-decorations','toy',64,64,['play-corner','living-room'],false),
  asset('world.food.cereal_box','battle-decorations','snack',64,64,['kitchen'],false),
  asset('world.food.fruit_bowl','battle-decorations','snack',64,64,['kitchen'],false),
  asset('world.decal.crumbs','battle-decorations','decoration',64,64,['kitchen','living-room'],false),
  asset('furniture.sofa.001','living_room_furniture','sofa',260,145,['large','living-room'],true),
  asset('furniture.sofa.002','living_room_furniture','sofa',230,140,['large','living-room'],true),
  asset('furniture.table.001','living_room_furniture','table',170,105,['medium','living-room'],true),
  asset('furniture.table.004','living_room_furniture','table',150,110,['medium','living-room']),
  asset('furniture.storage.004','living_room_furniture','cabinet',175,145,['large','kitchen'],true),
  asset('furniture.storage.008','living_room_furniture','cabinet',180,150,['large','kitchen'],true),
  asset('decor.plant_basket_lamp.006','living_room_decor','plant',105,130,['medium','living-room'],true),
  asset('household.basket_toy_box_storage.014','living_room_household_items','toy',110,100,['medium','living-room'],true),
  asset('household.paper_book_small_clutter.003','living_room_household_items','clutter',80,68,['small','living-room']),
  asset('household.small_pickup_toy.010','living_room_household_items','snack',55,50,['small','kitchen']),
  asset('decor.rug_cushion.001','living_room_decor','rug',330,210,['rug','living-room'],true),
  asset('decor.rug_cushion.005','living_room_decor','rug',300,190,['rug','kitchen'],true)
];

// Every furniture atlas entry is eligible. Curated definitions above retain
// bespoke gameplay meaning; the remaining stable IDs receive category defaults.
const furniturePool: WorldAssetDefinition[] = [
  ...variants('sofa',4,'sofa',245,145,true), ...variants('armchair_sectional',10,'chair',150,140,true),
  ...variants('table',10,'table',175,110,true), ...variants('storage',15,'cabinet',175,155,true),
  ...variants('bench_chest_lamp',12,'cabinet',145,135,false)
];
export const WORLD_ASSETS: readonly WorldAssetDefinition[] = [
  // Preserve the established seeded-map sequence while extending its pool.
  ...CURATED_ASSETS.filter(asset=>!asset.sheetId.startsWith('battle-')),
  ...furniturePool.filter(candidate=>!CURATED_ASSETS.some(curated=>curated.spriteId===candidate.spriteId)),
  ...CURATED_ASSETS.filter(asset=>asset.sheetId.startsWith('battle-')&&!asset.blocksMovement)
];

function variants(prefix:string,count:number,type:WorldAssetDefinition['type'],w:number,h:number,hide:boolean):WorldAssetDefinition[]{return Array.from({length:count},(_,i)=>asset(`furniture.${prefix}.${String(i+1).padStart(3,'0')}`,'living_room_furniture',type,w+(i%3)*12,h+(i%2)*10,[type==='cabinet'?'kitchen':'living-room','furniture','variant'],hide));}

@Injectable({ providedIn: 'root' })
export class WorldAssetCatalogService { all(): readonly WorldAssetDefinition[] { return WORLD_ASSETS; } get(id: string): WorldAssetDefinition | undefined { return WORLD_ASSETS.find(a => a.id === id); } }
