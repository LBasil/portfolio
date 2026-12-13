<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import type { TimelineEntry, TimelineFilter } from '@/types'
import { timelineEntries } from '@/data/timeline'
import { useLocale } from '@/composables/useLocale'
import { drive, scrollToTarget, scrollToY } from '@/scroll/engine'
import { clamp, easeOutCubic, range } from '@/scroll/math'

const { t } = useI18n()
const { localize, formatMonth } = useLocale()

const TYPE_KEYS: Record<TimelineEntry['type'], string> = {
  maj: 'timeline.typeMaj',
  devblog: 'timeline.typeDevblog',
  live: 'timeline.typeLive'
}

// ---- Filtres (mêmes que l'ancienne section) ----
const activeFilter = ref<TimelineFilter>('all')
const filters = computed<{ label: string; value: TimelineFilter }[]>(() => [
  { label: t('experience.filterAll'), value: 'all' },
  { label: t('experience.filterMaj'), value: 'maj' },
  { label: t('experience.filterDevblog'), value: 'devblog' },
  { label: t('experience.filterLive'), value: 'live' }
])
const countOf = (f: TimelineFilter) => (f === 'all' ? timelineEntries.length : timelineEntries.filter((e) => e.type === f).length)

// Un nœud par contribution, dans l'ordre des données ; l'étiquette est le numéro de version, ou le type.
const entries = computed(() =>
  (activeFilter.value === 'all' ? timelineEntries : timelineEntries.filter((e) => e.type === activeFilter.value)).map((e) => ({
    ...e,
    label: e.type === 'maj' ? (e.title.match(/(\d+\.\d+)/)?.[1] ?? t(TYPE_KEYS[e.type])) : t(TYPE_KEYS[e.type])
  }))
)
const N = computed(() => entries.value.length)

const WINDOW: [number, number] = [0.05, 0.93]
const stageEl = ref<HTMLElement>()
const boxEl = ref<HTMLElement>()
// Téléphone : le bloc ne capte le doigt qu'après un appui dessus ; un appui ailleurs rend la main à la page.
const boxOn = ref(false)
const onTapBox = () => { if (mqPhone?.matches) boxOn.value = true }
const onTapAway = (e: Event) => { if (boxOn.value && boxEl.value && !boxEl.value.contains(e.target as Node)) boxOn.value = false }
const mqPhone = typeof matchMedia === 'function' ? matchMedia('(max-width: 767px)') : null
const step = ref(0)
const current = computed(() => entries.value[Math.min(step.value, N.value - 1)])

// ---- Géométrie : horizontale sur grand écran, verticale sur tablette et téléphone ----
const mq = typeof matchMedia === 'function' ? matchMedia('(max-width: 899px)') : null
const mobile = ref(mq?.matches ?? false)
const onMq = () => (mobile.value = !!mq?.matches)

type Pt = { x: number; y: number }
const geo = computed(() => {
  const n = N.value
  const mob = mobile.value
  const W = mob ? 300 : 1200
  const H = mob ? 560 : 440
  const pts: Pt[] = entries.value.map((_, i) => {
    const k = n === 1 ? 0.5 : i / (n - 1)
    return mob
      ? { x: W / 2 + Math.sin(i * 1.15) * W * 0.26, y: 34 + k * (H - 68) }
      : { x: 70 + k * (W - 140), y: H / 2 + Math.sin(i * 1.15) * H * 0.3 }
  })
  const leg = (i: number) => {
    const p0 = pts[i], p1 = pts[i + 1]
    const pm = pts[i - 1] ?? p0, pn = pts[i + 2] ?? p1
    const c1 = { x: p0.x + (p1.x - pm.x) / 6, y: p0.y + (p1.y - pm.y) / 6 }
    const c2 = { x: p1.x - (pn.x - p0.x) / 6, y: p1.y - (pn.y - p0.y) / 6 }
    return `M${p0.x} ${p0.y}C${c1.x} ${c1.y} ${c2.x} ${c2.y} ${p1.x} ${p1.y}`
  }
  const legs = pts.slice(0, -1).map((_, i) => leg(i))
  const labels = pts.map((p, i) => {
    if (mob) return { x: p.x < W / 2 ? p.x + 14 : p.x - 14, y: p.y + 4, anchor: p.x < W / 2 ? 'start' : 'end' }
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)]
    const len = Math.hypot(b.x - a.x, b.y - a.y) || 1
    const side = i % 2 === 0 ? 1 : -1
    const d = entries.value[i].label.length > 5 ? 40 : 28 // les étiquettes longues s'écartent davantage
    return { x: p.x + ((b.y - a.y) / len) * side * d, y: p.y - ((b.x - a.x) / len) * side * d + 4, anchor: 'middle' }
  })
  return { W, H, pts, legs, labels, ghost: legs.join(' ') }
})

