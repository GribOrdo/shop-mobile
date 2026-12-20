// src/utils/catalog.js
export function getCategories(products) {
  const names = new Set(products.map((product) => product.category))
  return [...names].sort((a, b) => a.localeCompare(b, 'ru'))
}

export function filterProducts(products, { query, category, sort = 'default', inStock = false }) {
  const text = query.trim().toLowerCase()
  const filtered = products.filter(
    (product) =>
      (!inStock || product.stock > 0) &&
      (category === '' || product.category === category) &&
      (text === '' || product.title.toLowerCase().includes(text)),
  )
  if (sort === 'price-asc') filtered.sort((a, b) => Number(a.price) - Number(b.price))
  if (sort === 'price-desc') filtered.sort((a, b) => Number(b.price) - Number(a.price))
  if (sort === 'title') filtered.sort((a, b) => a.title.localeCompare(b.title, 'ru'))
  return filtered
}
