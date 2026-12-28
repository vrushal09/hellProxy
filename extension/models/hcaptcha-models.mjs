/*
 * hCaptcha prompt -> local ONNX classifier index.
 *
 * The classifier files live in the QIN2DIM/hcaptcha-challenger "model"
 * GitHub release (GPL-3.0). They are not bundled in the extension; the
 * background worker downloads only the requested file on demand (or a copy in
 * extension/models/hcaptcha-local/<filename> takes precedence).
 *
 * Generated from the release assets on 2026-12-28.
 */
export const HCAPTCHA_MODEL_FILES = Object.freeze([
  "3d_printer2309.onnx",
  "adult_cat.onnx",
  "airplane2309.onnx",
  "airplane2310.onnx",
  "alarm_clock.onnx",
  "animal.onnx",
  "animal2309.onnx",
  "animal2310.onnx",
  "animal_statue2309.onnx",
  "ant.onnx",
  "apple_on_a_tree.onnx",
  "baseball_match.onnx",
  "basketball.onnx",
  "beach.onnx",
  "bear_in_the_water.onnx",
  "bedroom.onnx",
  "bee_flying_near_a_flower.onnx",
  "belt.onnx",
  "beverage2309.onnx",
  "beverage2310.onnx",
  "beverage2311.onnx",
  "bicycle.onnx",
  "bicycle2309.onnx",
  "bird2309.onnx",
  "bird_flying.onnx",
  "bird_on_a_branch.onnx",
  "bird_sitting_in_a_tree.onnx",
  "black_cat_in_a_forest.onnx",
  "boat2309.onnx",
  "boat2310.onnx",
  "bonsai_tree.onnx",
  "bowling_ball.onnx",
  "bowl_of_pasta.onnx",
  "bridge.onnx",
  "broken_glass_bottle.onnx",
  "bunny.onnx",
  "burger.onnx",
  "business_suit2309.onnx",
  "butterfly.onnx",
  "cabbage.onnx",
  "cactus.onnx",
  "cactus_in_a_pot.onnx",
  "cactus_in_the_sand.onnx",
  "cake.onnx",
  "calm_sea.onnx",
  "camera.onnx",
  "car.onnx",
  "car0903.onnx",
  "car2309.onnx",
  "carved_pumpkin_with_a_face.onnx",
  "car_tire.onnx",
  "car_without_a_roof2309.onnx",
  "castle2309.onnx",
  "cat2309.onnx",
  "cat2310.onnx",
  "cat2311.onnx",
  "cat_shaped_cookie.onnx",
  "cat_t_shirt.onnx",
  "cat_wearing_a_pirate_hat.onnx",
  "cat_with_long_hair.onnx",
  "cat_with_short_hair.onnx",
  "chair.onnx",
  "chair_sketch2309.onnx",
  "chess_piece2309.onnx",
  "chicken_on_a_tree.onnx",
  "chicken_on_the_beach.onnx",
  "chocolate_cake.onnx",
  "city_street2309.onnx",
  "city_street2310.onnx",
  "clock2309.onnx",
  "clothing.onnx",
  "coffee_beans2309.onnx",
  "cold_drink.onnx",
  "color_pencil.onnx",
  "computer_keyboard.onnx",
  "conference_room.onnx",
  "console_controller.onnx",
  "cow_in_its_natural_environment.onnx",
  "crab.onnx",
  "cranberry2309.onnx",
  "crane2309.onnx",
  "croissant.onnx",
  "crow2309.onnx",
  "crumpled_paper_ball.onnx",
  "cupcake.onnx",
  "cup_of_coffee.onnx",
  "cup_of_hot_chocolate2309.onnx",
  "cup_of_iced_tea2309.onnx",
  "cup_of_orange_juice2309.onnx",
  "cymbal.onnx",
  "daisy.onnx",
  "daisy_in_a_pot.onnx",
  "dangerous_sea.onnx",
  "dart_board.onnx",
  "dead_and_dried_plant_in_the_pot.onnx",
  "desert.onnx",
  "desert2309.onnx",
  "desert2310.onnx",
  "desert2311.onnx",
  "diamond_bracelet.onnx",
  "dog.onnx",
  "dog2309.onnx",
  "dog2310.onnx",
  "dog2311.onnx",
  "dog2312.onnx",
  "dog_shaped_cookie.onnx",
  "dog_t_shirt.onnx",
  "dog_wearing_sunglasses.onnx",
  "dog_with_a_collar_on_its_neck.onnx",
  "dolphin.onnx",
  "domestic_cat.onnx",
  "donut.onnx",
  "door.onnx",
  "dragon2309.onnx",
  "dragon2310.onnx",
  "dragonfly.onnx",
  "drawing_of_a_haunted_house.onnx",
  "drone.onnx",
  "drone2309.onnx",
  "drum.onnx",
  "duck.onnx",
  "duck_behind_rocks.onnx",
  "duck_in_the_water.onnx",
  "dumbbell.onnx",
  "egg_on_a_plate.onnx",
  "electricity_pylon.onnx",
  "electric_cables2309.onnx",
  "electric_components2309.onnx",
  "electric_scooter.onnx",
  "electronic_device2309.onnx",
  "electronic_device2310.onnx",
  "electronic_device2311.onnx",
  "electronic_device2312.onnx",
  "electronic_device2313.onnx",
  "electronic_device2314.onnx",
  "electronic_device2315.onnx",
  "electronic_device2316.onnx",
  "elephant2309.onnx",
  "elephants_drawn_with_leaves.onnx",
  "elephant_made_of_clouds.onnx",
  "entertainment_venue2309.onnx",
  "entertainment_venue2310.onnx",
  "entertainment_venue2311.onnx",
  "entertainment_venue2312.onnx",
  "entertainment_venue2313.onnx",
  "entertainment_venue2314.onnx",
  "entertainment_venue2315.onnx",
  "excavator2309.onnx",
  "factory_with_chimney.onnx",
  "female_lion.onnx",
  "film_reel.onnx",
  "fish_jumping_over_the_water.onnx",
  "fish_underwater.onnx",
  "flower.onnx",
  "flower_in_a_vase.onnx",
  "flying_animal2309.onnx",
  "flying_animal2310.onnx",
  "flying_bat.onnx",
  "food_or_beverage_item2309.onnx",
  "food_or_beverage_item2310.onnx",
  "food_or_beverage_item2311.onnx",
  "food_or_beverage_item2312.onnx",
  "forest.onnx",
  "forest2309.onnx",
  "fox2309.onnx",
  "fox2310.onnx",
  "fox2311.onnx",
  "freeway.onnx",
  "freight_train2309.onnx",
  "fresh_fruit2309.onnx",
  "fresh_fruit2310.onnx",
  "fresh_fruit2311.onnx",
  "fried_egg_on_a_bread.onnx",
  "furniture2309.onnx",
  "furniture2310.onnx",
  "gaming_tool_or_accessory2309.onnx",
  "gaming_tool_or_accessory2310.onnx",
  "gaming_tool_or_accessory2311.onnx",
  "ghost_riding_a_bicycle.onnx",
  "giraffe.onnx",
  "gnome2309.onnx",
  "gnome2310.onnx",
  "goose2309.onnx",
  "guitar.onnx",
  "hallway.onnx",
  "hamster.onnx",
  "hand_watches.onnx",
  "hat.onnx",
  "hat2309.onnx",
  "hat2310.onnx",
  "hatchback_car2309.onnx",
  "headphones.onnx",
  "hedgehog_in_a_bowl.onnx",
  "hedgehog_in_water.onnx",
  "hedgehog_on_rocks.onnx",
  "hedgehog_surrounded_by_flowers.onnx",
  "helicopter.onnx",
  "helicopter2309.onnx",
  "helicopter2310.onnx",
  "hockey_match.onnx",
  "horse.onnx",
  "horse_facing_to_the_left.onnx",
  "horse_facing_to_the_right.onnx",
  "horse_made_of_clouds.onnx",
  "horse_mask.onnx",
  "horse_walking_or_running.onnx",
  "horse_with_white_legs.onnx",
  "hot_air_balloon.onnx",
  "hot_dog.onnx",
  "hot_food.onnx",
  "hourglass.onnx",
  "house.onnx",
  "house_covered_in_snow.onnx",
  "house_in_the_beach.onnx",
  "hummingbird.onnx",
  "icecream.onnx",
  "indoor_vertical_farm2309.onnx",
  "industrial_machinery2309.onnx",
  "industrial_scene2309.onnx",
  "industrial_scene2310.onnx",
  "industrial_scene2311.onnx",
  "industrial_tool_or_machinery2309.onnx",
  "industrial_tool_or_machinery2310.onnx",
  "item_of_office_equipment.onnx",
  "jacket2309.onnx",
  "jellyfish.onnx",
  "kettle.onnx",
  "keyboard2309.onnx",
  "keyboard2310.onnx",
  "kitten.onnx",
  "knife.onnx",
  "ladder.onnx",
  "ladder2309.onnx",
  "ladybug.onnx",
  "lamp.onnx",
  "land_animal2309.onnx",
  "land_vehicle2309.onnx",
  "land_vehicle2310.onnx",
  "lemon.onnx",
  "lemons_in_a_basket.onnx",
  "lighthouse.onnx",
  "lion.onnx",
  "lion_mask.onnx",
  "lion_with_an_open_mouth.onnx",
  "lion_with_a_closed_mouth.onnx",
  "lion_with_closed_eyes.onnx",
  "lion_with_mane_on_its_neck.onnx",
  "lion_with_open_eyes.onnx",
  "living_room.onnx",
  "machine_that_flies2309.onnx",
  "main_course2309.onnx",
  "main_course2310.onnx",
  "main_course2311.onnx",
  "meerkat2309.onnx",
  "microscope.onnx",
  "microwave.onnx",
  "microwave2309.onnx",
  "monitor.onnx",
  "motorcycle2309.onnx",
  "motorized_machine2309.onnx",
  "motorized_machine2310.onnx",
  "motorized_machine2311.onnx",
  "motorized_machine2312.onnx",
  "motor_vehicle.onnx",
  "motor_vehicle2309.onnx",
  "mountain.onnx",
  "mountain2309.onnx",
  "movie_theater2309.onnx",
  "musical_instrument.onnx",
  "natural_landscape2309.onnx",
  "natural_landscape2310.onnx",
  "natural_landscape2312.onnx",
  "natural_landscape2313.onnx",
  "natural_landscape2314.onnx",
  "natural_landscape2315.onnx",
  "nested_colder_bedroom2309.onnx",
  "nested_colder_house2309.onnx",
  "nested_colder_living_room2309.onnx",
  "nested_colder_snowman2309.onnx",
  "nested_electronic_device2309.onnx",
  "nested_electronic_device_circuit_board2309.onnx",
  "nested_electronic_device_mouse2309.onnx",
  "nested_furniture_chair2309.onnx",
  "nested_largest_bird2309.onnx",
  "nested_largest_bird2310.onnx",
  "nested_largest_capybara2309.onnx",
  "nested_largest_dog2309.onnx",
  "nested_largest_dog2310.onnx",
  "nested_largest_elephant22309.onnx",
  "nested_largest_elephant2309.onnx",
  "nested_largest_female_lion2309.onnx",
  "nested_largest_fox2309.onnx",
  "nested_largest_fox2310.onnx",
  "nested_largest_hedgehog2309.onnx",
  "nested_largest_horse2309.onnx",
  "nested_largest_lion2309.onnx",
  "nested_largest_lion2310.onnx",
  "nested_largest_panda2309.onnx",
  "nested_largest_panda2310.onnx",
  "nested_largest_penguin2309.onnx",
  "nested_largest_rabbit2309.onnx",
  "nested_largest_rabbit2310.onnx",
  "nested_largest_raccoon2309.onnx",
  "nested_largest_raccoon2310.onnx",
  "nested_largest_squirrel2309.onnx",
  "nested_largest_squirrel2310.onnx",
  "nested_largest_tiger2309.onnx",
  "nested_largest_turtle2309.onnx",
  "nested_machine_that_flies_helicopter2309.onnx",
  "nested_plant2309.onnx",
  "nested_plant2310.onnx",
  "nested_plant2311.onnx",
  "nested_smallest_bird2309.onnx",
  "nested_smallest_bird2310.onnx",
  "nested_smallest_bird2311.onnx",
  "nested_smallest_bird2312.onnx",
  "nested_smallest_cat2309.onnx",
  "nested_smallest_horse2309.onnx",
  "nested_smallest_horse2310.onnx",
  "nested_smallest_horse2311.onnx",
  "nested_smallest_horse2312.onnx",
  "nested_smallest_hummingbird2309.onnx",
  "nested_smallest_lion2309.onnx",
  "nested_smallest_owl2309.onnx",
  "nested_smallest_starfish2309.onnx",
  "nested_smallest_turtle2309.onnx",
  "nested_smallest_turtle2310.onnx",
  "nested_smallest_zebra2309.onnx",
  "nested_warmer_beach2309.onnx",
  "nested_warmer_bedroom2309.onnx",
  "nested_warmer_cactus2309.onnx",
  "nested_warmer_conference_room2309.onnx",
  "ocean.onnx",
  "octopus.onnx",
  "off_road_vehicle2309.onnx",
  "off_road_vehicle2310.onnx",
  "onions.onnx",
  "oranges_in_a_basket.onnx",
  "orange_fruit.onnx",
  "outdoor_gear2309.onnx",
  "outdoor_gear2310.onnx",
  "owl2309.onnx",
  "pair_of_headphones2309.onnx",
  "pair_of_roller_skates2309.onnx",
  "pair_of_roller_skates2310.onnx",
  "palm_tree.onnx",
  "pancake.onnx",
  "panda.onnx",
  "panda2309.onnx",
  "panda_in_a_forest.onnx",
  "panda_in_a_garden.onnx",
  "panda_in_a_living_room.onnx",
  "panda_in_water.onnx",
  "panda_wearing_glasses.onnx",
  "papaya.onnx",
  "parrot.onnx",
  "penguin.onnx",
  "penguin_behind_rocks.onnx",
  "penguin_on_ice.onnx",
  "penguin_surrounded_by_flowers.onnx",
  "piano.onnx",
  "pineapple.onnx",
  "pineapple_on_pizza.onnx",
  "pirate_ship2309.onnx",
  "pizza2300.onnx",
  "planet.onnx",
  "plant2310.onnx",
  "plant2311.onnx",
  "plant2312.onnx",
  "plant2313.onnx",
  "plant2314.onnx",
  "plant2316.onnx",
  "plant2317.onnx",
  "plant2318.onnx",
  "plant2319.onnx",
  "plant_hanging_from_the_ceiling.onnx",
  "plant_on_the_table.onnx",
  "please_click_on_the_largest_animal2309.onnx",
  "popcorn.onnx",
  "porcelain_teacup.onnx",
  "potatoes.onnx",
  "rabbit.onnx",
  "rabbit_blur.onnx",
  "rabbit_in_the_grass.onnx",
  "rabbit_swimming_in_water.onnx",
  "red_panda2309.onnx",
  "red_panda2310.onnx",
  "red_roses_in_a_garden.onnx",
  "refrigerator.onnx",
  "residential_house.onnx",
  "river.onnx",
  "river2310.onnx",
  "road_traffic2309.onnx",
  "roast_chicken.onnx",
  "robot.onnx",
  "robot2309.onnx",
  "robot2310.onnx",
  "robot2311.onnx",
  "robot2312.onnx",
  "rollercoaster2309.onnx",
  "rose.onnx",
  "rugby_ball.onnx",
  "seaplane.onnx",
  "sea_otter.onnx",
  "sedan_car2309.onnx",
  "server2309.onnx",
  "server2310.onnx",
  "shark.onnx",
  "sheep2309.onnx",
  "shelves2309.onnx",
  "shelves2310.onnx",
  "shoes.onnx",
  "skeleton_ridding_a_bicycle.onnx",
  "skyscraper2309.onnx",
  "smartphone.onnx",
  "smartphone2309.onnx",
  "smartwatch2309.onnx",
  "smiling_dog.onnx",
  "snowman2309.onnx",
  "snowman2310.onnx",
  "snowman2311.onnx",
  "soccer_ball.onnx",
  "someone_playing_football.onnx",
  "someone_playing_golf.onnx",
  "someone_playing_hockey.onnx",
  "someone_playing_soccer.onnx",
  "something_you_can_eat2309.onnx",
  "something_you_can_eat2310.onnx",
  "something_you_can_eat2311.onnx",
  "something_you_can_eat2312.onnx",
  "something_you_can_eat2313.onnx",
  "something_you_can_eat2314.onnx",
  "something_you_can_write_with2309.onnx",
  "something_you_can_write_with2310.onnx",
  "sports_stadium.onnx",
  "sports_stadium2310.onnx",
  "sports_stadium2311.onnx",
  "sports_stadium2312.onnx",
  "squirrel.onnx",
  "squirrel_on_a_tree.onnx",
  "starfish.onnx",
  "steak2309.onnx",
  "steak2310.onnx",
  "steering_wheel.onnx",
  "strawberry_cake.onnx",
  "strawberry_in_a_basket.onnx",
  "sunflower.onnx",
  "sunflowers_in_a_field.onnx",
  "sunny_sky.onnx",
  "surfboard.onnx",
  "sushi2309.onnx",
  "sushi2310.onnx",
  "tall_building.onnx",
  "telescope.onnx",
  "tennis_ball.onnx",
  "toy_house.onnx",
  "toy_penguin.onnx",
  "toy_rabbit.onnx",
  "toy_turtle.onnx",
  "tractor.onnx",
  "tractor0903.onnx",
  "train2309.onnx",
  "trash_bin.onnx",
  "treadmill.onnx",
  "trees2309.onnx",
  "trousers2309.onnx",
  "truck2309.onnx",
  "truck2310.onnx",
  "trumpet.onnx",
  "tulip.onnx",
  "tulips_in_a_vase.onnx",
  "turtle.onnx",
  "turtle_in_the_grass.onnx",
  "turtle_under_the_water.onnx",
  "typewriter.onnx",
  "vending_machine2309.onnx",
  "very_fast_car.onnx",
  "vineyard2309.onnx",
  "vinyl.onnx",
  "violin.onnx",
  "volcano2309.onnx",
  "volcano2310.onnx",
  "volcano2311.onnx",
  "vr_headset2309.onnx",
  "vr_headset2310.onnx",
  "water_animal2309.onnx",
  "whole_glass_bottle.onnx",
]);

