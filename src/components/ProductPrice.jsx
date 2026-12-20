import { View, Text, StyleSheet } from 'react-native'
import { colors } from '../theme.js'
import { formatPrice } from '../utils/format.js'

export default function ProductPrice({ product, large = false }) {
  const price = Number(product.price)
  const old = Number(product.oldPrice ?? product.old_price ?? 0)
  return <View style={styles.box}>
    {old > price && <View style={styles.row}>
      <Text style={styles.old}>{formatPrice(old)}</Text>
      <Text style={styles.discount}>−{Math.round(100 * (1 - price / old))}%</Text>
    </View>}
    <Text style={[styles.price, large && styles.large]}>{formatPrice(price)}</Text>
  </View>
}
const styles = StyleSheet.create({
  box: { gap: 3 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center' },
  old: { textDecorationLine: 'line-through', color: colors.muted },
  discount: { color: colors.success, fontWeight: '700' },
  price: { color: colors.text, fontSize: 16, fontWeight: '700' },
  large: { fontSize: 24 },
})
