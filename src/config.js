export const products = Array.from({ length: 12 }, (_, i) => ({
  id: i + 1,
  type: "clothing",
  name: "Women Printed Straight Kurti",
  image: `/products/P${i + 1}.png`,
  pricing: {
    mrp: 999,
    discountPercent: 63,
  },
  rating: {
    value: 4.1,
    count: 4073,
  },
  description:
    "Premium cotton blend kurti with elegant print and comfortable fit.",
}));

export const handicrafts = Array.from({ length: 5 }, (_, i) => ({
  id: i + 101,
  type: "handicraft",
  name: "Handcrafted Ethnic Decor Item",
  image: `/handicraft/H${i + 1}.png`,
  pricing: {
    mrp: 1499,
    discountPercent: 40,
  },
  rating: {
    value: 4.3,
    count: 892,
  },
  description:
    "Authentic handmade product crafted by skilled artisans using traditional techniques.",
}));
