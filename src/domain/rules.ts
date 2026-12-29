import {
  BUFF_KEYS,
  BUFF_LABELS,
  SKILL_ABILITY_ABBR
} from './constants';
import { getLevelProfile, normalizeLevel } from './levels';
import { buildExpr, diceAverage, formatDecimal, mod, plural, prettyExpr, signed } from './dice';
import type {
  AbilityKey,
  AttackProfile,
  AttackRow,
  BuffKey,
  CharacterLevel,
  CharacterState,
  Skill,
  SlotLevel
} from './types';

export interface ACResult {
  dex: number;
  armor: number;
  natural: number;
  shield: number;
  dodge: number;
  charge: number;
  size: number;
  total: number;
  touch: number;
  flat: number;
}

export interface SaveResult {
  con: number;
  dex: number;
  wis: number;
  fort: number;
  ref: number;
  will: number;
  enchant: number;
}

export interface DetailResult {
  bab: number;
  str: number;
  dex: number;
  cmb: number;
  cmd: number;
  init: number;
  speed: number;
  baseSpeed: number;
  touch: number;
  flat: number;
}

export interface SkillResult {
  abilityMod: number;
  classBonus: number;
  sizeMod: number;
  total: number;
  available: boolean;
}

export interface BuffControl {
  disabled: boolean;
  pressed: boolean;
  mark: string;
}

export interface LevelControl {
  disabled: boolean;
  title: string;
}

export interface SheetControls {
  modeFusedDisabled: boolean;
  modeFusedTitle: string;
  modeUnfusedTitle: string;
  chipAlert: boolean;
  chipEffectsTitle: string;
  chipHpTitle: string;
  buffs: Record<BuffKey, BuffControl>;
  surgeMinusDisabled: boolean;
  surgePlusDisabled: boolean;
  autoLinkChecked: boolean;
  healEidolonDisabled: boolean;
  healEidolonTitle: string;
  jumpUseDisabled: boolean;
  jumpUseTitle: string;
  jumpUndoDisabled: boolean;
  summonUseDisabled: boolean;
  summonUseTitle: string;
  summonUndoDisabled: boolean;
  cast: Record<SlotLevel, LevelControl>;
}

export interface HpView {
  ownPercent: number;
  tempPercent: number;
  warning: string | null;
}

export interface SheetViewModel {
  ac: ACResult;
  saves: SaveResult;
  details: DetailResult;
  profile: AttackProfile;
  vm: ReturnType<typeof buildBindings>;
  controls: SheetControls;
  hp: HpView;
  activeEffects: string[];
}

export function freshCharacterState(level: CharacterLevel = 7): CharacterState {
  const profile = getLevelProfile(level);
  return {
    level,
    fused: true,
    ownHp: profile.ownHpMax,
    eidolonHp: profile.eidolonHpMax,
    eidolonDead: false,
    slots: { 1: 0, 2: 0, 3: 0 },
    makerJumpUsed: 0,
    summonUsed: 0,
    buffs: {
      powerAttack: false,
      arcaneStrike: false,
      charge: false,
      haste: false,
      mageArmor: false,
      shield: false,
      barkskin: false,
      stoneskin: false
    },
    surgeArms: 0,
    autoLink: false
  };
}

function clampInt(value: unknown, min: number, max: number, fallback: number): number {
  const number = Number.isFinite(Number(value)) ? Math.round(Number(value)) : fallback;
  return Math.min(max, Math.max(min, number));
}

function toBool(value: unknown, fallback = false): boolean {
  return typeof value === 'boolean' ? value : fallback;
}

