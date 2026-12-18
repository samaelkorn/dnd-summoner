export type AbilityKey = 'str' | 'dex' | 'con' | 'int' | 'wis' | 'cha';
export type PhysicalAbilityKey = 'str' | 'dex' | 'con';

export type BuffKey =
  | 'powerAttack'
  | 'arcaneStrike'
  | 'charge'
  | 'haste'
  | 'mageArmor'
  | 'shield'
  | 'barkskin'
  | 'stoneskin';

export type SlotLevel = 1 | 2 | 3;
export type TabKey = 'overview' | 'combat' | 'skills' | 'spells' | 'summon' | 'abilities' | 'equipment' | 'build';
export type Mode = 'fused' | 'unfused';
export type ToastTone = '' | 'danger' | 'success';
export type ModalKind = 'rest' | 'reset';

export interface Skill {
  alias: string;
  name: string;
  ability: AbilityKey;
  ranks: number;
  classSkill: boolean;
  trainedOnly: boolean;
  misc: number;
}

export interface AttackRow {
  kind: 'falchion' | 'bite';
  label: string;
  sub: string;
  bonus: number;
  crit: number;
  diceExpr: string;
  damageDisplay: string;
  average: number;
}

export interface AttackProfile {
  rows: AttackRow[];
  summary: string;
  average: number;
  highestAttack: number;
  falchionDamageDisplay: string;
  attackTitle: string;
}

export interface CharacterState {
  fused: boolean;
  ownHp: number;
  eidolonHp: number;
  eidolonDead: boolean;
  slots: Record<SlotLevel, number>;
  makerJumpUsed: number;
  summonUsed: number;
  buffs: Record<BuffKey, boolean>;
  surgeArms: number;
  autoLink: boolean;
}

export interface CharacterDocument {
  id: string;
  schemaVersion: number;
  revision: number;
  updatedAt: string;
  data: CharacterState;
}

export interface Feedback {
  message: string;
  tone?: ToastTone;
  duration?: number;
}

export interface RollEntry {
  id: number;
  text: string;
  tone: '' | 'miss' | 'crit';
}

export interface SummonCreature {
  name: string;
  href: string | null;
  subtype: string | null;
  starred: boolean;
  elemental: boolean;
}

export interface SummonList {
  level: 1 | 2 | 3 | 4;
  creatures: SummonCreature[];
}
