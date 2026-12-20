// src/app/(tabs)/index.jsx
import { useRouter } from 'expo-router'
import { useState } from 'react'
import { FlatList, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native'
import ProductCard from '../../components/ProductCard.jsx'
import ScreenMessage from '../../components/ScreenMessage.jsx'
import { useCart } from '../../context/CartContext.js'
import { useCatalog } from '../../context/CatalogContext.js'
import { colors } from '../../theme.js'
import { filterProducts, getCategories } from '../../utils/catalog.js'

export default function CatalogScreen() {
  const router = useRouter()
  const { products, status, error, refreshing, retry, refresh } = useCatalog()
  const { getQuantity } = useCart()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('')
  const [sort, setSort] = useState('default')
  const [inStock, setInStock] = useState(false)

  if (status === 'loading') {
    return <ScreenMessage loading text="Загружаем каталог…" />
  }
  if (status === 'error') {
    return <ScreenMessage text={error} actionTitle="Повторить" onAction={retry} />
  }

  const categories = getCategories(products)
  const visible = filterProducts(products, { query, category, sort, inStock })

  const header = (
    <View style={styles.header}>
      <Text style={styles.stats}>ТехноМаркет · всего: {products.length} · в наличии: {products.filter(p => p.stock > 0).length}</Text>
      <TextInput
        style={styles.search}
        placeholder="Поиск по названию"
        placeholderTextColor={colors.muted}
        value={query}
        onChangeText={setQuery}
        clearButtonMode="while-editing"
        returnKeyType="search"
        autoCorrect={false}
      />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
        {['', ...categories].map((name) => (
          <Pressable
            key={name || 'all'}
            onPress={() => setCategory(name)}
            style={[styles.chip, category === name && styles.chipActive]}
          >
            <Text style={[styles.chipText, category === name && styles.chipTextActive]}>
              {name || 'Все'}
            </Text>
          </Pressable>
        ))}
      </ScrollView>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
        {[['default', 'По умолчанию'], ['price-asc', 'Цена ↑'], ['price-desc', 'Цена ↓'], ['title', 'Название']].map(([value, name]) => (
          <Pressable key={value} onPress={() => setSort(value)} style={[styles.chip, sort === value && styles.chipActive]}>
            <Text style={[styles.chipText, sort === value && styles.chipTextActive]}>{name}</Text>
          </Pressable>
        ))}
        <Pressable onPress={() => setInStock(v => !v)} style={[styles.chip, inStock && styles.chipActive]}>
          <Text style={[styles.chipText, inStock && styles.chipTextActive]}>В наличии</Text>
        </Pressable>
      </ScrollView>
      <Text style={styles.stats}>Найдено: {visible.length}</Text>
    </View>
  )

  return (
    <FlatList
      style={styles.list}
      data={visible}
      keyExtractor={(product) => String(product.id)}
      renderItem={({ item }) => (
        <ProductCard
          product={item}
          quantity={getQuantity(item.id)}
          onPress={() => router.push(`/product/${item.id}`)}
        />
      )}
      ListHeaderComponent={header}
      ListFooterComponent={<Text style={styles.stats}>ТехноМаркет · Белов Григорий · 241520</Text>}
      ListEmptyComponent={<Text style={styles.empty}>Ничего не найдено</Text>}
      refreshing={refreshing}
      onRefresh={refresh}
      keyboardDismissMode="on-drag"
      contentContainerStyle={styles.content}
    />
  )
}

const styles = StyleSheet.create({
  stats: { color: colors.muted, marginHorizontal: 16, marginVertical: 8 },
  list: { backgroundColor: colors.background },
  content: { paddingBottom: 16 },
  header: { paddingTop: 12, gap: 10 },
  search: {
    marginHorizontal: 16,
    minHeight: 44,
    paddingHorizontal: 12,
    borderRadius: 10,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    fontSize: 16,
    color: colors.text,
  },
  chips: { paddingHorizontal: 16, gap: 8, paddingBottom: 6 },
  chip: {
    paddingHorizontal: 14,
    minHeight: 48,
    justifyContent: 'center',
    borderRadius: 18,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { fontSize: 14, color: colors.text },
  chipTextActive: { color: '#fff' },
  empty: { textAlign: 'center', color: colors.muted, marginTop: 32, fontSize: 16 },
})
