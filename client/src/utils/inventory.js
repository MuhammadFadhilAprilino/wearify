export function getVariantKey(color, size) {
  return `${color}::${size}`;
}

export function buildVariantStocks(colors = [], sizes = [], existing = {}, totalStock = 0) {
  const combinations = colors.flatMap((color) => sizes.map((size) => ({ color, size })));
  const fallback = combinations.length ? Math.floor(Number(totalStock || 0) / combinations.length) : 0;
  const remainder = combinations.length ? Number(totalStock || 0) % combinations.length : 0;

  return combinations.reduce((result, variant, index) => {
    const key = getVariantKey(variant.color, variant.size);
    result[key] = Number(existing[key] ?? fallback + (index < remainder ? 1 : 0));
    return result;
  }, {});
}

export function getVariantStock(product, color, size) {
  return Number(product.variantStocks?.[getVariantKey(color, size)] || 0);
}

export function getTotalStock(product) {
  if (product.variantStocks) {
    return Object.values(product.variantStocks).reduce((sum, stock) => sum + Number(stock || 0), 0);
  }
  return Number(product.stock || 0);
}

export function normalizeProductStock(product) {
  const variantStocks = buildVariantStocks(
    product.colors,
    product.sizes,
    product.variantStocks,
    product.stock,
  );
  return { ...product, variantStocks, stock: Object.values(variantStocks).reduce((sum, stock) => sum + stock, 0) };
}

export function getProductVariants(product) {
  return (product.colors || []).flatMap((color) => (product.sizes || []).map((size) => ({
    id: `${product.id}-${getVariantKey(color, size)}`,
    productId: product.id,
    name: product.name,
    sku: product.sku,
    category: product.category,
    color,
    size,
    stock: getVariantStock(product, color, size),
    minStock: Number(product.minStock || 0),
  })));
}

export function updateVariantStock(product, color, size, nextStock) {
  const variantStocks = {
    ...product.variantStocks,
    [getVariantKey(color, size)]: Math.max(0, Number(nextStock || 0)),
  };
  return {
    ...product,
    variantStocks,
    stock: Object.values(variantStocks).reduce((sum, stock) => sum + Number(stock || 0), 0),
  };
}
