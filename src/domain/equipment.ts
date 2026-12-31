/**
 * Inventory snapshot.
 *
 * The data is deliberately plain and serializable: later a Google Sheets
 * adapter can replace this list with normalized rows of the same shape,
 * while weights and carrying capacity remain pure functions below.
 */
import { getLevelProfile } from './levels';
import type { CharacterLevel } from './types';

export type EquipmentGroup = 'worn' | 'quick' | 'backpack';

export interface EquipmentItem {
  id: string;
  name: string;
  group: EquipmentGroup;
  quantity: number;
  weightEach: number;
  slot?: string;
  note?: string;
}

export const EQUIPMENT_ITEMS: readonly EquipmentItem[] = [
  {
    id: 'falchion',
    name: 'Фальшион',
    group: 'quick',
    quantity: 4,
    weightEach: 8,
    note: 'Двуручный, 2д4, крит 18–20 / ×2. По одному в каждой паре рук эйдолона.'
  },
  {
    id: 'spare-falchion',
    name: 'Фальшион (запасной)',
    group: 'quick',
    quantity: 2,
    weightEach: 8,
    note: 'Для временных пар рук от «Эволюционного всплеска».'
  },
  {
    id: 'component-pouch',
    name: 'Компонентный мешочек',
    group: 'quick',
    quantity: 1,
    weightEach: 2,
    note: 'Материальные компоненты заклинаний.'
  },
  {
    id: 'backpack',
    name: 'Заплечный мешок',
    group: 'backpack',
    quantity: 1,
    weightEach: 2,
    note: 'Сам рюкзак. Содержимое пока не добавлено.'
  },
  {
    id: 'travel-clothes',
    name: 'Дорожная одежда',
    group: 'worn',
    quantity: 1,
    weightEach: 5,
    slot: 'Тело'
  },
  {
    id: 'cloak',
    name: 'Плащ',
    group: 'worn',
    quantity: 1,
    weightEach: 1,
    slot: 'Плечи'
  }
];

export interface EquipmentWeights {
  worn: number;
  quick: number;
  backpack: number;
  total: number;
}

export function equipmentItemWeight(item: EquipmentItem): number {
  return item.quantity * item.weightEach;
}

/**
 * Inventory for the selected level. The spreadsheet adapter can replace this
 * overlay later without changing the weight and carrying-capacity functions.
 */
export function equipmentForLevel(level: CharacterLevel): EquipmentItem[] {
  const profile = getLevelProfile(level);
  return EQUIPMENT_ITEMS.map((item) => {
    if (item.id === 'falchion') {
      return {
        ...item,
        quantity: profile.armsPairs,
        note: `Двуручный, 2д4, крит 18–20 / ×2. Рабочих фальшионов — ${profile.armsPairs}, по одному на пару рук от обычных эволюций.`
      };
    }
    if (item.id === 'spare-falchion') {
      return {
        ...item,
        quantity: profile.techMax,
        note: `Для временных пар рук от «Эволюционного всплеска»; максимум — ${profile.techMax}.`
      };
    }
    return item;
  }).filter((item) => item.quantity > 0);
}

export function equipmentByGroup(
  group: EquipmentGroup,
  items: readonly EquipmentItem[] = EQUIPMENT_ITEMS
): EquipmentItem[] {
  return items.filter((item) => item.group === group);
}

export function calculateEquipmentWeights(
  items: readonly EquipmentItem[] = EQUIPMENT_ITEMS
): EquipmentWeights {
  const weights: EquipmentWeights = { worn: 0, quick: 0, backpack: 0, total: 0 };
  for (const item of items) {
    const weight = equipmentItemWeight(item);
    weights[item.group] += weight;
    weights.total += weight;
  }
  return weights;
}

export interface CarryingCapacity {
  light: number;
  medium: number;
  heavy: number;
  overhead: number;
  liftOffGround: number;
  pushDrag: number;
}

/** Maximum heavy load by Strength, Pathfinder Core Rulebook table. */
const HEAVY_LOAD_BY_STRENGTH: Record<number, number> = {
  1: 10,
  2: 20,
  3: 30,
  4: 40,
  5: 50,
  6: 60,
  7: 70,
  8: 80,
  9: 90,
  10: 100,
  11: 115,
  12: 130,
  13: 150,
  14: 175,
  15: 200,
  16: 230,
  17: 260,
  18: 300,
  19: 350,
  20: 400,
  21: 460,
  22: 520,
  23: 600,
  24: 700,
  25: 800,
  26: 920,
  27: 1040,
  28: 1200,
  29: 1400,
  30: 1600
};

export function carryingCapacity(strength: number): CarryingCapacity {
  const key = Math.min(30, Math.max(1, Math.trunc(strength)));
  const heavy = HEAVY_LOAD_BY_STRENGTH[key] ?? HEAVY_LOAD_BY_STRENGTH[30];
  return {
    light: Math.floor(heavy / 3),
    medium: Math.floor((heavy * 2) / 3),
    heavy,
    overhead: heavy,
    liftOffGround: heavy * 2,
    pushDrag: heavy * 5
  };
}

export type LoadLevel = 'light' | 'medium' | 'heavy' | 'overloaded';

export const LOAD_LABELS: Record<LoadLevel, string> = {
  light: 'Лёгкая нагрузка',
  medium: 'Средняя нагрузка',
  heavy: 'Тяжёлая нагрузка',
  overloaded: 'Перегрузка'
};

export function classifyLoad(totalWeight: number, capacity: CarryingCapacity): LoadLevel {
  if (totalWeight <= capacity.light) return 'light';
  if (totalWeight <= capacity.medium) return 'medium';
  if (totalWeight <= capacity.heavy) return 'heavy';
  return 'overloaded';
}
