export const ASSET_MANIFEST={
 primary:{atlasUrl:'assets/primary_spritesheet.json',imageUrl:'assets/primary_spritesheet.png'},
 verticality:{sheetId:'verticality',atlasUrl:'assets/atlases/verticality_atlas.json',imageUrl:'assets/sprites/verticality_spritesheet.png'},
 worldAtlasUrl:'assets/living_room_world_assets_combined_atlas_1024x768.json',
 worldSheets:[{id:'living_room_furniture',url:'assets/living_room_furniture.png'},{id:'living_room_decor',url:'assets/living_room_decor.png'},{id:'living_room_flooring_tiles',url:'assets/living_room_flooring_tiles.png'},{id:'living_room_household_items',url:'assets/living_room_household_items.png'}],
 imageTimeoutMs:5000,missingSpriteBehavior:'fallback' as const
};
