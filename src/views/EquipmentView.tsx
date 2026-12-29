import {
  LOAD_LABELS,
  calculateEquipmentWeights,
  carryingCapacity,
  classifyLoad,
  equipmentByGroup,
  equipmentItemWeight
} from '../domain/equipment';
import type { CarryingCapacity, EquipmentItem, LoadLevel } from '../domain/equipment';
import { getLevelProfile } from '../domain/levels';
import { useCharacterStore } from '../state/characterStore';

const WEIGHTS = calculateEquipmentWeights();
const QUICK_ITEMS = equipmentByGroup('quick');
const BACKPACK_ITEMS = equipmentByGroup('backpack');
const WORN_ITEMS = equipmentByGroup('worn');

interface CapacityForm {
  id: 'fused' | 'own';
  label: string;
  strength: number;
  capacity: CarryingCapacity;
}

function ItemWeightTable({ items, caption }: { items: EquipmentItem[]; caption: string }) {
  return (
    <div className="table-wrap equipment-table-wrap">
      <table className="equipment-table equipment-table-items">
        <caption className="visually-hidden">{caption}</caption>
        <thead>
          <tr>
            <th scope="col">Предмет</th>
            <th scope="col">Кол-во</th>
            <th scope="col">Вес</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.id}>
              <td>
                <strong>{item.name}</strong>
                {item.note ? <small className="equipment-item-note">{item.note}</small> : null}
              </td>
              <td className="equipment-qty">{item.quantity}</td>
              <td className="equipment-weight-cell" title={`${item.quantity} × ${item.weightEach} фнт`}>
                {equipmentItemWeight(item)} фнт
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function WornTable({ items }: { items: EquipmentItem[] }) {
  return (
    <div className="table-wrap equipment-table-wrap">
      <table className="equipment-table equipment-table-worn">
        <caption className="visually-hidden">Надетые вещи</caption>
        <thead>
          <tr>
            <th scope="col">Слот</th>
            <th scope="col">Предмет</th>
            <th scope="col">Вес</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.id}>
              <td className="equipment-slot">{item.slot ?? '—'}</td>
              <td>
                <strong>{item.name}</strong>
                {item.note ? <small className="equipment-item-note">{item.note}</small> : null}
              </td>
              <td className="equipment-weight-cell" title={`${item.quantity} × ${item.weightEach} фнт`}>
                {equipmentItemWeight(item)} фнт
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function EquipmentView() {
  const fused = useCharacterStore((store) => store.state.fused);
  const level = useCharacterStore((store) => store.state.level);
  const profile = getLevelProfile(level);
  const capacityForms: CapacityForm[] = [
    {
      id: 'fused',
      label: 'В слиянии',
      strength: profile.eidolonAbilities.str,
      capacity: carryingCapacity(profile.eidolonAbilities.str)
    },
    {
      id: 'own',
      label: 'Обычная форма',
      strength: profile.ownAbilities.str,
      capacity: carryingCapacity(profile.ownAbilities.str)
    }
  ];
  const currentForm = fused ? capacityForms[0] : capacityForms[1];
  const currentLoad: LoadLevel = classifyLoad(WEIGHTS.total, currentForm.capacity);

  return (
    <>
      <div className="grid">
        <section className="card span-2 equipment-summary" aria-labelledby="equipmentTitle">
          <div className="card-head">
            <div>
              <span className="eyebrow">Инвентарь</span>
              <h2 id="equipmentTitle">Снаряжение</h2>
            </div>
            <small>Веса указаны в фунтах (фнт).</small>
          </div>
          <div className="magic-stats equipment-stats">
            <div className="magic-stat equipment-total">
              <span>Общий вес</span>
              <strong>{WEIGHTS.total} фнт</strong>
            </div>
            <div className="magic-stat">
              <span>Надето</span>
              <strong>{WEIGHTS.worn} фнт</strong>
            </div>
            <div className="magic-stat">
              <span>Быстрый доступ</span>
              <strong>{WEIGHTS.quick} фнт</strong>
            </div>
            <div className="magic-stat">
              <span>Рюкзак</span>
              <strong>{WEIGHTS.backpack} фнт</strong>
            </div>
          </div>
          <p className="equipment-load-now">
            Сейчас: <strong>{fused ? 'слияние' : 'обычная форма'}</strong>, Сила {currentForm.strength}.
            <span className={`load-badge is-${currentLoad}`}>{LOAD_LABELS[currentLoad]}</span>
          </p>
        </section>
      </div>

      <div className="grid" style={{ marginTop: 16 }}>
        <section className="card equipment-group-card" aria-labelledby="quickAccessTitle">
          <div className="card-head">
            <div>
              <span className="eyebrow">Под рукой</span>
              <h2 id="quickAccessTitle">Быстрый доступ</h2>
            </div>
            <small>{WEIGHTS.quick} фнт</small>
          </div>
          <ItemWeightTable items={QUICK_ITEMS} caption="Предметы быстрого доступа" />
        </section>

        <section className="card equipment-group-card" aria-labelledby="backpackTitle">
          <div className="card-head">
            <div>
              <span className="eyebrow">За спиной</span>
              <h2 id="backpackTitle">Рюкзак</h2>
            </div>
            <small>{WEIGHTS.backpack} фнт</small>
          </div>
          <ItemWeightTable items={BACKPACK_ITEMS} caption="Содержимое рюкзака" />
          <p className="note">Содержимое рюкзака будет пополняться из общей таблицы снаряжения.</p>
        </section>
      </div>

      <div className="grid" style={{ marginTop: 16 }}>
        <section className="card span-2 equipment-group-card" aria-labelledby="wornTitle">
          <div className="card-head">
            <div>
              <span className="eyebrow">Надето</span>
              <h2 id="wornTitle">Одежда и плащ</h2>
            </div>
            <small>{WEIGHTS.worn} фнт</small>
          </div>
          <WornTable items={WORN_ITEMS} />
          <p className="note">Вес надетых вещей входит в общий вес снаряжения.</p>
        </section>

        <section className="card span-2 equipment-capacity-card" aria-labelledby="capacityTitle">
          <div className="card-head">
            <div>
              <span className="eyebrow">Сила</span>
              <h2 id="capacityTitle">Грузоподъёмность</h2>
            </div>
            <small>Общий вес снаряжения: {WEIGHTS.total} фнт.</small>
          </div>
          <div className="capacity-grid">
            {capacityForms.map((form) => {
              const load = classifyLoad(WEIGHTS.total, form.capacity);
              const isCurrent = form.id === (fused ? 'fused' : 'own');
              return (
                <article className={`info-card capacity-card${isCurrent ? ' is-current' : ''}`} key={form.id}>
                  <div className="capacity-head">
                    <div>
                      <span className="mini-tag">
                        {form.label}
                        {isCurrent ? ' · сейчас' : ''}
                      </span>
                      <h3>Сила {form.strength}</h3>
                    </div>
                    <span className={`load-badge is-${load}`}>{LOAD_LABELS[load]}</span>
                  </div>
                  <dl className="capacity-weights">
                    <div>
                      <dt>Лёгкая</dt>
                      <dd>{form.capacity.light}</dd>
                    </div>
                    <div>
                      <dt>Средняя</dt>
                      <dd>{form.capacity.medium}</dd>
                    </div>
                    <div>
                      <dt>Тяжёлая</dt>
                      <dd>{form.capacity.heavy}</dd>
                    </div>
                  </dl>
                  <p className="capacity-extra">
                    Над головой <strong>{form.capacity.overhead}</strong> · приподнять{' '}
                    <strong>{form.capacity.liftOffGround}</strong> · толкать{' '}
                    <strong>{form.capacity.pushDrag}</strong> фнт
                  </p>
                </article>
              );
            })}
          </div>
          <p className="note">
            Нагрузка считается по общей массе всех вещей: надетого, быстрого доступа и рюкзака. В слиянии используется
            Сила эйдолона {profile.eidolonAbilities.str}, в обычной форме — своя Сила {profile.ownAbilities.str}. «Над головой» — максимальный подъём; «приподнять» — вдвое
            больше тяжёлой нагрузки; «толкать» — в пять раз больше.
          </p>
        </section>
      </div>
    </>
  );
}
