export function mod(score: number): number {
  return Math.floor((score - 10) / 2);
}

export function signed(value: number): string {
  if (value >= 0) return `+${value}`;
  return `−${Math.abs(value)}`;
}

export function plural(value: number, one: string, few: string, many: string): string {
  const absolute = Math.abs(value);
  const lastTwo = absolute % 100;
  const last = absolute % 10;
  if (lastTwo >= 11 && lastTwo <= 14) return many;
  if (last === 1) return one;
  if (last >= 2 && last <= 4) return few;
  return many;
}

export function formatDecimal(value: number): string {
  return Number(value).toLocaleString('ru-RU', { maximumFractionDigits: 1 });
}

export function buildExpr(dice: string, bonus: number): string {
  if (bonus > 0) return `${dice}+${bonus}`;
  if (bonus < 0) return `${dice}${bonus}`;
  return dice;
}

export function prettyExpr(expr: string): string {
  return expr.replace(/d/g, 'д').replace(/-/g, '−');
}

export interface ParsedDice {
  count: number;
  sides: number;
  modifier: number;
}

export function parseDice(expr: string): ParsedDice | null {
  const text = String(expr).trim().toLowerCase().replace(/к/g, 'd');
  const match = text.match(/^(\d+)d(\d+)([+-]\d+)?$/);
  if (!match) return null;
  return {
    count: Number(match[1]),
    sides: Number(match[2]),
    modifier: match[3] ? Number(match[3]) : 0
  };
}

export function diceAverage(expr: string): number {
  const parsed = parseDice(expr);
  if (!parsed) return 0;
  return (parsed.count * (parsed.sides + 1)) / 2 + parsed.modifier;
}

export function rollDie(sides: number): number {
  const cryptoApi = globalThis.crypto;
  if (cryptoApi && typeof cryptoApi.getRandomValues === 'function') {
    const buffer = new Uint32Array(1);
    cryptoApi.getRandomValues(buffer);
    return (buffer[0] % sides) + 1;
  }
  return Math.floor(Math.random() * sides) + 1;
}
