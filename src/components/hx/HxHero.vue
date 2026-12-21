<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { scrollToTarget } from '@/scroll/engine'

const { t } = useI18n()
</script>

<template>
  <header id="top" class="hx-hero">
    <div class="hx-hero__text">
      <p class="hx-hero__role">{{ t('hero.label') }}</p>
      <h1 class="hx-hero__title">{{ t('nav.brand') }}</h1>
      <p class="hx-hero__lead">{{ t('hero.lead') }}</p>
      <div class="hx-actions">
        <a class="hx-btn hx-btn--main" href="#portfolio" @click.prevent="scrollToTarget('#portfolio')">{{ t('hero.projects') }}</a>
        <a class="hx-btn" href="#contact" @click.prevent="scrollToTarget('#contact')">{{ t('hero.contact') }}</a>
        <a class="hx-btn" href="/CV-Basil-LHote.pdf" download>{{ t('hero.cv') }}</a>
      </div>
    </div>
    <img class="hx-hero__avatar" src="/images/avatar.webp" :alt="t('about.avatarAlt')" width="220" height="220" />
  </header>
</template>
