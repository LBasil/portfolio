<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { projects } from '@/data/projects'
import { drive } from '@/scroll/engine'
import { clamp, range } from '@/scroll/math'
import HxProjectCard from './HxProjectCard.vue'

const { t } = useI18n()
const active = computed(() => projects.filter((p) => !p.archived))
const archived = computed(() => projects.filter((p) => p.archived))
const showArchives = ref(false)

const stage = ref<HTMLElement>()
let stop = () => {}

onMounted(() => {
  const root = stage.value
  if (!root) return
  const view = root.querySelector<HTMLElement>('.hx-reel__view')!
  const track = root.querySelector<HTMLElement>('.hx-reel__track')!
  const cards = [...root.querySelectorAll<HTMLElement>('.hx-reel__card')]
  const imgs = cards.map((c) => c.querySelector<HTMLElement>('img, .hx-card__placeholder')!)
  const bar = root.querySelector<HTMLElement>('.hx-bar > span')!
  const now = root.querySelector<HTMLElement>('.hx-now')!

  stop = drive(root, (p) => {
    const vw = innerWidth
    if (vw < 768) return // téléphone : bande en balayage natif, rien à piloter
    const focus = vw < 768 ? 0.5 : 0.42
    const k = range(p, 0.04, 0.96)
    const travel = Math.max(0, track.scrollWidth - view.clientWidth + vw * 0.04)
    track.style.transform = `translate3d(${-k * travel}px, 0, 0)`

    let nearest = 0
    let best = Infinity
    const rects = cards.map((c) => c.getBoundingClientRect()) // on lit tout, puis on écrit tout
    rects.forEach((r, i) => {
      const off = (r.left + r.width / 2 - vw * focus) / vw
      const a = clamp(Math.abs(off) * 1.6)
      cards[i].style.opacity = String(1 - a * 0.5)
      cards[i].style.transform = `scale(${1 - a * 0.06})`
      imgs[i].style.transform = `translate3d(${off * -40}px, 0, 0) scale(1.12)`
      if (Math.abs(off) < best) {
        best = Math.abs(off)
        nearest = i
      }
    })
    bar.style.transform = `scaleX(${k})`
    now.textContent = String(nearest + 1).padStart(2, '0')
  })
})
onBeforeUnmount(() => stop())
</script>

<template>
  <section id="portfolio" class="hx-projects" aria-labelledby="projects-title">
    <div class="hx-section hx-section--tight">
      <h2 id="projects-title" class="hx-h2">{{ t('projects.title') }}</h2>
      <p class="hx-sub" v-html="t('projects.intro')"></p>
    </div>

    <div ref="stage" class="hx-stage" :style="{ '--n': active.length }">
      <div class="hx-pin hx-reel">
        <p class="hx-readout hx-mono" aria-hidden="true">
          <span><b class="hx-now hx-num">01</b> / {{ String(active.length).padStart(2, '0') }}</span>
          <span class="hx-bar"><span></span></span>
        </p>
        <div class="hx-reel__view">
          <ol class="hx-reel__track">
            <li v-for="p in active" :key="p.title" class="hx-reel__card"><HxProjectCard :project="p" /></li>
          </ol>
        </div>
      </div>
    </div>
  </section>

  <section id="archives" class="hx-section hx-archives" aria-labelledby="archives-title">
    <h2 id="archives-title" class="hx-h2" data-reveal>{{ t('projects.archivesTitle') }}</h2>
    <p class="hx-sub" data-reveal style="--i: 1">{{ t('projects.archivesIntro') }}</p>
    <button type="button" class="hx-pill" data-reveal style="--i: 2" :aria-expanded="showArchives" aria-controls="archives-list" @click="showArchives = !showArchives">
      <i class="fas" :class="showArchives ? 'fa-chevron-up' : 'fa-chevron-down'" aria-hidden="true"></i>&nbsp;
      {{ showArchives ? t('projects.hide') : t('projects.show', { n: archived.length }) }}
    </button>
    <div v-if="showArchives" id="archives-list" class="hx-grid">
      <HxProjectCard v-for="p in archived" :key="p.title" :project="p" />
    </div>
  </section>
</template>
