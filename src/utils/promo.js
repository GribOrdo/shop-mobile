// Условие учебного магазина 0.8: STUDENT10 даёт 10% без минимальной суммы.
// Сервер повторно проверяет код и вычисляет окончательную скидку.
export function normalizePromo(code) { return String(code ?? '').trim().toUpperCase() }
export function validPromo(code) { return ['', 'STUDENT10'].includes(normalizePromo(code)) }
export function getDiscount(total, code) {
  if (normalizePromo(code) !== 'STUDENT10') return 0
  // расчёт в копейках, чтобы не накапливать погрешность с плавающей точкой
  return Math.round(Math.round(Number(total) * 100) / 10) / 100
}
