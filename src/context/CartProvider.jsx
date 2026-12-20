// src/context/CartProvider.jsx
import { useEffect, useState } from 'react'
import { loadCart, saveCart } from '../storage/cart.js'
import { CartContext } from './CartContext.js'
import { useCatalog } from './CatalogContext.js'
import { getDiscount, normalizePromo } from '../utils/promo.js'

function CartProvider({ children }) {
  const { products } = useCatalog()
  const [cartItems, setCartItems] = useState([])
  const [promo, setPromo] = useState('')
  // AsyncStorage асинхронный: пока корзина не прочитана, сохранять нельзя,
  // иначе пустой начальный массив затрёт сохранённую корзину.
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    loadCart().then(({ items, promo: savedPromo }) => {
      setCartItems(items)
      setPromo(normalizePromo(savedPromo))
      setLoaded(true)
    })
  }, [])

  useEffect(() => {
    if (loaded) {
      saveCart(cartItems, promo).catch(() => {})
    }
  }, [cartItems, promo, loaded])

  const lines = cartItems
    .map((item) => ({
      ...item,
      product: products.find((product) => product.id === item.productId),
    }))
    .filter((line) => line.product !== undefined)
  const count = cartItems.reduce((sum, line) => sum + line.quantity, 0)
  const subtotal = lines.reduce((sum, line) => sum + Number(line.product.price) * line.quantity, 0)
  const discount = getDiscount(subtotal, promo)
  const total = subtotal - discount
  const issues = cartItems.filter(item => {
    const product = products.find(p => p.id === item.productId)
    return !product || item.quantity > product.stock
  })

  function getQuantity(productId) {
    const item = cartItems.find((item) => item.productId === productId)
    return item ? item.quantity : 0
  }

  function addToCart(productId) {
    if (!loaded) return
    const product = products.find(p => p.id === productId)
    if (!product || product.stock < 1) return
    setCartItems((prev) => {
      const existing = prev.find((item) => item.productId === productId)
      if (existing) {
        if (existing.quantity >= product.stock || existing.quantity >= 99) return prev
        return prev.map((item) =>
          item.productId === productId ? { ...item, quantity: item.quantity + 1 } : item,
        )
      }
      return [...prev, { productId, quantity: 1 }]
    })
  }

  function changeQuantity(productId, delta) {
    const stock = products.find(p => p.id === productId)?.stock ?? 0
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.productId === productId ? { ...item, quantity: delta > 0 ? Math.max(item.quantity, Math.min(item.quantity + delta, stock, 99)) : item.quantity + delta } : item,
        )
        .filter((item) => item.quantity > 0),
    )
  }

  function removeFromCart(productId) {
    setCartItems((prev) => prev.filter((item) => item.productId !== productId))
  }

  function clearCart() {
    setCartItems([])
    setPromo('')
  }

  const value = {
    lines,
    count,
    total, subtotal, discount, promo, setPromo, loaded, issues,
    getQuantity,
    addToCart,
    changeQuantity,
    removeFromCart,
    clearCart,
  }

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export default CartProvider
