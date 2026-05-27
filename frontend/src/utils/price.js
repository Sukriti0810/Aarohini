export const calculatePrice = (mrp, discount) =>
  Math.round(mrp - (mrp * discount) / 100);