export function sanitizeCharacterState(candidate: unknown): CharacterState {
  const source = candidate && typeof candidate === 'object' ? (candidate as Record<string, unknown>) : {};
  const level = normalizeLevel(source.level);
  const next = freshCharacterState(level);
  const profile = getLevelProfile(level);
  const sourceSlots = source.slots && typeof source.slots === 'object'
    ? (source.slots as Record<string, unknown>)
    : {};
  const sourceBuffs = source.buffs && typeof source.buffs === 'object'
    ? (source.buffs as Record<string, unknown>)
    : {};

  next.fused = toBool(source.fused, next.fused);
  next.ownHp = clampInt(source.ownHp, 0, profile.ownHpMax, next.ownHp);
  next.eidolonHp = clampInt(source.eidolonHp, 0, profile.eidolonHpMax, next.eidolonHp);
  next.eidolonDead = toBool(source.eidolonDead, next.eidolonDead);
  next.slots = {
    1: clampInt(sourceSlots[1], 0, profile.slotMax[1], 0),
    2: clampInt(sourceSlots[2], 0, profile.slotMax[2], 0),
    3: clampInt(sourceSlots[3], 0, profile.slotMax[3], 0)
  };
  next.makerJumpUsed = clampInt(source.makerJumpUsed, 0, profile.jumpMax, 0);
  next.summonUsed = clampInt(source.summonUsed, 0, profile.summonMax, 0);
  next.surgeArms = clampInt(source.surgeArms, 0, profile.techMax, 0);
  next.autoLink = toBool(source.autoLink, next.autoLink);

  for (const key of BUFF_KEYS) {
    next.buffs[key] = toBool(sourceBuffs[key], next.buffs[key]) && profile.availableBuffs.includes(key);
  }

  if (next.eidolonDead) {
    next.eidolonHp = 0;
    next.fused = false;
    next.surgeArms = 0;
  }

  if (!next.eidolonDead && next.eidolonHp <= 0) {
    next.eidolonDead = true;
    next.fused = false;
    next.surgeArms = 0;
  }

  if (next.fused && (next.eidolonDead || next.eidolonHp <= 0 || next.ownHp <= 0)) {
    next.fused = false;
    next.surgeArms = 0;
  }

  if (!next.fused) {
    next.surgeArms = 0;
    next.buffs.powerAttack = false;
  }

  return next;
}

export function currentPhys(state: CharacterState): Record<'str' | 'dex' | 'con', number> {
  const profile = getLevelProfile(state.level);
  return state.fused
    ? profile.eidolonAbilities
    : {
        str: profile.ownAbilities.str,
        dex: profile.ownAbilities.dex,
        con: profile.ownAbilities.con
      };
}

export function currentBab(state: CharacterState): number {
  const profile = getLevelProfile(state.level);
  return state.fused ? profile.babFused : profile.babOwn;
}

export function canFuse(state: CharacterState): boolean {
  return !state.eidolonDead && state.eidolonHp > 0 && state.ownHp > 0;
}

export function getActiveEffects(state: CharacterState): string[] {
  const names: string[] = [];
  for (const key of BUFF_KEYS) {
    if (state.buffs[key]) names.push(BUFF_LABELS[key]);
  }
  if (state.surgeArms > 0) {
    names.push(`Временные руки ×${state.surgeArms}`);
  }
  return names;
}

export function calcAC(state: CharacterState): ACResult {
  const profile = getLevelProfile(state.level);
  const phys = currentPhys(state);
  const dex = mod(phys.dex);
  const armor = Math.max(state.fused ? profile.eidolonArmor : 0, state.buffs.mageArmor ? 4 : 0);
  const natural = (state.fused ? profile.eidolonNatural : 0) + (state.buffs.barkskin ? profile.barkskinBonus : 0);
  const shield = Math.max(state.fused ? profile.shieldMeld : 0, state.buffs.shield ? 4 : 0);
  const dodge = state.buffs.haste ? 1 : 0;
  const charge = state.buffs.charge ? -2 : 0;
  const size = state.fused ? profile.sizeAcPenalty : 0;

  return {
    dex,
    armor,
    natural,
    shield,
    dodge,
    charge,
    size,
    total: 10 + dex + armor + natural + shield + dodge + charge + size,
    touch: 10 + dex + dodge + charge,
    flat: 10 + armor + natural + shield + charge + size
  };
}

export function formatACBreak(ac: ACResult): string {
  const terms: { label: string; value: number }[] = [];
  const add = (label: string, value: number) => {
    if (value !== 0) terms.push({ label, value });
  };
  add('Лов.', ac.dex);
  add('броня', ac.armor);
  add('естеств.', ac.natural);
  add('щит', ac.shield);
  add('уклон.', ac.dodge);
  add('разбег', ac.charge);
  add('размер', ac.size);

  let result = '10';
  for (const term of terms) {
    result += `${term.value > 0 ? ' + ' : ' − '}${Math.abs(term.value)} (${term.label})`;
  }
  return result;
}

