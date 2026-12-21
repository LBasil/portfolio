<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { projects } from '@/data/projects'
import { loopScroller } from '@/scroll/loop'
import HxProjectCard from './HxProjectCard.vue'

const { t } = useI18n()
const active = computed(() => projects.filter((p) => !p.archived))
const archived = computed(() => projects.filter((p) => p.archived))
const showArchives = ref(false)

const reel = ref<HTMLElement>()

// Téléphone : les rangées se balaient sans fin, la liste est donc rendue trois fois (copies inertes).
const mq = typeof matchMedia === 'function' ? matchMedia('(max-width: 767px)') : null
const phone = ref(mq?.matches ?? false)
const onMq = () => (phone.value = !!mq?.matches)
const loop = <T,>(list: T[]) => (phone.value ? [...list, ...list, ...list] : list)
const isCopy = (i: number, n: number) => phone.value && (i < n || i >= n * 2)
let stopReel = () => {}
let stopArch = () => {}
const archList = ref<HTMLElement>()
watch([phone, showArchives], async () => {
  stopReel()
  stopArch()
  await nextTick()
  if (!phone.value) return
  const view = reel.value?.querySelector<HTMLElement>('.hx-reel__track')
  if (view?.parentElement) stopReel = loopScroller(view.parentElement, active.value.length, view)
  if (archList.value) stopArch = loopScroller(archList.value, archived.value.length)
})

onMounted(() => {
  mq?.addEventListener('change', onMq)
  if (phone.value) {
    const t = reel.value?.querySelector<HTMLElement>('.hx-reel__track')
    if (t?.parentElement) stopReel = loopScroller(t.parentElement, active.value.length, t)
  }
})
onBeforeUnmount(() => {
  stopReel()
  stopArch()
  mq?.removeEventListener('change', onMq)
})

// Flèches (ordinateur) : on avance d'une carte à la fois
function step(dir: number) {
  const view = reel.value?.querySelector<HTMLElement>('.hx-reel__view')
  const card = view?.querySelector<HTMLElement>('.hx-reel__card')
  if (!view || !card) return
  view.scrollBy({ left: dir * (card.offsetWidth + 28), behavior: 'smooth' })
}
</script>

<template>
  <section id="portfolio" class="hx-projects" aria-labelledby="projects-title">
    <div class="hx-section hx-section--tight">
      <h2 id="projects-title" class="hx-h2">{{ t('projects.title') }}</h2>
      <p class="hx-sub" v-html="t('projects.intro')"></p>
    </div>

    <div ref="reel" class="hx-reel">
      <div class="hx-reel__view">
        <ol class="hx-reel__track">
          <li v-for="(p, i) in loop(active)" :key="`${i}-${p.title}`" class="hx-reel__card" :inert="isCopy(i, active.length)"><HxProjectCard :project="p" /></li>
        </ol>
      </div>
      <div class="hx-reel__nav">
        <button type="button" class="hx-btn hx-btn--icon" @click="step(-1)" :aria-label="t('experience.prev')"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg></button>
        <button type="button" class="hx-btn hx-btn--icon" @click="step(1)" :aria-label="t('experience.next')"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button>
      </div>
    </div>
  </section>

  <section id="archives" class="hx-section hx-archives" aria-labelledby="archives-title">
    <h2 id="archives-title" class="hx-h2" data-reveal>{{ t('projects.archivesTitle') }}</h2>
    <p class="hx-sub" data-reveal style="--i: 1">{{ t('projects.archivesIntro') }}</p>
    <button type="button" class="hx-btn" data-reveal style="--i: 2" :aria-expanded="showArchives" aria-controls="archives-list" @click="showArchives = !showArchives">
      <i class="fas" :class="showArchives ? 'fa-chevron-up' : 'fa-chevron-down'" aria-hidden="true"></i>&nbsp;
      {{ showArchives ? t('projects.hide') : t('projects.show', { n: archived.length }) }}
    </button>
    <div v-if="showArchives" id="archives-list" ref="archList" class="hx-grid">
      <div v-for="(p, i) in loop(archived)" :key="`${i}-${p.title}`" :inert="isCopy(i, archived.length)"><HxProjectCard :project="p" /></div>
    </div>
  </section>
</template>
