import type { MealSlot } from '../db';

export interface MealOption {
  id: string;
  title: string;
  items: string[]; // what goes on the plate
  kcal: number;
  protein: number;
  veg: boolean; // eggs count as non-veg (Tuesday is veg)
  tip?: string;
}

export interface SlotInfo { slot: MealSlot; label: string; time: string; from: number; kcal: number; protein: number }

/** Roughly 1,500–1,650 kcal planned, leaving room for chai, a fruit or an extra roti. */
export const SLOTS: SlotInfo[] = [
  { slot: 'breakfast', label: 'Breakfast', time: '8–9 am', from: 5, kcal: 350, protein: 25 },
  { slot: 'lunch', label: 'Lunch', time: '1–2 pm', from: 11, kcal: 600, protein: 40 },
  { slot: 'snack', label: 'Snack', time: '5 pm or after gym', from: 16, kcal: 200, protein: 20 },
  { slot: 'dinner', label: 'Dinner', time: '8–9 pm', from: 19, kcal: 450, protein: 35 },
];

export const MEALS: Record<MealSlot, MealOption[]> = {
  breakfast: [
    { id: 'b-bhurji', title: 'Egg bhurji + roti', items: ['2 whole eggs + 3 egg whites, bhurji in 1 tsp oil', '1 roti', 'Black coffee'], kcal: 345, protein: 26, veg: false },
    { id: 'b-omelette', title: 'Masala omelette + toast', items: ['3-egg omelette with onion, tomato, chilli (1 tsp oil)', '1 slice whole-wheat bread', 'Black coffee'], kcal: 350, protein: 22, veg: false },
    { id: 'b-boiled', title: 'Boiled eggs, fruit + whey', items: ['2 boiled eggs', '1 fruit (apple, guava, orange)', '1 scoop whey in water'], kcal: 350, protein: 37, veg: false, tip: 'Fastest option on busy mornings.' },
    { id: 'b-oats', title: 'Whey oats', items: ['40 g oats cooked in water', '1 scoop whey stirred in after cooking', '½ banana, cinnamon'], kcal: 320, protein: 30, veg: true },
    { id: 'b-chilla', title: 'Besan chilla + curd', items: ['2 besan chillas with onion and tomato (1 tsp oil)', '1 katori curd', 'Mint chutney'], kcal: 355, protein: 17, veg: true },
    { id: 'b-paneer', title: 'Paneer bhurji + roti', items: ['75 g paneer bhurji (1 tsp oil)', '1 roti', '1 katori curd'], kcal: 435, protein: 22, veg: true },
  ],
  lunch: [
    { id: 'l-chicken-roti', title: 'Chicken curry + roti', items: ['150 g chicken curry (1 tsp oil)', '2 roti', 'Salad', '1 katori curd'], kcal: 605, protein: 57, veg: false },
    { id: 'l-chicken-rice', title: 'Chicken, dal + rice', items: ['120 g chicken (1 tsp oil)', '1 katori dal', '1 katori rice', 'Salad'], kcal: 605, protein: 50, veg: false },
    { id: 'l-egg-curry', title: 'Egg curry + roti', items: ['3-egg curry (1 tsp oil)', '2 roti', 'Salad', '1 katori curd'], kcal: 580, protein: 29, veg: false },
    { id: 'l-soya', title: 'Soya chunk curry + roti', items: ['50 g dry soya chunks as curry (1 tsp oil)', '2 roti', '1 katori curd'], kcal: 510, protein: 37, veg: true },
    { id: 'l-paneer-dal', title: 'Paneer sabzi, dal + roti', items: ['100 g paneer sabzi (1 tsp oil)', '1 katori dal', '2 roti'], kcal: 660, protein: 33, veg: true },
    { id: 'l-rajma', title: 'Rajma chawal + curd', items: ['1 katori rajma', '1 katori rice', '1 katori curd', 'Salad'], kcal: 500, protein: 19, veg: true, tip: 'Lower in protein — have whey as your snack.' },
  ],
  snack: [
    { id: 's-whey-fruit', title: 'Whey shake + fruit', items: ['1 scoop whey in water', '1 fruit'], kcal: 200, protein: 25, veg: true, tip: 'Best within an hour after training.' },
    { id: 's-chana', title: 'Roasted chana + chai', items: ['30 g roasted chana', 'Chai without sugar'], kcal: 150, protein: 8, veg: true },
    { id: 's-eggs', title: 'Boiled eggs + coffee', items: ['2 boiled eggs', 'Black coffee'], kcal: 150, protein: 12, veg: false },
    { id: 's-sprouts', title: 'Sprouts chaat', items: ['1 katori moong sprouts', 'Onion, tomato, lemon, chaat masala'], kcal: 120, protein: 9, veg: true },
  ],
  dinner: [
    { id: 'd-tandoori', title: 'Tandoori chicken + roti', items: ['150 g tandoori or grilled chicken', 'Big salad + mint chutney', '1 roti'], kcal: 380, protein: 50, veg: false },
    { id: 'd-chicken-sabzi', title: 'Chicken bhuna + sabzi', items: ['150 g chicken bhuna (1 tsp oil)', '1 katori sabzi', '1 roti'], kcal: 475, protein: 52, veg: false },
    { id: 'd-paneer-tikka', title: 'Paneer tikka + roti', items: ['100 g paneer tikka', 'Big salad', '1 roti'], kcal: 395, protein: 22, veg: true },
    { id: 'd-dal-sabzi', title: 'Dal, sabzi, roti + curd', items: ['1 katori dal', '1 katori sabzi', '2 roti', '1 katori curd'], kcal: 520, protein: 23, veg: true },
    { id: 'd-khichdi', title: 'Moong dal khichdi + curd', items: ['1½ katori moong dal khichdi', '1 katori curd', 'Salad'], kcal: 390, protein: 17, veg: true },
  ],
};

/** Suggestion for a slot on a date: rotates daily, veg-only on Tuesdays. */
export function suggest(slot: MealSlot, dayIndex: number, vegOnly: boolean): MealOption[] {
  const opts = MEALS[slot].filter((o) => !vegOnly || o.veg);
  const k = dayIndex % opts.length;
  return [...opts.slice(k), ...opts.slice(0, k)];
}