export function calcSaves(state: CharacterState): SaveResult {
  const profile = getLevelProfile(state.level);
  const phys = currentPhys(state);
  const con = mod(phys.con);
  const dex = mod(phys.dex);
  const wis = mod(profile.ownAbilities.wis);
  const shieldMeld = state.fused ? profile.shieldMeld : 0;
  const haste = state.buffs.haste ? 1 : 0;
  const base = profile.baseSaves;
  const devotion = state.fused && profile.devotion ? 4 : 0;

  return {
    con,
    dex,
    wis,
    fort: base.fort + con + shieldMeld,
    ref: base.ref + dex + shieldMeld + haste,
    will: base.will + wis + shieldMeld,
    enchant: base.will + wis + shieldMeld + 2 + devotion
  };
}

export function calcAttacks(state: CharacterState): AttackProfile {
  const profile = getLevelProfile(state.level);
  const fused = state.fused;
  const bab = currentBab(state);
  const phys = currentPhys(state);
  const str = mod(phys.str);
  const haste = state.buffs.haste ? 1 : 0;
  const charge = state.buffs.charge ? 2 : 0;
  const powerAttack = fused && state.buffs.powerAttack;
  const arcaneStrike = state.buffs.arcaneStrike;
  const paPenalty = powerAttack ? 2 : 0;
  const mwfPenalty = fused && profile.armsPairs > 1 ? 4 : 0;
  const sizePenalty = fused ? profile.sizeAttackPenalty : 0;
  const attackBonus = bab + str + haste + charge - paPenalty - mwfPenalty + sizePenalty;

  const strTwoHanded = str >= 0 ? Math.floor(str * 1.5) : str;
  const falchionBonus = strTwoHanded + (powerAttack ? 6 : 0) + (arcaneStrike ? 2 : 0);
  const falchionExpr = buildExpr('2d4', falchionBonus);
  const falchionDisplay = prettyExpr(falchionExpr);

  const biteBonus = Math.floor(str / 2) + (powerAttack ? 2 : 0) + (arcaneStrike ? 2 : 0);
  const biteExpr = buildExpr(profile.biteDice, biteBonus);
  const biteDisplay = prettyExpr(biteExpr);

  const rows: AttackRow[] = [];
  const addFalchion = (label: string, sub: string, bonus: number) => {
    rows.push({
      kind: 'falchion',
      label,
      sub,
      bonus,
      crit: 18,
      diceExpr: falchionExpr,
      damageDisplay: falchionDisplay,
      average: diceAverage(falchionExpr)
    });
  };

  if (fused) {
    addFalchion('Основной фальшион — 1-я атака', 'фальшион · двуручный · крит 18–20 / ×2', attackBonus);
    if (bab >= 6) {
      addFalchion('Основной фальшион — 2-я атака', 'фальшион · двуручный · крит 18–20 / ×2', attackBonus - 5);
    }

    const offhandCount = profile.armsPairs - 1 + (state.surgeArms > 0 ? state.surgeArms : 0);
    for (let index = 1; index <= offhandCount; index += 1) {
      addFalchion(
        `Внеочередной фальшион ${index}`,
        'фальшион · двуручный · крит 18–20 / ×2',
        attackBonus
      );
    }

    if (haste) {
      addFalchion(
        'Ускорение — дополнительная атака',
        'фальшион · дополнительная атака при полной атаке',
        attackBonus
      );
    }

    rows.push({
      kind: 'bite',
      label: 'Укус — вторичная атака',
      sub: 'вторичная естественная атака · крит 20 / ×2',
      bonus: bab + str + haste + charge - paPenalty - 5 + sizePenalty,
      crit: 20,
      diceExpr: biteExpr,
      damageDisplay: biteDisplay,
      average: diceAverage(biteExpr)
    });
  } else {
    addFalchion('Фальшион', 'двумя руками · крит 18–20 / ×2', attackBonus);
    if (bab >= 6) {
      addFalchion('Фальшион — 2-я атака', 'двумя руками · крит 18–20 / ×2', attackBonus - 5);
    }
    if (haste) {
      addFalchion(
        'Ускорение — дополнительная атака',
        'фальшион · дополнительная атака при полной атаке',
        attackBonus
      );
    }
  }

  const average = rows.reduce((sum, row) => sum + row.average, 0);
  const falchionCount = rows.filter((row) => row.kind === 'falchion').length;
  const attackCount = rows.length;

  let summary = '';
  if (fused) {
    summary = `Полная атака: ${attackCount} ${plural(attackCount, 'атака', 'атаки', 'атак')} — ${falchionCount} ${plural(falchionCount, 'фальшион', 'фальшиона', 'фальшионов')} и укус.`;
    if (state.buffs.haste) {
      summary += ' В том числе дополнительная атака от «Ускорения».';
    }
  } else {
    summary = `Полная атака: ${attackCount} ${plural(attackCount, 'атака', 'атаки', 'атак')} — фальшион.`;
    if (state.buffs.haste) {
      summary += ' В том числе дополнительная атака от «Ускорения».';
    }
  }

  const firstFalchion = rows.find((row) => row.kind === 'falchion');
  return {
    rows,
    summary,
    average,
    highestAttack: rows.length ? rows[0].bonus : 0,
    falchionDamageDisplay: firstFalchion ? firstFalchion.damageDisplay : falchionDisplay,
    attackTitle: fused ? 'Атаки в слиянии' : 'Атака в обычной форме'
  };
}

