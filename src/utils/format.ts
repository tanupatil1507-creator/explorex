export const formatCurrency = (value: number, currency = "USD") =>
  new Intl.NumberFormat("en-US", { style: "currency", currency, maximumFractionDigits: 0 }).format(value);

export const sleep = (ms = 550) => new Promise((resolve) => setTimeout(resolve, ms));
