export const formatPrice = (value?: number | string | null): string => {
  const numeric = Number(value ?? 0);
  if (!Number.isFinite(numeric)) return "$0";
  const rounded = Math.round(numeric);
  return `$${Math.abs(rounded) === 0 ? "0" : rounded.toLocaleString("zh-TW")}`;
};
