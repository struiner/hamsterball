import fs from 'node:fs';
import path from 'node:path';
const root = path.resolve(import.meta.dirname, '..');
const out = path.join(root, 'environment', 'atlases');
fs.mkdirSync(out, { recursive: true });
const cell = 64;
const floorNames = [
  'wood.light_oak','wood.dark_oak','wood.herringbone','wood.worn_plank','wood.painted_blue','wood.painted_cream','wood.parquet','cork',
  'tile.kitchen_cream','tile.kitchen_blue','tile.terracotta','tile.checker','tile.gray_stone','linoleum.speckled','linoleum.retro_green','vinyl.warm',
  'carpet.beige','carpet.teal','carpet.burgundy','rug.center','rug.edge.north','rug.edge.east','rug.edge.south','rug.edge.west',
  'concrete.light','concrete.basement','dirt.crawlspace','dirt.packed','counter.metal','counter.marble','counter.laminate','counter.tile'
];
const furnitureNames = [
  'living.sofa','living.armchair','living.coffee_table','living.tv_cabinet','living.television','living.floor_lamp','living.side_table','living.bookcase',
  'kitchen.table','kitchen.chair.south','kitchen.chair.east','kitchen.island','kitchen.lower_cabinet','kitchen.refrigerator','kitchen.oven','kitchen.sink_cabinet',
  'bedroom.single_bed','bedroom.double_bed','bedroom.nightstand','bedroom.wardrobe','bedroom.dresser','utility.laundry_basket','office.desk','office.chair',
  'storage.box_stack','storage.wooden_crate','storage.toy_chest','storage.trunk','decor.tall_plant','entry.shoe_rack','utility.radiator','living.room_divider'
];
const decorationNames = [
  'plant.succulent','plant.leafy','decor.vase','decor.framed_photo','decor.books','decor.candle','decor.alarm_clock','decor.radio',
  'soft.cushion','soft.folded_blanket','clutter.slippers','entry.umbrella_stand','entry.coat_rack','utility.wastebasket','clutter.magazines','toy.board_game',
  'toy.blocks','toy.car','toy.yarn_ball','clutter.socks','food.cereal_box','food.fruit_bowl','food.bread_basket','pet.food_bowl',
  'transition.wall_vent','transition.tunnel','transition.floor_hatch','transition.ramp','transition.bounce_pad','hiding.curtain','decal.crumbs','decal.jam_splat'
];
const frame = (id,index,extra={}) => ({
  frame:{x:(index%8)*cell,y:Math.floor(index/8)*cell,w:cell,h:cell},
  pivot:{x:0.5,y:extra.kind==='floor'||extra.kind==='decal'?0.5:0.84},
  sourceSize:{w:cell,h:cell}, ...extra
});
const write = (name, names, describe) => {
  const frames = Object.fromEntries(names.map((name,index)=>[`world.${name}`,frame(name,index,describe(name,index))]));
  const atlas={version:2,image:`../sheets/${name}.png`,meta:{width:512,height:256,cellWidth:64,cellHeight:64,format:'RGBA8888'},frames};
  fs.writeFileSync(path.join(out,`${name}.atlas.json`),JSON.stringify(atlas,null,2)+'\n');
};
write('floors',floorNames,(name)=>({kind:'floor',surface:name.split('.')[0],collision:null,repeat:{x:true,y:true},zLevel:name.startsWith('counter.')?1:0}));
const tall = /sofa|armchair|tv_cabinet|television|bookcase|refrigerator|wardrobe|dresser|desk|box_stack|tall_plant|radiator|room_divider/;
write('furniture',furnitureNames,(name)=>({kind:'furniture',collision:{shape:'rect',x:0.14,y:0.58,w:0.72,h:0.28},coverHeight:tall.test(name)?'high':'low',blocksMovement:true,blocksProjectiles:tall.test(name),hiding:false}));
const transitions = new Set(['transition.wall_vent','transition.tunnel','transition.floor_hatch','transition.ramp','transition.bounce_pad']);
const decals = new Set(['decal.crumbs','decal.jam_splat']);
write('decorations',decorationNames,(name)=>{
  if(decals.has(name)) return {kind:'decal',collision:null,blocksMovement:false};
  if(transitions.has(name)) return {kind:'transition',transitionType:name.split('.')[1],collision:null,blocksMovement:false};
  if(name==='hiding.curtain') return {kind:'hiding',collision:null,blocksMovement:false,hiding:true};
  return {kind:'decoration',collision:{shape:'circle',x:0.5,y:0.78,r:0.13},blocksMovement:true,blocksProjectiles:false};
});

