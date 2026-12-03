import { LocationId, NpcId } from './types';

import cityMap from '../assets/images/city_map_baycrest_crafted_1795524980284.jpg';
import sceneApartment from '../assets/images/scene_apartment_1795523047278.jpg';
import sceneCafe from '../assets/images/scene_cafe_1795523048467.jpg';
import sceneRestaurant from '../assets/images/scene_restaurant_1795523049510.jpg';
import scenePark from '../assets/images/scene_park_1795523049465.jpg';
import sceneBank from '../assets/images/scene_bank_1795523050886.jpg';
import sceneGym from '../assets/images/scene_gym_1795523050183.jpg';
import sceneMall from '../assets/images/scene_mall_1795523052428.jpg';
import sceneOffice from '../assets/images/scene_office_1795523053606.jpg';
import sceneBoardwalk from '../assets/images/scene_boardwalk_1795523053251.jpg';
import sceneRooftop from '../assets/images/scene_rooftop_1795523054231.jpg';
import spriteMaya from '../assets/images/characters/portrait_maya_1795523131360.png';
import spriteLeo from '../assets/images/characters/portrait_leo_1795523131572.png';
import spriteVictoria from '../assets/images/characters/portrait_victoria_1795523132035.png';
import spriteChloe from '../assets/images/characters/portrait_chloe_1795523133080.png';
import spriteArthur from '../assets/images/characters/portrait_arthur_1795523057176.png';
import spriteMarco from '../assets/images/characters/portrait_marco_1795523133503.png';

export const CITY_MAP_IMAGE = cityMap;

export const LOCATION_IMAGES: Record<LocationId, string> = {
  apartment: sceneApartment,
  cafe: sceneCafe,
  restaurant: sceneRestaurant,
  park: scenePark,
  bank: sceneBank,
  gym: sceneGym,
  mall: sceneMall,
  office: sceneOffice,
  business_shop: sceneBoardwalk,
  rooftop: sceneRooftop,
};

export const NPC_SPRITES: Record<NpcId, string> = {
  maya: spriteMaya,
  leo: spriteLeo,
  victoria: spriteVictoria,
  chloe: spriteChloe,
  arthur: spriteArthur,
  marco: spriteMarco,
};
