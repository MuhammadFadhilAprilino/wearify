function ok(data) {
  return { success: true, data };
}

function fail(fieldErrors) {
  return {
    success: false,
    error: {
      flatten: () => ({ fieldErrors }),
    },
  };
}

function nonEmpty(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function validId(value) {
  return Number.isInteger(Number(value)) && Number(value) > 0;
}

function validNumber(value, min = 0) {
  return Number.isFinite(Number(value)) && Number(value) >= min;
}

function requireFields(data, rules) {
  const errors = {};
  for (const [field, rule] of Object.entries(rules)) {
    if (!rule(data[field], data)) errors[field] = [`${field} tidak valid.`];
  }
  return Object.keys(errors).length ? errors : null;
}

function schema(rules, normalize = (data) => data) {
  return {
    safeParse(data) {
      const errors = requireFields(data || {}, rules);
      return errors ? fail(errors) : ok(normalize(data));
    },
  };
}

export const adminLoginSchema = schema({
  email: nonEmpty,
  password: nonEmpty,
});

export const cashierLoginSchema = schema({
  cashierId: validId,
  pin: (value) => /^\d{4}$/.test(String(value || '')),
});

export const productSchema = schema({
  sku: nonEmpty,
  name: nonEmpty,
  category: nonEmpty,
  gender: nonEmpty,
  price: (value) => validNumber(value),
  minStock: (value) => validNumber(value),
  active: (value) => typeof value === 'boolean',
  variantStocks: (value) => value && typeof value === 'object',
});

export const categorySchema = schema({
  name: nonEmpty,
  gender: nonEmpty,
  active: (value) => value === undefined || typeof value === 'boolean',
});

export const stockInSchema = schema({
  productId: validId,
  productName: nonEmpty,
  color: nonEmpty,
  size: nonEmpty,
  qty: (value) => validNumber(value, 1),
  admin: nonEmpty,
});

export const opnameSchema = schema({
  admin: nonEmpty,
  rows: (value) => Array.isArray(value) && value.length > 0,
});

export const transactionSchema = schema({
  cashier: nonEmpty,
  paymentMethod: nonEmpty,
  cart: (value) => Array.isArray(value) && value.length > 0,
});

export const returnSchema = schema({
  invoice: nonEmpty,
  cashier: nonEmpty,
  total: (value) => validNumber(value),
  reason: nonEmpty,
});

export const voidTransactionSchema = schema({
  reason: nonEmpty,
  actor: nonEmpty,
});

export const settingsSchema = schema({
  name: nonEmpty,
  ownerName: nonEmpty,
  ownerEmail: nonEmpty,
  ownerPassword: (value) => value === undefined || value === '' || nonEmpty(value),
  returnLimitDays: (value) => validNumber(value, 1),
  bestSellerThreshold: (value) => validNumber(value, 1),
});

export const cashierSchema = schema({
  name: nonEmpty,
  pin: (value, data) => (data.id ? value === '' || /^\d{4}$/.test(String(value || '')) : /^\d{4}$/.test(String(value || ''))),
  active: (value) => typeof value === 'boolean',
});
