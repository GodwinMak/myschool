export const tsh = (n: any) => `TSh ${Math.round(Number(n) || 0).toLocaleString('en-US')}`;

/** Compact currency: TSh 1.2M / TSh 45K / TSh 900 */
export const tshShort = (n: any) => {
  const v = Math.round(Number(n) || 0);
  if (v >= 1_000_000) return `TSh ${(v / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
  if (v >= 10_000) return `TSh ${Math.round(v / 1000)}K`;
  return `TSh ${v.toLocaleString('en-US')}`;
};

export const initials = (name?: string) =>
  (name || '').split(' ').filter(Boolean).slice(0, 2).map((p) => p[0]).join('').toUpperCase();
