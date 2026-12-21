<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useLocale } from '@/composables/useLocale'
import { timelineEntries } from '@/data/timeline'
import { projects } from '@/data/projects'
import { background } from '@/data/background'

const { t } = useI18n()
const { localize } = useLocale()

const ANKAMA_START = new Date('2023-09-01')
const yearsAtAnkama = Math.floor((Date.now() - ANKAMA_START.getTime()) / (1000 * 60 * 60 * 24 * 365.25))


const stats = computed(() => [
  { target: timelineEntries.length, suffix: '', label: t('about.statContributions'), sublabel: t('about.statContributionsSub') },
  { target: yearsAtAnkama, suffix: '+', label: t('about.statYears'), sublabel: t('about.statYearsSub', { year: new Date().getFullYear() }) },
  { target: projects.length, suffix: '', label: t('about.statProjects'), sublabel: t('about.statProjectsSub') }
])
</script>

<template>
  <section id="about" class="hx-section" aria-labelledby="about-title">
    <h2 id="about-title" class="hx-h2" data-reveal>{{ t('about.title') }}</h2>
    <div class="hx-about">
      <div class="hx-about__side" data-reveal>
        <div class="hx-stats">
           <div
            v-for="stat in stats"
            :key="stat.label"
            class="hx-stat"
            role="group"
            :aria-label="t('about.statAria', { value: stat.target, suffix: stat.suffix, label: stat.label, sub: stat.sublabel })"
          >
            <div class="hx-stat__n hx-num" aria-hidden="true">{{ stat.target }}{{ stat.suffix }}</div>
            <div class="hx-stat__l" aria-hidden="true">{{ stat.label }}</div>
            <div class="hx-stat__s" aria-hidden="true">{{ stat.sublabel }}</div>
          </div>
        </div>
      </div>

      <div class="hx-about__text">
        <p class="hx-about__lead" data-reveal style="--i: 1" v-html="t('about.p1')"></p>
        <p data-reveal style="--i: 2" v-html="t('about.p2')"></p>
        <p data-reveal style="--i: 3" v-html="t('about.p3')"></p>

        <h3 class="hx-h3" data-reveal>{{ t('about.pathTitle') }}</h3>
        <ul class="hx-path">
          <li v-for="item in background" :key="item.place + localize(item.title)" data-reveal>
            <span class="hx-path__period">{{ localize(item.period) }}</span>
            <span class="hx-path__body">
              <strong>{{ localize(item.title) }}</strong> - {{ item.place }}
              <span v-if="item.detail" class="hx-path__detail">{{ localize(item.detail) }}</span>
            </span>
          </li>
        </ul>
      </div>
    </div>
  </section>
</template>