export function calcDetails(state: CharacterState, ac: ACResult): DetailResult {
  const profile = getLevelProfile(state.level);
  const phys = currentPhys(state);
  const bab = currentBab(state);
  const str = mod(phys.str);
  const dex = mod(phys.dex);
  const dodge = state.buffs.haste ? 1 : 0;
  const charge = state.buffs.charge ? -2 : 0;
  const baseSpeed = state.fused ? 40 : 30;
  const speed = state.buffs.haste ? Math.min(baseSpeed * 2, baseSpeed + 30) : baseSpeed;

  return {
    bab,
    str,
    dex,
    cmb: bab + str + (state.fused ? profile.sizeCmbBonus : 0),
    cmd: 10 + bab + str + dex + dodge + charge + (state.fused ? profile.sizeCmbBonus : 0),
    init: dex,
    speed,
    baseSpeed,
    touch: ac.touch,
    flat: ac.flat
  };
}

export function calcSkill(state: CharacterState, skill: Skill): SkillResult {
  const profile = getLevelProfile(state.level);
  const phys = currentPhys(state);
  const score = ['str', 'dex', 'con'].includes(skill.ability)
    ? phys[skill.ability as 'str' | 'dex' | 'con']
    : profile.ownAbilities[skill.ability as AbilityKey];
  const abilityMod = mod(score);
  const classBonus = skill.classSkill && skill.ranks > 0 ? 3 : 0;
  const sizeMod = state.fused ? profile.sizeSkillModifiers[skill.alias] ?? 0 : 0;

  return {
    abilityMod,
    classBonus,
    sizeMod,
    total: abilityMod + skill.ranks + classBonus + skill.misc + sizeMod,
    available: !skill.trainedOnly || skill.ranks > 0
  };
}

export function skillLabel(skill: Skill): string {
  return `${skill.name} (${SKILL_ABILITY_ABBR[skill.ability]})`;
}

