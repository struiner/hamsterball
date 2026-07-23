export const ASSET_MANIFEST={
 primary:{atlasUrl:'assets/primary_spritesheet.json',imageUrl:'assets/primary_spritesheet.png'},
 verticality:{sheetId:'verticality',atlasUrl:'assets/atlases/verticality_atlas.json',imageUrl:'assets/sprites/verticality_spritesheet.png'},
 battleSheets:[
  {id:'battle-hamsters',atlasUrl:'assets/battle-v2/atlases/hamsters.atlas.json',imageUrl:'assets/battle-v2/sheets/hamsters.png'},
  {id:'battle-weapons',atlasUrl:'assets/battle-v2/atlases/weapons-pickups.atlas.json',imageUrl:'assets/battle-v2/sheets/weapons-pickups.png'},
  {id:'battle-effects',atlasUrl:'assets/battle-v2/atlases/effects.atlas.json',imageUrl:'assets/battle-v2/sheets/effects.png'},
  {id:'battle-furniture',atlasUrl:'assets/battle-v2/environment/atlases/furniture.atlas.json',imageUrl:'assets/battle-v2/environment/sheets/furniture.png'},
  {id:'battle-decorations',atlasUrl:'assets/battle-v2/environment/atlases/decorations.atlas.json',imageUrl:'assets/battle-v2/environment/sheets/decorations.png'},
  {id:'battle-floors',atlasUrl:'assets/battle-v2/environment/atlases/floors.atlas.json',imageUrl:'assets/battle-v2/environment/sheets/floors.png'}
 ],
 worldAtlasUrl:'assets/living_room_world_assets_combined_atlas_1024x768.json',
 worldSheets:[{id:'living_room_furniture',url:'assets/living_room_furniture.png'},{id:'living_room_decor',url:'assets/living_room_decor.png'},{id:'living_room_flooring_tiles',url:'assets/living_room_flooring_tiles.png'},{id:'living_room_household_items',url:'assets/living_room_household_items.png'}],
 imageTimeoutMs:5000,missingSpriteBehavior:'fallback' as const
};
