import { describe, expect, it } from 'vitest';
import {
  EQUIPMENT_ITEMS,
  calculateEquipmentWeights,
  carryingCapacity,
  classifyLoad,
  equipmentByGroup
} from '../domain/equipment';

describe('Снаряжение', () => {
  it('разделяет вещи на надетое, быстрый доступ и рюкзак', () => {
    expect(equipmentByGroup('worn').map((item) => item.name)).toEqual(['Дорожная одежда', 'Плащ']);
    expect(equipmentByGroup('quick').map((item) => item.name)).toEqual([
      'Фальшион',
      'Фальшион (запасной)',
      'Компонентный мешочек'
    ]);
    expect(equipmentByGroup('backpack').map((item) => item.name)).toEqual(['Заплечный мешок']);
    expect(EQUIPMENT_ITEMS.some((item) => /сапог/i.test(item.name))).toBe(false);
  });

  it('считает вес по группам и общий вес', () => {
    expect(calculateEquipmentWeights()).toEqual({
      worn: 6,
      quick: 42,
      backpack: 2,
      total: 50
    });
  });

  it('даёт грузоподъёмность для своей Силы 7 и Силы эйдолона 18', () => {
    expect(carryingCapacity(7)).toEqual({
      light: 23,
      medium: 46,
      heavy: 70,
      overhead: 70,
      liftOffGround: 140,
      pushDrag: 350
    });
    expect(carryingCapacity(18)).toEqual({
      light: 100,
      medium: 200,
      heavy: 300,
      overhead: 300,
      liftOffGround: 600,
      pushDrag: 1500
    });
  });

  it('определяет категорию нагрузки', () => {
    expect(classifyLoad(42, carryingCapacity(18))).toBe('light');
    expect(classifyLoad(42, carryingCapacity(7))).toBe('medium');
    expect(classifyLoad(50, carryingCapacity(18))).toBe('light');
    expect(classifyLoad(50, carryingCapacity(7))).toBe('heavy');
    expect(classifyLoad(23, carryingCapacity(7))).toBe('light');
    expect(classifyLoad(24, carryingCapacity(7))).toBe('medium');
    expect(classifyLoad(47, carryingCapacity(7))).toBe('heavy');
    expect(classifyLoad(71, carryingCapacity(7))).toBe('overloaded');
  });
});