export function buildBindings(
  state: CharacterState,
  ac: ACResult,
  saves: SaveResult,
  details: DetailResult,
  profile: AttackProfile
) {
  const levelProfile = getLevelProfile(state.level);
  const fused = state.fused;
  const phys = currentPhys(state);
  const own = levelProfile.ownAbilities;
  const activeEffects = getActiveEffects(state);
  const activeCount = activeEffects.length;
  const isUnconscious = state.ownHp <= 0;
  const isDead = state.eidolonDead;
  const effectsLabel =
    activeCount === 0
      ? 'нет'
      : `${activeCount} ${plural(activeCount, 'эффект', 'эффекта', 'эффектов')}`;

  let heroEyebrow = 'Сплавление с эйдолоном';
  let heroTitle = 'Многорукая боевая форма';
  let heroText =
    'В слиянии вы используете физические характеристики эйдолона, его броню, естественную броню и БМА.';
  if (isUnconscious) {
    heroEyebrow = 'При смерти';
    heroTitle = 'Без сознания';
    heroText =
      'У вас 0 ПЗ. Эйдолон изгнан, пока вы без сознания. Сначала восстановите сознание и ПЗ.';
  } else if (isDead) {
    heroEyebrow = 'Слияние недоступно';
    heroTitle = 'Эйдолон погиб';
    heroText =
      `Эйдолон вернётся на следующий день с половиной ПЗ — ${levelProfile.eidolonReturnHp}. Пока вы в обычной форме.`;
  } else if (!fused) {
    heroEyebrow = 'Обычная форма';
    heroTitle = 'Без эйдолона';
    heroText = `Эйдолон отпущен. Ваши характеристики снова свои: Сила ${own.str}, Ловкость ${own.dex}, Выносливость ${own.con}; БМА ${signed(levelProfile.babOwn)}. Слияние вернёт физические характеристики эйдолона, его броню и временные ПЗ.`;
  } else {
    heroText = `В слиянии вы используете Силу, Ловкость и Выносливость эйдолона, его броню, естественную броню и БМА. Ваши ПЗ — ${state.ownHp}, временные ПЗ эйдолона — ${state.eidolonHp}.`;
  }

  let tempHpNote = 'Пока вы в слиянии, урон сначала уменьшает эти ПЗ. На нуле эйдолон погибает.';
  if (isDead) {
    tempHpNote = `Эйдолон погиб. На следующий день вернётся с ${levelProfile.eidolonReturnHp} ПЗ (половина максимума).`;
  } else if (!fused) {
    tempHpNote = 'Временные ПЗ действуют только в слиянии. Сейчас эйдолон не надет.';
  }

  let hpTotal = `${state.ownHp} своих; временные ПЗ не действуют`;
  if (isDead) {
    hpTotal = `${state.ownHp} своих; эйдолон погиб`;
  } else if (fused) {
    hpTotal = `${state.ownHp} своих + ${state.eidolonHp} временных = ${state.ownHp + state.eidolonHp}`;
  }

  let chipHp = `${state.ownHp}`;
  if (fused) {
    chipHp = `${state.ownHp} + ${state.eidolonHp}`;
  }

  let chipForm = 'Обычная форма';
  if (fused) chipForm = 'Слияние';
  else if (isDead) chipForm = 'Эйдолон погиб';

  const speedNote = state.buffs.haste
    ? `База ${details.baseSpeed} фт. + 30 фт. от «Ускорения».`
    : `База ${state.fused ? `эйдолона ${details.baseSpeed} фт.` : `${details.baseSpeed} фт.`}`;

  const initNote = `Ловкость ${signed(details.dex)}`;
  const saveSuffix = fused && levelProfile.shieldMeld ? `, Защита слияния +${levelProfile.shieldMeld}` : '';
  const willSub = `база +${levelProfile.baseSaves.will}, Мудрость ${signed(saves.wis)}${saveSuffix}`;
  const fortSub = `база +${levelProfile.baseSaves.fort}, Выносливость ${signed(saves.con)}${saveSuffix}`;
  const refSub = `база +${levelProfile.baseSaves.ref}, Ловкость ${signed(saves.dex)}${saveSuffix}${state.buffs.haste ? ', Ускорение +1' : ''}`;
  const enchantNote = `${signed(saves.enchant)} (народ +2${fused && levelProfile.devotion ? ', Верность +4' : ''})`;

  return {
    chipForm,
    chipHp,
    chipAc: String(ac.total),
    chipEffects: effectsLabel,
    heroEyebrow,
    heroTitle,
    heroText,
    heroAc: String(ac.total),
    heroAtk: signed(profile.highestAttack),
    heroDmg: profile.falchionDamageDisplay,
    hpTotal,
    ownHp: String(state.ownHp),
    ownHpMax: String(levelProfile.ownHpMax),
    tempHp: String(state.eidolonHp),
    tempHpMax: String(levelProfile.eidolonHpMax),
    tempHpNote,
    ac: String(ac.total),
    acBreak: formatACBreak(ac),
    init: signed(details.init),
    initSub: initNote,
    speed: `${details.speed} фт.`,
    speedSub: speedNote,
    bab: signed(details.bab),
    babSub: state.fused ? 'от эйдолона в слиянии' : `свой, призыватель ${levelProfile.level} уровня`,
    fort: signed(saves.fort),
    fortSub,
    ref: signed(saves.ref),
    refSub,
    will: signed(saves.will),
    willSub,
    willEnchant: enchantNote,
    str: String(phys.str),
    strMod: signed(mod(phys.str)),
    strSub: state.fused ? `эйдолон · ваша ${own.str}` : `своя · в слиянии ${levelProfile.eidolonAbilities.str}`,
    dex: String(phys.dex),
    dexMod: signed(mod(phys.dex)),
    dexSub: state.fused ? `эйдолон · ваша ${own.dex}` : `своя · в слиянии ${levelProfile.eidolonAbilities.dex}`,
    con: String(phys.con),
    conMod: signed(mod(phys.con)),
    conSub: state.fused ? `эйдолон · ваше ${own.con}` : `своё · в слиянии ${levelProfile.eidolonAbilities.con}`,
    int: String(own.int),
    intMod: signed(mod(own.int)),
    intSub: 'своя',
    wis: String(own.wis),
    wisMod: signed(mod(own.wis)),
    wisSub: 'своя',
    cha: String(own.cha),
    chaMod: signed(mod(own.cha)),
    chaSub: 'своя',
    touch: String(details.touch),
    flat: String(details.flat),
    cmb: signed(details.cmb),
    cmd: String(details.cmd),
    senses: state.fused ? 'Сумеречное зрение, ночное зрение 60 фт.' : 'Сумеречное зрение.',
    dr: state.buffs.stoneskin ? '10/адамантин' : '—',
    buffHint: activeCount === 0 ? 'Эффекты не выбраны' : `Активно: ${activeCount}`,
    surgeCount: String(state.surgeArms),
    attackTitle: profile.attackTitle,
    attackSummary: profile.summary,
    attackAverage: formatDecimal(profile.average),
    jumpRemaining: `Осталось: ${levelProfile.jumpMax - state.makerJumpUsed} из ${levelProfile.jumpMax}`,
    summonRemaining: `Осталось: ${levelProfile.summonMax - state.summonUsed} из ${levelProfile.summonMax}`
  };
}

