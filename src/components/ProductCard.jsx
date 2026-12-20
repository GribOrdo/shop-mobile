// src/components/ProductCard.jsx
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { colors } from '../theme.js'
import ProductPrice from './ProductPrice.jsx'
import ProductImage from './ProductImage.jsx'

function ProductCard({ product, quantity, onPress }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <ProductImage uri={product.image} size={80} />
      <View style={styles.info}>
        <Text style={styles.title} numberOfLines={2}>
          {product.title}
        </Text>
        <Text style={styles.category}>{product.category}</Text>
        <View style={styles.row}>
          <ProductPrice product={product} />
          {quantity > 0 && <Text style={styles.inCart}>В корзине: {quantity}</Text>}
          {product.stock === 0 && <Text style={styles.out}>Нет в наличии</Text>}
        </View>
      </View>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    gap: 12,
    padding: 12,
    marginHorizontal: 16,
    marginVertical: 6,
    backgroundColor: colors.card,
    borderRadius: 14,
  },
  pressed: { opacity: 0.7 },
  info: { flex: 1, gap: 4 },
  title: { fontSize: 16, fontWeight: '600', color: colors.text },
  category: { fontSize: 13, color: colors.muted },
  row: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginTop: 'auto' },
  inCart: { fontSize: 13, color: colors.success },
  out: { fontSize: 13, color: colors.danger },
})

export default ProductCard
