import { projectTypes, features, timelines, formatTenge, calcEstimate } from './data.js'

const STEPS = ['type', 'features', 'timeline', 'result']

export function createEstimator(root) {
  const state = {
    step: 0,
    type: null,
    features: [],
    timeline: 'normal',
  }

  const render = () => {
    const stepId = STEPS[state.step]
    root.innerHTML = ''
    root.append(buildShell(stepId))
  }

  const buildShell = (stepId) => {
    const shell = el('div', 'card')
    shell.append(buildProgress())

    if (stepId === 'type') shell.append(buildTypeStep())
    if (stepId === 'features') shell.append(buildFeaturesStep())
    if (stepId === 'timeline') shell.append(buildTimelineStep())
    if (stepId === 'result') shell.append(buildResultStep())

    return shell
  }

  const buildProgress = () => {
    const wrap = el('div', 'progress')
    const labels = ['Тип', 'Функции', 'Сроки', 'Оценка']

    labels.forEach((label, index) => {
      const item = el('div', 'progress-item')
      if (index < state.step) item.classList.add('is-done')
      if (index === state.step) item.classList.add('is-current')
      item.innerHTML = `<span>${index + 1}</span><em>${label}</em>`
      wrap.append(item)
    })

    return wrap
  }

  const buildTypeStep = () => {
    const block = el('div', 'step')
    block.append(heading('Какой проект нужен?', 'Выберите ближайший формат — дальше уточним детали.'))

    const grid = el('div', 'option-grid')
    projectTypes.forEach((item) => {
      const btn = el('button', 'option')
      btn.type = 'button'
      if (state.type === item.id) btn.classList.add('is-active')
      btn.innerHTML = `<strong>${item.title}</strong><span>${item.hint}</span>`
      btn.addEventListener('click', () => {
        state.type = item.id
        render()
      })
      grid.append(btn)
    })
    block.append(grid)
    block.append(nav(null, () => state.type && go(1), !state.type))
    return block
  }

  const buildFeaturesStep = () => {
    const block = el('div', 'step')
    block.append(
      heading(
        'Что должно быть на сайте?',
        'Отметьте только то, без чего проект не взлетит. Остальное можно добавить позже.'
      )
    )

    const list = el('div', 'check-list')
    features.forEach((item) => {
      const label = el('label', 'check')
      const input = document.createElement('input')
      input.type = 'checkbox'
      input.checked = state.features.includes(item.id)
      input.addEventListener('change', () => {
        if (input.checked) {
          state.features = [...state.features, item.id]
        } else {
          state.features = state.features.filter((id) => id !== item.id)
        }
        render()
      })
      label.append(input)
      label.append(document.createTextNode(item.label))
      list.append(label)
    })

    block.append(list)
    block.append(nav(() => go(0), () => go(2)))
    return block
  }

  const buildTimelineStep = () => {
    const block = el('div', 'step')
    block.append(heading('Какой темп комфортен?', 'Срочность влияет на вилку бюджета.'))

    const grid = el('div', 'option-grid option-grid--cols')
    timelines.forEach((item) => {
      const btn = el('button', 'option')
      btn.type = 'button'
      if (state.timeline === item.id) btn.classList.add('is-active')
      btn.innerHTML = `<strong>${item.label}</strong>`
      btn.addEventListener('click', () => {
        state.timeline = item.id
        render()
      })
      grid.append(btn)
    })

    block.append(grid)
    block.append(nav(() => go(1), () => go(3)))
    return block
  }

  const buildResultStep = () => {
    const estimate = calcEstimate(state)
    const block = el('div', 'step')
    block.append(heading('Ориентировочная оценка', 'Цифры стартовые — точный бюджет собираем после короткого созвона.'))

    if (!estimate) {
      block.append(el('p', 'muted', 'Сначала выберите тип проекта.'))
      block.append(nav(() => go(0)))
      return block
    }

    const result = el('div', 'result')
    result.innerHTML = `
      <div class="result-range">
        <p>Вилка бюджета</p>
        <strong>${formatTenge(estimate.low)} — ${formatTenge(estimate.high)}</strong>
      </div>
      <ul class="result-meta">
        <li><span>Формат</span><b>${estimate.type.title}</b></li>
        <li><span>Срок</span><b>от ${estimate.days} рабочих дней</b></li>
        <li><span>Опции</span><b>${estimate.selected.length ? estimate.selected.map((f) => f.label).join(', ') : 'базовый состав'}</b></li>
        <li><span>Темп</span><b>${estimate.timeline.label}</b></li>
      </ul>
    `

    const actions = el('div', 'result-actions')
    const again = el('button', 'btn btn-ghost')
    again.type = 'button'
    again.textContent = 'Пересчитать'
    again.addEventListener('click', () => {
      state.step = 0
      state.type = null
      state.features = []
      state.timeline = 'normal'
      render()
    })

    const cta = el('a', 'btn btn-primary')
    cta.href = buildContactLink(estimate)
    cta.target = '_blank'
    cta.rel = 'noopener'
    cta.textContent = 'Обсудить проект'
    actions.append(again, cta)

    block.append(result, actions)
    block.append(nav(() => go(2)))
    return block
  }

  const buildContactLink = (estimate) => {
    const text = [
      `Тип: ${estimate.type.title}`,
      `Опции: ${estimate.selected.map((f) => f.label).join(', ') || 'базовый состав'}`,
      `Темп: ${estimate.timeline.label}`,
      `Ориентир: ${formatTenge(estimate.low)} — ${formatTenge(estimate.high)}`,
      `Срок: от ${estimate.days} раб. дней`,
    ].join('\n')

    return `https://aiges.kz/contact-us/?estimate=${encodeURIComponent(text.slice(0, 400))}`
  }

  const heading = (title, text) => {
    const wrap = el('div', 'step-head')
    wrap.innerHTML = `<h2>${title}</h2><p>${text}</p>`
    return wrap
  }

  const nav = (back, next, nextDisabled = false) => {
    const row = el('div', 'nav-row')

    if (back) {
      const b = el('button', 'btn btn-ghost')
      b.type = 'button'
      b.textContent = 'Назад'
      b.addEventListener('click', back)
      row.append(b)
    } else {
      row.append(el('span'))
    }

    if (next) {
      const n = el('button', 'btn btn-primary')
      n.type = 'button'
      n.textContent = state.step === 2 ? 'Показать оценку' : 'Далее'
      n.disabled = nextDisabled
      n.addEventListener('click', next)
      row.append(n)
    }

    return row
  }

  const go = (index) => {
    state.step = index
    render()
    root.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  render()
}

function el(tag, className, text) {
  const node = document.createElement(tag)
  if (className) node.className = className
  if (text) node.textContent = text
  return node
}