// ---- Pilotage par le scroll ----
let legEls: SVGPathElement[] = []
let nodeEls: SVGElement[] = []
let labelEls: SVGElement[] = []
let rider: SVGElement | null = null
let idxEl: HTMLElement | null = null
let barEl: HTMLElement | null = null
let lastP = 0
const pad = (n: number) => String(n).padStart(2, '0')

function render(p: number) {
  lastP = p
  const n = N.value
  if (!nodeEls.length) return
  const u = n > 1 ? range(p, ...WINDOW) * (n - 1) : 0
  const active = clamp(Math.floor(u), 0, Math.max(0, n - 2))

  legEls.forEach((path, i) => {
    const k = easeOutCubic(clamp(u - i))
    path.style.strokeDashoffset = String(1 - k)
    if (i === active && rider) {
      const pt = path.getPointAtLength(path.getTotalLength() * k)
      rider.setAttribute('transform', `translate(${pt.x} ${pt.y})`)
    }
  })
  nodeEls.forEach((el, i) => el.classList.toggle('is-on', u >= i - 0.02))
  labelEls.forEach((el, i) => el.classList.toggle('is-on', u >= i - 0.02))

  const s = clamp(Math.floor(u + 0.02), 0, n - 1)
  if (s !== step.value) step.value = s // on ne touche à Vue que quand l'étape change
  if (idxEl) idxEl.textContent = pad(s + 1)
  if (barEl) barEl.style.transform = `scaleX(${range(p, ...WINDOW)})`
}

// Aller à un point précis : on retrouve la progression qui correspond à ce nœud, puis on défile jusque-là.
function goTo(i: number) {
  const stage = stageEl.value
  if (!stage) return
  const n = N.value
  const u = Math.min(i + 0.03, Math.max(1, n - 1))
  const p = n > 1 ? WINDOW[0] + (u / (n - 1)) * (WINDOW[1] - WINDOW[0]) : WINDOW[0]
  const box = mqPhone?.matches ? boxEl.value : null
  if (box) box.scrollTo({ top: p * (stage.offsetHeight - box.clientHeight), behavior: 'smooth' })
  else scrollToY(stage.getBoundingClientRect().top + window.scrollY + p * (stage.offsetHeight - window.innerHeight))
}

function bind() {
  const root = stageEl.value
  if (!root) return
  legEls = [...root.querySelectorAll<SVGPathElement>('.hx-leg')]
  nodeEls = [...root.querySelectorAll<SVGElement>('.hx-node')]
  labelEls = [...root.querySelectorAll<SVGElement>('.hx-nlabel')]
  rider = root.querySelector('.hx-rider')
  if (rider && geo.value.pts[0]) rider.setAttribute('transform', `translate(${geo.value.pts[0].x} ${geo.value.pts[0].y})`)
  idxEl = root.querySelector('.hx-idx')
  barEl = root.querySelector('.hx-bar > span')
  render(lastP)
}

let stop = () => {}
watch([geo, entries], async () => {
  step.value = Math.min(step.value, Math.max(0, N.value - 1))
  await nextTick()
  bind()
})
onMounted(() => {
  document.addEventListener('pointerdown', onTapAway, { passive: true })
  mq?.addEventListener('change', onMq)
  bind()
  if (stageEl.value) stop = drive(stageEl.value, render, () => (mqPhone?.matches ? boxEl.value ?? null : null))
  timelineEntries.forEach((e) => {
    const img = new Image()
    img.src = e.image
  })
})
onBeforeUnmount(() => {
  stop()
  mq?.removeEventListener('change', onMq)
  document.removeEventListener('pointerdown', onTapAway)
})
</script>

