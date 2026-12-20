import type { AbilityKey, BuffKey, Skill, SlotLevel, TabKey } from './types';

export const CHARACTER_ID = 'zlaya-gusenitsa';
export const CHARACTER_SCHEMA_VERSION = 1;
export const CHARACTER_STORAGE_KEY = 'zlaya-gusenitsa.character.v1';
export const LEGACY_STORAGE_KEY = 'zlaya-gusenitsa-sheet-v1';
export const UI_STORAGE_KEY = 'zlaya-gusenitsa.ui.v1';

export const OWN_HP_MAX = 42;
export const EIDOLON_HP_MAX = 39;
export const EIDOLON_RETURN_HP = Math.floor(EIDOLON_HP_MAX / 2);
export const BAB_FUSED = 6;
export const BAB_OWN = 5;
export const EIDOLON_ARMOR = 6;
export const EIDOLON_NATURAL = 6;
export const SHIELD_MELD = 2;
export const BARKSKIN_BONUS = 3;
export const SLOT_MAX: Record<SlotLevel, number> = { 1: 6, 2: 5, 3: 2 };
export const SUMMON_MAX = 8;
export const JUMP_MAX = 1;
export const TECH_MAX = 2;

export const OWN_ABILITIES: Record<AbilityKey, number> = {
  str: 7,
  dex: 7,
  con: 12,
  int: 10,
  wis: 18,
  cha: 21
};

export const EIDOLON_ABILITIES: Record<'str' | 'dex' | 'con', number> = {
  str: 18,
  dex: 17,
  con: 13
};

export const BASE_SAVES = { fort: 2, ref: 2, will: 5 } as const;

export const BUFF_KEYS: BuffKey[] = [
  'powerAttack',
  'arcaneStrike',
  'charge',
  'haste',
  'mageArmor',
  'shield',
  'barkskin',
  'stoneskin'
];

export const BUFF_LABELS: Record<BuffKey, string> = {
  powerAttack: 'Сокрушительный удар',
  arcaneStrike: 'Волшебный удар',
  charge: 'Атака с разбега',
  haste: 'Ускорение',
  mageArmor: 'Магический доспех',
  shield: 'Щит',
  barkskin: 'Дубовая кожа',
  stoneskin: 'Каменная кожа'
};

export const TABS: { id: TabKey; label: string; mobileLabel?: string }[] = [
  { id: 'overview', label: 'Обзор' },
  { id: 'combat', label: 'Бой' },
  { id: 'skills', label: 'Навыки' },
  { id: 'spells', label: 'Заклинания', mobileLabel: 'Магия' },
  { id: 'summon', label: 'Призыв' },
  { id: 'abilities', label: 'Умения' },
  { id: 'equipment', label: 'Снаряжение', mobileLabel: 'Вещи' },
  { id: 'build', label: 'Эйдолон' }
];

export const SKILL_ABILITY_ABBR: Record<AbilityKey, string> = {
  str: 'С',
  dex: 'Л',
  con: 'В',
  int: 'И',
  wis: 'М',
  cha: 'Х'
};