const HOMOGLYPHS = Object.freeze({
  "0430": "a",
  "0441": "c",
  "0501": "d",
  "0065": "e",
  "0435": "e",
  "04bb": "h",
  "0069": "i",
  "0456": "i",
  "0458": "j",
  "03f3": "j",
  "04cf": "l",
  "03bf": "o",
  "043e": "o",
  "0440": "p",
  "0455": "s",
  "0445": "x",
  "0443": "y",
  "0335": "-",
});

const PROMPT_PREFIX_PATTERNS = [
  /^(?:please\s+)?(?:click|select)\s+(?:on\s+)?each\s+(?:of\s+the\s+)?(?:image|picture)s?\s+(?:containing|with|of|that\s+(?:contains?|shows?))\s+/i,
  /^(?:please\s+)?(?:click|select)\s+(?:on\s+)?all\s+(?:of\s+the\s+)?(?:image|picture)s?\s+(?:containing|with|of|that\s+(?:contain|show))\s+/i,
  /^(?:please\s+)?(?:click|select)\s+(?:on\s+)?(?:the\s+)?(?:image|picture)s?\s+(?:that\s+(?:contains?|shows?)|containing|with)\s+/i,
  /^(?:please\s+)?(?:click|select)\s+(?:on\s+)?all\s+/i,
  /^(?:please\s+)?(?:click|select)\s+(?:on\s+)?the\s+/i,
  /^(?:please\s+)?(?:click|select)\s+(?:on\s+)?/i,
];

