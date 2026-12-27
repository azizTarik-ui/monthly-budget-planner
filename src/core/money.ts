export function money(amount: number): string {
  const [whole, cents] = Math.abs(amount).toFixed(2).split('.');
  const sign = amount < 0 && Math.abs(amount) >= 0.005 ? '-' : '';
  return `${sign}$${whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}.${cents}`;
}

/** Reads a typed amount. Accepts a comma as the decimal mark; anything else invalid is 0. */
export function parseAmount(text: string): number {
  const value = Number(text.trim().replace(',', '.'));
  return Number.isFinite(value) && value > 0 ? value : 0;
}