export const SKILLS: Skill[] = [
  { alias: 'acrobatics', name: 'Акробатика', ability: 'dex', ranks: 0, classSkill: false, trainedOnly: false, misc: 0 },
  { alias: 'bluff', name: 'Блеф', ability: 'cha', ranks: 0, classSkill: false, trainedOnly: false, misc: 0 },
  { alias: 'ride', name: 'Верховая езда', ability: 'dex', ranks: 0, classSkill: true, trainedOnly: false, misc: 0 },
  { alias: 'perception', name: 'Внимание', ability: 'wis', ranks: 5, classSkill: false, trainedOnly: false, misc: 5 },
  { alias: 'survival', name: 'Выживание', ability: 'wis', ranks: 0, classSkill: false, trainedOnly: false, misc: 0 },
  { alias: 'diplomacy', name: 'Дипломатия', ability: 'cha', ranks: 0, classSkill: false, trainedOnly: false, misc: 0 },
  { alias: 'handleAnimal', name: 'Дрессировка', ability: 'cha', ranks: 0, classSkill: true, trainedOnly: true, misc: 0 },
  { alias: 'intimidate', name: 'Запугивание', ability: 'cha', ranks: 0, classSkill: false, trainedOnly: false, misc: 0 },
  { alias: 'knowledgeNobility', name: 'Знание (высший свет)', ability: 'int', ranks: 0, classSkill: true, trainedOnly: true, misc: 0 },
  { alias: 'knowledgeGeography', name: 'Знание (география)', ability: 'int', ranks: 0, classSkill: true, trainedOnly: true, misc: 0 },
  { alias: 'knowledgeEngineering', name: 'Знание (инженерное дело)', ability: 'int', ranks: 0, classSkill: true, trainedOnly: true, misc: 0 },
  { alias: 'knowledgeHistory', name: 'Знание (история)', ability: 'int', ranks: 0, classSkill: true, trainedOnly: true, misc: 0 },
  { alias: 'knowledgeLocal', name: 'Знание (краеведение)', ability: 'int', ranks: 0, classSkill: true, trainedOnly: true, misc: 0 },
  { alias: 'knowledgeArcana', name: 'Знание (магия)', ability: 'int', ranks: 0, classSkill: true, trainedOnly: true, misc: 0 },
  { alias: 'knowledgePlanes', name: 'Знание (планы)', ability: 'int', ranks: 2, classSkill: true, trainedOnly: true, misc: 0 },
  { alias: 'knowledgeDungeoneering', name: 'Знание (подземелья)', ability: 'int', ranks: 0, classSkill: true, trainedOnly: true, misc: 0 },
  { alias: 'knowledgeNature', name: 'Знание (природа)', ability: 'int', ranks: 0, classSkill: true, trainedOnly: true, misc: 0 },
  { alias: 'knowledgeReligion', name: 'Знание (религия)', ability: 'int', ranks: 0, classSkill: true, trainedOnly: true, misc: 0 },
  { alias: 'escapeArtist', name: 'Изворотливость', ability: 'dex', ranks: 0, classSkill: false, trainedOnly: false, misc: 0 },
  { alias: 'perform', name: 'Исполнение (____)', ability: 'cha', ranks: 0, classSkill: false, trainedOnly: false, misc: 0 },
  { alias: 'useMagicDevice', name: 'Использование магических устройств', ability: 'cha', ranks: 4, classSkill: true, trainedOnly: true, misc: 0 },
  { alias: 'spellcraft', name: 'Колдовство', ability: 'int', ranks: 3, classSkill: true, trainedOnly: true, misc: 0 },
  { alias: 'climb', name: 'Лазание', ability: 'str', ranks: 0, classSkill: false, trainedOnly: false, misc: 0 },
  { alias: 'heal', name: 'Лечение', ability: 'wis', ranks: 0, classSkill: false, trainedOnly: false, misc: 0 },
  { alias: 'sleightOfHand', name: 'Ловкость рук', ability: 'dex', ranks: 0, classSkill: false, trainedOnly: true, misc: 0 },
  { alias: 'disguise', name: 'Маскировка', ability: 'cha', ranks: 0, classSkill: false, trainedOnly: false, misc: 0 },
  { alias: 'disableDevice', name: 'Механика', ability: 'dex', ranks: 0, classSkill: false, trainedOnly: true, misc: 0 },
  { alias: 'appraise', name: 'Оценка', ability: 'int', ranks: 0, classSkill: false, trainedOnly: false, misc: 0 },
  { alias: 'swim', name: 'Плавание', ability: 'str', ranks: 0, classSkill: false, trainedOnly: false, misc: 0 },
  { alias: 'fly', name: 'Полёт', ability: 'dex', ranks: 0, classSkill: true, trainedOnly: false, misc: 0 },
  { alias: 'senseMotive', name: 'Проницательность', ability: 'wis', ranks: 0, classSkill: false, trainedOnly: false, misc: 0 },
  { alias: 'profession', name: 'Профессия (_____)', ability: 'wis', ranks: 0, classSkill: true, trainedOnly: true, misc: 0 },
  { alias: 'craft', name: 'Ремесло (__)', ability: 'int', ranks: 0, classSkill: true, trainedOnly: false, misc: 0 },
  { alias: 'stealth', name: 'Скрытность', ability: 'dex', ranks: 0, classSkill: false, trainedOnly: false, misc: 0 },
  { alias: 'linguistics', name: 'Языкознание', ability: 'int', ranks: 0, classSkill: true, trainedOnly: true, misc: 0 }
];

export const SLOT_META: Record<SlotLevel, string> = {
  1: '4 базовые + 2 от Харизмы',
  2: '3 базовые + 2 от Харизмы',
  3: '1 базовая + 1 от Харизмы'
};

export const INITIAL_SKILL_RESULT = 'Нажмите «д20» в строке навыка, чтобы бросить проверку.';

export const ROLL_LOG_LIMIT = 16;
