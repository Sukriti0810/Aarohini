const KEY = "aarohini_recent";

export function addRecentlyViewed(product) {
  let items = JSON.parse(localStorage.getItem(KEY)) || [];

  items = items.filter((p) => p.id !== product.id);
  items.unshift(product);

  if (items.length > 6) items.pop();

  localStorage.setItem(KEY, JSON.stringify(items));
}

export function getRecentlyViewed(currentId) {
  const items = JSON.parse(localStorage.getItem(KEY)) || [];
  return items.filter((p) => p.id !== currentId);
}
