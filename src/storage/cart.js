import AsyncStorage from '@react-native-async-storage/async-storage'
const KEY = 'shop.cart'
export async function loadCart() {
  try {
    const data = JSON.parse(await AsyncStorage.getItem(KEY) ?? 'null')
    if (Array.isArray(data)) return { items: data, promo: '' }
    return { items: Array.isArray(data?.items) ? data.items : [], promo: typeof data?.promo === 'string' ? data.promo : '' }
  } catch { return { items: [], promo: '' } }
}
export async function saveCart(items, promo) {
  await AsyncStorage.setItem(KEY, JSON.stringify({ items, promo }))
}
