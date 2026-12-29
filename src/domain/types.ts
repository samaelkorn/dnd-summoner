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
export type CharacterLevel = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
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
  level: CharacterLevel;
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

export interface AttackRollResult {
  natural: number;
  total: number;
  threat: boolean;
  autoMiss: boolean;
  autoHit: boolean;
}

export type ConfirmationStatus = 'pending' | 'confirmed' | 'failed';

export interface ConfirmationRollResult {
  natural: number;
  total: number;
  status: ConfirmationStatus;
}

export interface DamageRollResult {
  expr: string;
  critical: boolean;
  rolls: number[][];
  modifier: number;
  instances: number[];
  total: number;
}

export interface CombatRollGroup {
  id: string;
  label: string;
  order: number;
  kind: AttackRow['kind'];
  bonus: number;
  crit: number;
  attack: AttackRollResult | null;
  confirmation: ConfirmationRollResult | null;
  damage: DamageRollResult | null;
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
