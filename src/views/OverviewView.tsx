import { useRef, useState } from 'react';
import { signed } from '../domain/dice';
import { getLevelProfile, skillsForLevel } from '../domain/levels';
import { experienceForLevel, experiencePercent } from '../domain/progression';
import { calcSkill } from '../domain/rules';
import { useCharacterStore } from '../state/characterStore';
import { notify } from '../state/notify';
import { useSheetViewModel } from '../state/useSheetViewModel';

export function OverviewView() {
  const { vm, hp, controls } = useSheetViewModel();
  const fused = useCharacterStore((store) => store.state.fused);
  const level = useCharacterStore((store) => store.state.level);
  const profile = getLevelProfile(level);
  const skills = skillsForLevel(level);
  const applyDamage = useCharacterStore((store) => store.applyDamage);
  const healOwn = useCharacterStore((store) => store.healOwn);
  const healEidolon = useCharacterStore((store) => store.healEidolon);
  const setAutoLink = useCharacterStore((store) => store.setAutoLink);
  const [amount, setAmount] = useState('10');
  const amountRef = useRef<HTMLInputElement>(null);
  const xp = experienceForLevel(level);
  const xpPercent = experiencePercent(xp.currentXp, xp.nextLevelXp);
  const xpRemaining = Math.max(0, xp.nextLevelXp - xp.currentXp);
  const skillTotal = (alias: string) => {
    const skill = skills.find((entry) => entry.alias === alias);
    return skill ? signed(calcSkill(useCharacterStore.getState().state, skill).total) : '—';
  };
  const skillRanks = (alias: string) => skills.find((entry) => entry.alias === alias)?.ranks ?? 0;

  const readAmount = (): number | null => {
    const parsed = Number(amount.trim());
    if (!Number.isFinite(parsed) || !Number.isInteger(parsed) || parsed <= 0) {
      notify({ message: 'Введите целое положительное число.', tone: 'danger' });
      amountRef.current?.focus();
      return null;
    }
    return parsed;
  };

  const handleDamage = () => {
    const value = readAmount();
    if (value === null) return;
    notify(applyDamage(value));
  };

  const handleHealOwn = () => {
    const value = readAmount();
    if (value === null) return;
    notify(healOwn(value));
  };

  const handleHealEidolon = () => {
    const value = readAmount();
    if (value === null) return;
    notify(healEidolon(value));
  };

  return (
    <>
        <section className="card hero-card" aria-label="Кратко о персонаже">
          <div className="hero-copy">
            <span className="eyebrow">{vm.heroEyebrow}</span>
            <h2 className="hero-title">{vm.heroTitle}</h2>
            <p className="hero-text">{vm.heroText}</p>
          </div>
          <div className="hero-metrics" aria-label="Ключевые числа">
            <div className="metric">
              <strong>{vm.heroAc}</strong>
              <small>КБ</small>
            </div>
            <div className="metric">
              <strong>{vm.heroAtk}</strong>
              <small>атака фальшионом</small>
            </div>
            <div className="metric">
              <strong>{vm.heroDmg}</strong>
              <small>урон фальшиона</small>
            </div>
          </div>
          <div className="hero-xp" aria-label="Опыт">
            <div className="hero-xp-head">
              <span className="hero-xp-label">Опыт</span>
              <strong className="hero-xp-value">
                {xp.currentXp.toLocaleString('ru-RU')} / {xp.nextLevelXp.toLocaleString('ru-RU')}
              </strong>
            </div>
            <div
              className="hero-xp-track"
              role="progressbar"
              aria-label="Опыт до следующего уровня"
              aria-valuemin={0}
              aria-valuemax={xp.nextLevelXp}
              aria-valuenow={xp.currentXp}
              aria-valuetext={`${xp.currentXp.toLocaleString('ru-RU')} из ${xp.nextLevelXp.toLocaleString('ru-RU')} опыта`}
            >
              <span className="hero-xp-fill" style={{ width: `${xpPercent}%` }} />
            </div>
            <div className="hero-xp-note">
              <span>
                До {xp.level + 1} уровня — {xpRemaining.toLocaleString('ru-RU')} опыта
              </span>
              <span>Пока показан старт {xp.level} уровня; данные мастера будут подтягиваться из Google Таблицы.</span>
            </div>
          </div>
        </section>
        <div className="grid">
          <section className="card hp-card span-2" aria-labelledby="hpTitle">
            <div className="card-head">
              <div>
                <span className="eyebrow">Здоровье</span>
                <h2 id="hpTitle">Запас прочности</h2>
              </div>
              <div className="hp-total">{vm.hpTotal}</div>
            </div>
            <div className="hp-grid">
              <div className="hp-pool">
                <div className="pool-head">
                  <span>ПЗ призывателя</span>
                  <strong><span>{vm.ownHp}</span><span className="max"> / <span>{vm.ownHpMax}</span></span></strong>
                </div>
                <div className="bar own" aria-hidden="true"><span id="ownHpBar" style={{ width: `${hp.ownPercent}%` }} /></div>
                <small>Свои ПЗ. При слиянии служат резервом для «Сплавленной связи»; излечиваются обычными способами.</small>
              </div>
              <div className={`hp-pool${fused ? '' : ' is-inactive'}`} id="tempPool">
                <div className="pool-head">
                  <span>ПЗ эйдолона <span className="tag">временные</span></span>
                  <strong><span>{vm.tempHp}</span><span className="max"> / <span>{vm.tempHpMax}</span></span></strong>
                </div>
                <div className="bar temp" aria-hidden="true"><span id="tempHpBar" style={{ width: `${hp.tempPercent}%` }} /></div>
                <small>{vm.tempHpNote}</small>
              </div>
            </div>
            {hp.warning ? <div className="hp-warning" id="hpWarning" role="status">{hp.warning}</div> : null}
            <div className="hp-actions">
              <label className="amount" htmlFor="hpAmount">
                <span>Количество</span>
              <input
                id="hpAmount"
                ref={amountRef}
                type="number"
                inputMode="numeric"
                min={1}
                max={999}
                step={1}
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') {
                    event.preventDefault();
                    handleDamage();
                  }
                }}
                enterKeyHint="done"
              />
              </label>
              <button type="button" className="btn primary" data-action="apply-damage" onClick={handleDamage}>Получить урон</button>
              <button type="button" className="btn ghost" data-action="heal-own" onClick={handleHealOwn}>Вылечить себя</button>
              <button
                type="button"
                className="btn ghost"
                id="healEidolonBtn"
                data-action="heal-eidolon"
                disabled={controls.healEidolonDisabled}
                title={controls.healEidolonTitle}
                onClick={handleHealEidolon}
              >
                Восстановить эйдолона
              </button>
            </div>
            <div className="hp-options">
              <label className="check" htmlFor="autoLink">
                <input
                  type="checkbox"
                  id="autoLink"
                  checked={controls.autoLinkChecked}
                  onChange={(event) => notify(setAutoLink(event.target.checked))}
                />
                <span>Автоматически применять «Сплавленную связь»</span>
              </label>
              <p className="note">Когда урон должен опустить временные ПЗ до нуля, лист списывает со своих ПЗ минимум, чтобы оставить эйдолону 1 ПЗ. Если своих ПЗ не хватает, эйдолон всё равно погибает. Расход своих ПЗ — свободное действие.</p>
            </div>
            <p className="note">ПЗ рассчитаны по средним значениям. Бонус предпочитаемого класса полуэльфа ушёл в пункты эволюции, а не в ПЗ.</p>
          </section>
          <section className="card stats-card" aria-labelledby="statsTitle">
            <div className="card-head">
              <div>
                <span className="eyebrow">Форма</span>
                <h2 id="statsTitle">Боевые показатели</h2>
              </div>
            </div>
            <div className="mini-grid">
              <div className="mini">
                <span className="mini-label">КБ</span>
                <strong>{vm.ac}</strong>
                <small>{vm.acBreak}</small>
              </div>
              <div className="mini">
                <span className="mini-label">Инициатива</span>
                <strong>{vm.init}</strong>
                <small>{vm.initSub}</small>
              </div>
              <div className="mini">
                <span className="mini-label">Скорость</span>
                <strong>{vm.speed}</strong>
                <small>{vm.speedSub}</small>
              </div>
              <div className="mini">
                <span className="mini-label">БМА</span>
                <strong>{vm.bab}</strong>
                <small>{vm.babSub}</small>
              </div>
            </div>
          </section>
          <section className="card saves-card" aria-labelledby="savesTitle">
            <div className="card-head">
              <div>
                <span className="eyebrow">Защита</span>
                <h2 id="savesTitle">Испытания</h2>
              </div>
              <small>«Защита слияния» даёт +2, пока активно слияние.</small>
            </div>
            <div className="save-row">
              <span className="save-name">Стойкость</span>
              <strong>{vm.fort}</strong>
              <small>{vm.fortSub}</small>
            </div>
            <div className="save-row">
              <span className="save-name">Реакция</span>
              <strong>{vm.ref}</strong>
              <small>{vm.refSub}</small>
            </div>
            <div className="save-row">
              <span className="save-name">Воля</span>
              <strong>{vm.will}</strong>
              <small>{vm.willSub}</small>
            </div>
            <p className="saves-note"><strong>Против очарования:</strong> <span>{vm.willEnchant}</span>. В слиянии также работает «Уклонение»: при успешном испытании Реакции против эффекта с половинным уроном урона нет.</p>
          </section>
          <section className="card ability-card span-2" aria-labelledby="abilitiesTitle">
            <div className="card-head">
              <div>
                <span className="eyebrow">Характеристики</span>
                <h2 id="abilitiesTitle">Сила, Ловкость и всё остальное</h2>
              </div>
              <small>Слияние заменяет только физические характеристики.</small>
            </div>
            <div className="ability-grid">
              <div className={`abil${fused ? ' is-eidolon' : ''}`} data-abil="str">
                <span className="abil-name">Сила</span>
                <div className="abil-main"><strong className="abil-value">{vm.str}</strong><span className="abil-mod">{vm.strMod}</span></div>
                <small className="abil-sub">{vm.strSub}</small>
              </div>
              <div className={`abil${fused ? ' is-eidolon' : ''}`} data-abil="dex">
                <span className="abil-name">Ловкость</span>
                <div className="abil-main"><strong className="abil-value">{vm.dex}</strong><span className="abil-mod">{vm.dexMod}</span></div>
                <small className="abil-sub">{vm.dexSub}</small>
              </div>
              <div className={`abil${fused ? ' is-eidolon' : ''}`} data-abil="con">
                <span className="abil-name">Выносливость</span>
                <div className="abil-main"><strong className="abil-value">{vm.con}</strong><span className="abil-mod">{vm.conMod}</span></div>
                <small className="abil-sub">{vm.conSub}</small>
              </div>
              <div className="abil" data-abil="int">
                <span className="abil-name">Интеллект</span>
                <div className="abil-main"><strong className="abil-value">{vm.int}</strong><span className="abil-mod">{vm.intMod}</span></div>
                <small className="abil-sub">{vm.intSub}</small>
              </div>
              <div className="abil" data-abil="wis">
                <span className="abil-name">Мудрость</span>
                <div className="abil-main"><strong className="abil-value">{vm.wis}</strong><span className="abil-mod">{vm.wisMod}</span></div>
                <small className="abil-sub">{vm.wisSub}</small>
              </div>
              <div className="abil" data-abil="cha">
                <span className="abil-name">Харизма</span>
                <div className="abil-main"><strong className="abil-value">{vm.cha}</strong><span className="abil-mod">{vm.chaMod}</span></div>
                <small className="abil-sub">{vm.chaSub}</small>
              </div>
            </div>
          </section>
          <section className="card details-card span-2" aria-labelledby="detailsTitle">
            <div className="card-head">
              <div>
                <span className="eyebrow">Дополнительно</span>
                <h2 id="detailsTitle">Манёвры, чувства и навыки</h2>
              </div>
            </div>
            <div className="detail-grid">
              <div className="detail-cell">
                <span>КБ касанием</span>
                <strong>{vm.touch}</strong>
              </div>
              <div className="detail-cell">
                <span>КБ врасплох</span>
                <strong>{vm.flat}</strong>
              </div>
              <div className="detail-cell">
                <span title="Модификатор боевого манёвра">МБМ</span>
                <strong>{vm.cmb}</strong>
              </div>
              <div className="detail-cell">
                <span title="Защита от боевого манёвра">ЗБМ</span>
                <strong>{vm.cmd}</strong>
              </div>
              <div className="detail-cell">
                <span>Концентрация</span>
                <strong>{signed(level + Math.floor((profile.ownAbilities.cha - 10) / 2))}</strong>
              </div>
              <div className="detail-cell">
                <span>Размер</span>
                <strong>{fused && profile.isLarge ? 'Большой' : 'Средний'}</strong>
              </div>
            </div>
            <div className="detail-lines">
              <p><span>Зрение</span><span>{vm.senses}</span></p>
              <p><span>Навыки</span><span><strong>Внимание {skillTotal('perception')}</strong> ({skillRanks('perception')} рангов, Мудрость +4, Эксперт +3, народ +2) · <strong>Использование магических устройств {skillTotal('useMagicDevice')}</strong> ({skillRanks('useMagicDevice')} рангов, Харизма {signed(Math.floor((profile.ownAbilities.cha - 10) / 2))}, класс +3) · <strong>Колдовство {skillTotal('spellcraft')}</strong> ({skillRanks('spellcraft')} рангов, Интеллект +0, класс +3) · <strong>Знание (планы) {skillTotal('knowledgePlanes')}</strong> ({skillRanks('knowledgePlanes')} рангов, Интеллект +0, класс +3)</span></p>
              <p><span>Языки</span><span>Общий, эльфийский</span></p>
              <p><span title="Сопротивление урону">СУ</span><span>{vm.dr}</span></p>
            </div>
          </section>
        </div>
      
    </>
  );
}
