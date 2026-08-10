export const projectTypes = [
  {
    id: 'landing',
    title: 'Лендинг',
    hint: 'Одна страница под запуск или рекламу',
    base: 350000,
    days: 14,
  },
  {
    id: 'corporate',
    title: 'Корпоративный сайт',
    hint: 'Несколько разделов, услуги, о компании',
    base: 700000,
    days: 30,
  },
  {
    id: 'shop',
    title: 'Интернет-магазин',
    hint: 'Каталог, корзина, оплата и доставка',
    base: 1200000,
    days: 45,
  },
  {
    id: 'redesign',
    title: 'Редизайн',
    hint: 'Обновление текущего сайта без смены платформы',
    base: 450000,
    days: 21,
  },
  {
    id: 'brand',
    title: 'Упаковка бренда',
    hint: 'Айдентика + сайт или презентация',
    base: 550000,
    days: 25,
  },
]

export const features = [
  { id: 'cms', label: 'Удобное управление контентом', price: 120000, days: 5 },
  { id: 'multilang', label: 'Мультиязычность (RU / KZ / EN)', price: 180000, days: 7 },
  { id: 'crm', label: 'Интеграция с CRM / WhatsApp', price: 150000, days: 6 },
  { id: 'seo', label: 'SEO-базис и структура под рост', price: 90000, days: 4 },
  { id: 'motion', label: 'Анимации и интерактив', price: 110000, days: 5 },
  { id: 'analytics', label: 'Аналитика и цели конверсии', price: 70000, days: 3 },
]

export const timelines = [
  { id: 'flex', label: 'Без жёстких сроков', multiplier: 1, daysFactor: 1 },
  { id: 'normal', label: 'Стандартный темп', multiplier: 1.05, daysFactor: 0.95 },
  { id: 'rush', label: 'Нужно быстрее обычного', multiplier: 1.25, daysFactor: 0.7 },
]

export const formatTenge = (value) =>
  new Intl.NumberFormat('ru-KZ', {
    style: 'currency',
    currency: 'KZT',
    maximumFractionDigits: 0,
  }).format(value)

export function calcEstimate(state) {
  const type = projectTypes.find((item) => item.id === state.type)
  if (!type) {
    return null
  }

  const selected = features.filter((item) => state.features.includes(item.id))
  const extras = selected.reduce((sum, item) => sum + item.price, 0)
  const extraDays = selected.reduce((sum, item) => sum + item.days, 0)
  const timeline = timelines.find((item) => item.id === state.timeline) || timelines[1]

  const mid = Math.round((type.base + extras) * timeline.multiplier)
  const low = Math.round(mid * 0.85)
  const high = Math.round(mid * 1.2)
  const days = Math.max(10, Math.round((type.days + extraDays) * timeline.daysFactor))

  return {
    type,
    selected,
    timeline,
    low,
    mid,
    high,
    days,
  }
}
