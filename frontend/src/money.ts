const rand = new Intl.NumberFormat('en-ZA', {
  style: 'currency',
  currency: 'ZAR',
});

export function formatRand(cents: number): string {
    return rand.format(cents / 100);
}