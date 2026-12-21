<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import type { TimelineEntry, TimelineFilter } from '@/types'
import { timelineEntries } from '@/data/timeline'
import { useLocale } from '@/composables/useLocale'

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

// Frise droite et cliquable : un point par contribution, dans l'ordre chronologique.
const sel = ref(0)
const current = computed(() => entries.value[Math.min(sel.value, N.value - 1)])
watch(activeFilter, () => (sel.value = 0))

const strip = ref<HTMLElement>()
async function pick(i: number) {
  sel.value = Math.max(0, Math.min(N.value - 1, i))
  await nextTick()
  // Sur téléphone la frise déborde : on garde le point choisi visible, sans toucher au défilement de la page
  const btn = strip.value?.querySelectorAll<HTMLElement>('.hx-tl__item')[sel.value]
  const box = strip.value
  if (btn && box) box.scrollTo({ left: btn.offsetLeft - box.clientWidth / 2 + btn.offsetWidth / 2, behavior: 'smooth' })
}
function onKey(e: KeyboardEvent) {
  if (e.key === 'ArrowRight') { e.preventDefault(); pick(sel.value + 1) }
  if (e.key === 'ArrowLeft') { e.preventDefault(); pick(sel.value - 1) }
}
const year = (d: string) => d.slice(0, 4)
</script>

<template>
  <section id="experience" class="hx-section hx-experience" aria-labelledby="experience-title">
    <h2 id="experience-title" class="hx-h2">{{ t('experience.title') }}</h2>
    <p class="hx-sub" v-html="t('experience.subtitle')"></p>
    <p class="hx-sub hx-sub--small">{{ t('experience.period') }} &nbsp;·&nbsp; {{ t('experience.count', { n: timelineEntries.length }) }}</p>
    <div class="hx-filters">
      <button v-for="f in filters" :key="f.value" type="button" class="hx-filter" :class="{ 'is-active': activeFilter === f.value }" :aria-pressed="activeFilter === f.value" @click="activeFilter = f.value">
        {{ f.label }} <span class="hx-filter__n">{{ countOf(f.value) }}</span>
      </button>
    </div>

    <div ref="strip" class="hx-tl" role="listbox" :aria-label="t('experience.listAria')" tabindex="0" @keydown="onKey">
      <ol class="hx-tl__line">
        <li v-for="(e, i) in entries" :key="e.title" class="hx-tl__item" :class="{ 'is-on': i === sel, 'is-year': i === 0 || year(e.date) !== year(entries[i - 1].date) }" :data-year="year(e.date)">
          <button type="button" class="hx-tl__btn" role="option" :aria-selected="i === sel" :title="e.title" @click="pick(i)">
            <span class="hx-tl__dot" aria-hidden="true"></span>
            <span class="hx-tl__label">{{ e.label }}</span>
          </button>
        </li>
      </ol>
    </div>

    <article class="hx-cap" aria-live="polite">
      <img :key="current.title" class="hx-cap__img" :src="current.image" :alt="current.alt" width="640" height="360" loading="lazy" />
      <div class="hx-cap__text">
        <p class="hx-cap__meta">
          <span class="hx-type">{{ t(TYPE_KEYS[current.type]) }}</span>
          <span>{{ formatMonth(current.date) }}</span>
        </p>
        <h3 class="hx-cap__title">{{ current.title }}</h3>
        <p class="hx-cap__desc">{{ localize(current.description) }}</p>
        <a class="hx-link" :href="current.articleUrl" target="_blank" rel="noopener noreferrer" :aria-label="t('timeline.readAria', { title: current.title })">{{ t('timeline.read') }}</a>
        <div class="hx-cap__nav">
          <button type="button" class="hx-btn hx-btn--icon" :disabled="sel === 0" :aria-label="t('experience.prev')" @click="pick(sel - 1)"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg></button>
          <span class="hx-cap__count">{{ sel + 1 }} / {{ N }}</span>
          <button type="button" class="hx-btn hx-btn--icon" :disabled="sel === N - 1" :aria-label="t('experience.next')" @click="pick(sel + 1)"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button>
        </div>
      </div>
    </article>
  </section>
</template>
