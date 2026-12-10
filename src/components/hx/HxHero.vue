<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { scrollToTarget } from '@/scroll/engine'

const { t } = useI18n()
</script>

<template>
  <header id="top" class="hx-hero">
    <p class="hx-eyebrow hx-in" style="--i: 0">{{ t('hero.label') }}</p>
    <h1 class="hx-hero__title hx-in" style="--i: 1">{{ t('nav.brand') }}</h1>
    <p class="hx-hero__lead hx-in" style="--i: 2">{{ t('hero.lead') }}</p>
    <div class="hx-actions hx-in" style="--i: 3">
      <a class="hx-pill hx-pill--solid" href="#portfolio" @click.prevent="scrollToTarget('#portfolio')">{{ t('hero.projects') }}</a>
      <a class="hx-pill" href="#contact" @click.prevent="scrollToTarget('#contact')">{{ t('hero.contact') }}</a>
      <a class="hx-pill" href="/CV-Basil-LHote.pdf" download>{{ t('hero.cv') }}</a>
    </div>
    <a class="hx-hero__down" href="#about" :aria-label="t('hero.scroll')" @click.prevent="scrollToTarget('#about')">
      <i class="fas fa-chevron-down" aria-hidden="true"></i>
    </a>
  </header>
</template>