<template>
  <section id="experience" class="hx-experience" aria-labelledby="experience-title">
    <div class="hx-section hx-section--tight">
      <h2 id="experience-title" class="hx-h2">{{ t('experience.title') }}</h2>
      <p class="hx-sub" v-html="t('experience.subtitle')"></p>
      <p class="hx-sub hx-sub--small">{{ t('experience.period') }} &nbsp;·&nbsp; {{ t('experience.count', { n: timelineEntries.length }) }}</p>
      <div class="hx-filters">
        <button v-for="f in filters" :key="f.value" type="button" class="hx-filter" :class="{ 'is-active': activeFilter === f.value }" :aria-pressed="activeFilter === f.value" @click="activeFilter = f.value">
          {{ f.label }} <span class="hx-filter__n hx-num">{{ countOf(f.value) }}</span>
        </button>
      </div>
    </div>

    <div ref="boxEl" class="hx-tbox" :class="{ 'is-active': boxOn }" @click="onTapBox">
    <div ref="stageEl" class="hx-stage" :style="{ '--n': N }">
      <div class="hx-pin hx-career">
        <div class="hx-readout hx-mono">
          <span aria-hidden="true"><b class="hx-idx hx-num">01</b> / {{ pad(N) }}</span>
          <span class="hx-bar" aria-hidden="true"><span></span></span>
          <button type="button" class="hx-skip" @click="scrollToTarget('#portfolio')">{{ t('experience.skip') }} <i class="fas fa-arrow-down" aria-hidden="true"></i></button>
        </div>

        <div class="hx-career__map">
          <svg :viewBox="`0 0 ${geo.W} ${geo.H}`" preserveAspectRatio="xMidYMid meet" role="group" :aria-label="t('experience.listAria')">
            <path class="hx-ghost" :d="geo.ghost" fill="none" />
            <g fill="none" stroke-linecap="round">
              <path v-for="(d, i) in geo.legs" :key="`l${i}-${mobile}-${N}-${activeFilter}`" class="hx-leg" :d="d" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1" />
            </g>
            <circle v-for="(p, i) in geo.pts" :key="`n${i}-${mobile}-${N}-${activeFilter}`" class="hx-node" :cx="p.x" :cy="p.y" r="6" />
            <text v-for="(l, i) in geo.labels" :key="`t${i}-${mobile}-${N}-${activeFilter}`" class="hx-nlabel" :x="l.x" :y="l.y" :text-anchor="l.anchor">{{ entries[i].label }}</text>
            <circle v-for="(p, i) in geo.pts" :key="`h${i}-${mobile}-${N}-${activeFilter}`" class="hx-hit" :cx="p.x" :cy="p.y" r="17" tabindex="0" role="button" :aria-label="`${entries[i].label} - ${entries[i].title}`" @click="goTo(i)" @keydown.enter.prevent="goTo(i)" @keydown.space.prevent="goTo(i)" />
            <g class="hx-rider">
              <circle r="15" class="hx-rider__halo" />
              <circle r="5" class="hx-rider__dot" />
            </g>
          </svg>
        </div>

        <article class="hx-cap">
          <img :key="current.title" class="hx-cap__img" :src="current.image" :alt="current.alt" width="640" height="360" />
          <div class="hx-cap__text" aria-live="polite">
            <p class="hx-cap__meta">
              <span class="hx-type" :class="`hx-type--${current.type}`">{{ t(TYPE_KEYS[current.type]) }}</span>
              <span class="hx-mono">{{ formatMonth(current.date) }}</span>
            </p>
            <h3 class="hx-cap__title">{{ current.title }}</h3>
            <p class="hx-cap__desc">{{ localize(current.description) }}</p>
            <a class="hx-link" :href="current.articleUrl" target="_blank" rel="noopener noreferrer" :aria-label="t('timeline.readAria', { title: current.title })">{{ t('timeline.read') }}</a>
          </div>
        </article>
      </div>
    </div>
    </div>
    <p class="hx-tbox__hint hx-mono" aria-hidden="true">{{ boxOn ? t('experience.hintOff') : t('experience.hintOn') }}</p>
  </section>
</template>