export function buildControls(state: CharacterState, activeEffects: string[]): SheetControls {
  const profile = getLevelProfile(state.level);
  const activeCount = activeEffects.length;
  const unconscious = state.ownHp <= 0;
  const isDead = state.eidolonDead;

  let blockedReason = '';
  if (unconscious) blockedReason = 'Вы без сознания';
  else if (isDead) blockedReason = 'Эйдолон погиб';
  else if (state.eidolonHp <= 0) blockedReason = 'У эйдолона 0 ПЗ';

  const buffs = {} as Record<BuffKey, BuffControl>;
  for (const key of BUFF_KEYS) {
    const active = Boolean(state.buffs[key]);
    const available = profile.availableBuffs.includes(key);
    const isFusionOnly = key === 'powerAttack' && !state.fused;
    buffs[key] = {
      disabled: !available || isFusionOnly,
      pressed: active,
      mark: !available ? 'недоступно' : isFusionOnly ? 'только в слиянии' : active ? 'включено' : 'выкл'
    };
  }

  const cast = {} as Record<SlotLevel, LevelControl>;
  for (const level of [1, 2, 3] as SlotLevel[]) {
    const max = profile.slotMax[level];
    const exhausted = max <= 0 || state.slots[level] >= max;
    cast[level] = {
      disabled: exhausted,
      title: max <= 0
        ? `На ${profile.level} уровне заклинания ${level}-го круга ещё недоступны.`
        : exhausted
          ? `Ячейки ${level}-го круга закончились.`
          : 'Потратить одну ячейку этого круга.'
    };
  }

  return {
    modeFusedDisabled: Boolean(blockedReason),
    modeFusedTitle: blockedReason
      ? `Слияние недоступно: ${blockedReason.toLowerCase()}.`
      : state.fused
        ? 'Слияние активно.'
        : 'Призвать эйдолона и слиться (1 минута).',
    modeUnfusedTitle: state.fused
      ? 'Отпустить эйдолона (стандартное действие).'
      : 'Обычная форма уже активна.',
    chipAlert: isDead || unconscious,
    chipEffectsTitle: activeCount
      ? `Активные эффекты: ${activeEffects.join(', ')}.`
      : 'Активных эффектов нет.',
    chipHpTitle: `Свои ПЗ: ${state.ownHp} из ${profile.ownHpMax}. Временные ПЗ эйдолона: ${state.eidolonHp} из ${profile.eidolonHpMax}.`,
    buffs,
    surgeMinusDisabled: !state.fused || state.surgeArms <= 0,
    surgePlusDisabled: !state.fused || profile.techMax <= 0 || state.surgeArms >= profile.techMax,
    autoLinkChecked: state.autoLink,
    healEidolonDisabled: state.eidolonDead,
    healEidolonTitle: state.eidolonDead
      ? 'Эйдолон погиб; обычное восстановление не поможет. Он вернётся на следующий день.'
      : 'Добавить указанное количество временных ПЗ эйдолона.',
    jumpUseDisabled: !state.fused || unconscious || state.makerJumpUsed >= profile.jumpMax,
    jumpUseTitle: profile.jumpMax <= 0
      ? '«Творец прыжков» появляется на 6 уровне.'
      : !state.fused
      ? 'Доступно только в слиянии.'
      : unconscious
        ? 'Вы без сознания.'
        : state.makerJumpUsed >= profile.jumpMax
          ? 'Сегодня способность уже использована.'
          : 'Применить «Дверь в пространстве» на себя и эйдолона.',
    jumpUndoDisabled: state.makerJumpUsed <= 0,
    summonUseDisabled: state.fused || unconscious || state.summonUsed >= profile.summonMax,
    summonUseTitle: state.fused
      ? 'Пока эйдолон призван, «Призыв чудовища» недоступен.'
      : unconscious
        ? 'Вы без сознания.'
        : state.summonUsed >= profile.summonMax
          ? 'Все применения на сегодня израсходованы.'
          : `Применить «Призыв чудовища ${profile.summonTier === 1 ? 'I' : profile.summonTier === 2 ? 'II' : profile.summonTier === 3 ? 'III' : 'IV'}».`,
    summonUndoDisabled: state.summonUsed <= 0,
    cast
  };
}