const SYNONYMS = new Map([
  ["bike", "bicycle"],
  ["bikes", "bicycle"],
  ["motorbike", "motorcycle"],
  ["motorbikes", "motorcycle"],
  ["plane", "airplane"],
  ["planes", "airplane"],
  ["aircraft", "airplane"],
  ["aeroplane", "airplane"],
  ["aeroplanes", "airplane"],
  ["ship", "boat"],
  ["ships", "boat"],
  ["automobile", "car"],
  ["automobiles", "car"],
  ["cellphone", "smartphone"],
  ["cell_phone", "smartphone"],
  ["mobile_phone", "smartphone"],
  ["fridge", "refrigerator"],
  ["refridgerator", "refrigerator"],
  ["sneakers", "shoes"],
  ["shoe", "shoes"],
]);

export function normalizePromptText(text) {
  const collapsed = String(text ?? "").replace(/\s+/g, " ").trim();
  let out = "";
  for (const ch of collapsed) {
    const hex = ch.codePointAt(0).toString(16).padStart(4, "0");
    out += Object.prototype.hasOwnProperty.call(HOMOGLYPHS, hex) ? HOMOGLYPHS[hex] : ch;
  }
  return out;
}

export function slugifyPromptLabel(text) {
  return normalizePromptText(text)
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/['’`]/g, "")
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

function stripPromptWrappers(text) {
  let out = normalizePromptText(text).replace(/[.!?]+$/g, "").trim();
  for (const pattern of PROMPT_PREFIX_PATTERNS) {
    const next = out.replace(pattern, "").trim();
    if (next !== out) {
      out = next;
      break;
    }
  }
  return out.replace(/^(?:a|an|the)\s+/i, "").replace(/[.!?]+$/g, "").trim();
}

function mapLastWord(label, transform) {
  const parts = label.split("_");
  if (!parts.length) return label;
  parts[parts.length - 1] = transform(parts.pop());
  return parts.join("_");
}

function singularizeWord(word) {
  if (!word || word.length <= 3) return word;
  if (/ies$/.test(word)) return `${word.slice(0, -3)}y`;
  if (/(?:ches|shes|xes|zes|ses|oes)$/.test(word)) return word.slice(0, -2);
  if (/s$/.test(word) && !/ss$/.test(word)) return word.slice(0, -1);
  return word;
}

function pluralizeWord(word) {
  if (!word || /s$/.test(word)) return word;
  if (/[^aeiou]y$/.test(word)) return `${word.slice(0, -1)}ies`;
  if (/(?:ch|sh|x|z|s)$/.test(word)) return `${word}es`;
  return `${word}s`;
}

function expandLabelVariants(label) {
  const variants = new Set();
  if (!label) return variants;
  const aliases = new Set([label]);
  const withoutRealLife = label.replace(/_in_(?:real_life|the_real_world|the_wild)$/i, "");
  if (withoutRealLife) aliases.add(withoutRealLife);
  for (const alias of [...aliases]) {
    if (alias.startsWith("coldest_")) aliases.add(`colder_${alias.slice("coldest_".length)}`);
    if (alias.startsWith("warmest_")) aliases.add(`warmer_${alias.slice("warmest_".length)}`);
    if (alias.startsWith("biggest_")) aliases.add(`largest_${alias.slice("biggest_".length)}`);
    if (SYNONYMS.has(alias)) aliases.add(SYNONYMS.get(alias));
  }
  for (const alias of aliases) {
    variants.add(alias);
    variants.add(mapLastWord(alias, singularizeWord));
    variants.add(mapLastWord(alias, pluralizeWord));
  }
  return variants;
}

export function promptToModelCandidates(prompt) {
  const rawPrompt = normalizePromptText(prompt).replace(/[.!?]+$/g, "").trim();
  const stripped = stripPromptWrappers(rawPrompt);
  const label = slugifyPromptLabel(stripped);
  const rawSlug = slugifyPromptLabel(rawPrompt);
  const candidates = [];
  const seen = new Set();
  const add = (value) => {
    if (!value || !/^[a-z0-9_]+$/.test(value) || seen.has(value)) return;
    seen.add(value);
    candidates.push(value);
  };
  const addWithPatterns = (value) => {
    add(value);
    add(`nested_${value}`);
    add(`please_click_on_the_${value}`);
  };

  const labelVariants = expandLabelVariants(label);
  addWithPatterns(label);
  for (const variant of labelVariants) addWithPatterns(variant);
  add(rawSlug);
  for (const variant of expandLabelVariants(rawSlug)) addWithPatterns(variant);
  return candidates;
}

function suffixRank(suffix) {
  if (!suffix) return 0;
  const numeric = Number.parseInt(suffix, 10);
  // Prefer a normal YYMM four-digit retrain over the occasional five-digit typo.
  return suffix.length === 4 ? 1_000_000 + numeric : numeric;
}

export function createHcaptchaModelResolver(files = HCAPTCHA_MODEL_FILES) {
  const models = new Map();
  for (const file of files) {
    if (!file.endsWith(".onnx")) continue;
    const stem = file.slice(0, -5);
    const match = stem.match(/(\d{4,5})$/);
    const base = match ? stem.slice(0, match.index) : stem;
    const suffix = match ? match[1] : "";
    const previous = models.get(base);
    if (!previous || suffixRank(suffix) > suffixRank(previous.suffix)) {
      models.set(base, { file, suffix });
    }
  }

  const resolve = (prompt) => {
    for (const candidate of promptToModelCandidates(prompt)) {
      const match = models.get(candidate);
      if (match) return match.file;
    }
    return null;
  };
  resolve.files = files;
  resolve.models = models;
  return resolve;
}

export const resolveHcaptchaModel = createHcaptchaModelResolver();
