export const FAMILY_ORIGIN = 'https://pathfinder.family';

export const SPELL_PATHS: Record<string, string> = {
  'Обнаружение магии': '/spell/detectMagic',
  'Чтение магических текстов': '/spell/readMagic',
  'Свет': '/spell/light',
  'Магическая рука': '/spell/mageHand',
  'Божественное наставление': '/spell/guidance',
  'Сообщение': '/spell/message',
  'Магический доспех': '/spell/mageArmor',
  'Щит': '/spell/shield',
  'Принудить к враждебности': '/spell/compelHostility',
  'Омолодить эйдолон, низшее': '/spell/rejuvenateEidolonLesser',
  'Масло': '/spell/grease',
  'Дубовая кожа': '/spell/barkskin',
  'Ускорение': '/spell/haste',
  'Эволюционный всплеск, меньший': '/spell/evolutionSurgeLesser',
  'Восстановление эйдолона, низшее': '/spell/restoreEidolonLesser',
  'Эволюционный всплеск': '/spell/evolutionSurge',
  'Каменная кожа': '/spell/stoneskin',
  'Марево': '/spell/displacement',
  'Призыв чудовища I': '/spell/summonMonsterI',
  'Призыв чудовища II': '/spell/summonMonsterII',
  'Призыв чудовища III': '/spell/summonMonsterIII',
  'Призыв чудовища IV': '/spell/summonMonsterIV',
  'Дверь в пространстве': '/spell/dimensionDoor'
};

export const FEAT_PATHS: Record<string, string> = {
  'Эксперт: Внимание': '/feat/skillFocus',
  'Обращение с особым оружием: фальшион': '/feat/martialWeaponProficiency',
  'Многорукий боец': '/feat/multiweaponFighting',
  'Сокрушительный удар': '/feat/powerAttack',
  'Волшебный удар': '/feat/arcaneStrike'
};

export const SOURCE_PATHS = {
  synthesist: '/class/archetype/summoner/synthesist',
  summoner: '/class/summoner',
  eidolon: '/bestiary/eidolon',
  halfElf: '/race/halfElf',
  celestialTemplate: '/bestiary/appendix/simpleTemplates?menu=celestial',
  fiendishTemplate: '/bestiary/appendix/simpleTemplates?menu=fiendish'
} as const;

export function familyUrl(path: string): string {
  return `${FAMILY_ORIGIN}${path.startsWith('/') ? path : `/${path}`}`;
}
