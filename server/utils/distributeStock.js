export function distributeStock(colors, sizes, totalStock) {
  const combinations = colors.flatMap((color) => sizes.map((size) => ({ color, size })));
  const base = combinations.length ? Math.floor(Number(totalStock || 0) / combinations.length) : 0;
  const remainder = combinations.length ? Number(totalStock || 0) % combinations.length : 0;
  return combinations.map((item, index) => ({
    ...item,
    stock: base + (index < remainder ? 1 : 0),
  }));
}