export function buildHpView(state: CharacterState): HpView {
  const profile = getLevelProfile(state.level);
  const ownPercent = Math.max(0, Math.min(100, (state.ownHp / profile.ownHpMax) * 100));
  const tempPercent = Math.max(0, Math.min(100, (state.eidolonHp / profile.eidolonHpMax) * 100));
  const messages: string[] = [];
  if (state.ownHp <= 0) {
    messages.push('Вы на 0 ПЗ — при смерти. Пока вы без сознания, эйдолон не может быть призван.');
  }
  if (state.eidolonDead) {
    messages.push(
      `Эйдолон погиб. На следующий день он вернётся с ${profile.eidolonReturnHp} ПЗ; до этого слияние недоступно.`
    );
  }
  return {
    ownPercent,
    tempPercent,
    warning: messages.length ? messages.join(' ') : null
  };
}

export function buildSheetViewModel(state: CharacterState): SheetViewModel {
  const ac = calcAC(state);
  const saves = calcSaves(state);
  const details = calcDetails(state, ac);
  const profile = calcAttacks(state);
  const activeEffects = getActiveEffects(state);
  return {
    ac,
    saves,
    details,
    profile,
    vm: buildBindings(state, ac, saves, details, profile),
    controls: buildControls(state, activeEffects),
    hp: buildHpView(state),
    activeEffects
  };
}
