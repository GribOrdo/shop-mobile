// src/app/checkout.jsx
import { useRouter } from 'expo-router'
import { useState } from 'react'
import { StyleSheet, Switch, Text, View } from 'react-native'
import * as api from '../api.js'
import Button from '../components/Button.jsx'
import Field from '../components/Field.jsx'
import FormScreen from '../components/FormScreen.jsx'
import ScreenMessage from '../components/ScreenMessage.jsx'
import { useAuth } from '../context/AuthContext.js'
import { useCatalog } from '../context/CatalogContext.js'
import { useCart } from '../context/CartContext.js'
import { colors } from '../theme.js'
import { formatPrice } from '../utils/format.js'

function validate(form) {
  const errors = {}
  if (form.full_name.trim().length < 2) {
    errors.full_name = 'Укажите имя получателя'
  }
  if (form.phone.replace(/\D/g, '').length !== 11) {
    errors.phone = 'Номер телефона должен содержать 11 цифр'
  }
  if (form.address.trim() === '') {
    errors.address = 'Укажите адрес доставки'
  }
  if (!form.agree) {
    errors.agree = 'Нужно согласие на обработку персональных данных'
  }
  return errors
}

export default function CheckoutScreen() {
  const router = useRouter()
  const { user } = useAuth()
  const { lines, total, discount, promo, issues, clearCart, loaded } = useCart()
  const { status, error, retry, refresh } = useCatalog()
  const [form, setForm] = useState({
    full_name: [user.first_name, user.last_name].filter(Boolean).join(' '),
    phone: '',
    address: '',
    comment: '',
    agree: false,
  })
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState(null)
  const [serverErrors, setServerErrors] = useState({})

  if (!loaded || status === 'loading') return <ScreenMessage loading text="Загружаем корзину…" />
  if (status === 'error') return <ScreenMessage text={error} actionTitle="Повторить" onAction={retry} />
  if (lines.length === 0 && !submitting) {
    return <ScreenMessage text="Корзина пуста" />
  }

  const errors = validate(form)
  const shown = submitted ? { ...errors, ...serverErrors } : serverErrors

  function change(field) {
    return (value) => {
      setForm((prev) => ({ ...prev, [field]: value }))
      setServerErrors(prev => { const next = {...prev}; delete next[field]; return next })
    }
  }

  async function submit() {
    if (submitting) return
    setServerErrors({})
    if (issues.length) { setSubmitError('Проверьте наличие товаров в корзине.'); return }
    setSubmitted(true)
    if (Object.keys(errors).length > 0) {
      return
    }
    setSubmitting(true)
    setSubmitError(null)
    try {
      // Отправляем только выбор пользователя: цены и сумму считает сервер
      const order = await api.createOrder({
        full_name: form.full_name.trim(),
        phone: form.phone.trim(),
        address: form.address.trim(),
        comment: form.comment.trim(),
        promo_code: promo,
        items: lines.map((line) => ({ product_id: line.productId, quantity: line.quantity })),
      })
      router.replace({ pathname: '/orders/[id]', params: { id: order.id, placed: '1' } })
      clearCart()
      refresh()
    } catch (err) {
      setSubmitError(err.message)
      setServerErrors(Object.fromEntries(Object.entries(err.data ?? {}).map(([key, value]) => [key, Array.isArray(value) ? value.join(' ') : String(value)])))
      setSubmitting(false)
    }
  }

  return (
    <FormScreen>
      <View style={styles.summary}>
        <Text style={styles.summaryText}>Товаров: {lines.reduce((s, l) => s + l.quantity, 0)}</Text>
        <Text style={styles.summaryTotal}>{formatPrice(total)}</Text>
      </View>
      <Text>Промокод: {promo || 'нет'} · Скидка: {formatPrice(discount)}</Text>

      <Field label="Получатель *" value={form.full_name} onChangeText={change('full_name')}
        error={shown.full_name} autoComplete="name" textContentType="name" />
      <Field label="Телефон *" value={form.phone} onChangeText={change('phone')} testID="checkout-phone"
        error={shown.phone} placeholder="+7 900 123-45-67"
        keyboardType="phone-pad" autoComplete="tel" textContentType="telephoneNumber" />
      <Field label="Адрес доставки *" value={form.address} onChangeText={change('address')} testID="checkout-address"
        error={shown.address} autoComplete="street-address" textContentType="fullStreetAddress" />
      <Field label="Комментарий" value={form.comment} onChangeText={change('comment')} multiline />

      <View style={styles.agree}>
        <Switch testID="checkout-agree" value={form.agree} onValueChange={change('agree')} />
        <Text style={styles.agreeText}>Согласен на обработку персональных данных</Text>
      </View>
      {shown.agree && <Text style={styles.error}>{shown.agree}</Text>}

      {submitError && <Text style={styles.error}>{submitError}</Text>}
      <Button title="Подтвердить заказ" onPress={submit} loading={submitting} />
    </FormScreen>
  )
}

const styles = StyleSheet.create({
  summary: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 14,
    borderRadius: 12,
    backgroundColor: colors.card,
  },
  summaryText: { fontSize: 16, color: colors.muted },
  summaryTotal: { fontSize: 18, fontWeight: '700', color: colors.text },
  agree: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  agreeText: { flex: 1, fontSize: 15, color: colors.text },
  error: { color: colors.danger, fontSize: 15 },
})
