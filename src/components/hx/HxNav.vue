<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useLocale } from '@/composables/useLocale'
import { useThemeStore } from '@/stores/themeStore'
import { useActiveSection } from '@/composables/useActiveSection'
import { scrollToTarget } from '@/scroll/engine'

const { t } = useI18n()
const { otherLocale, toggleLocale } = useLocale()
const themeStore = useThemeStore()
const { activeSection } = useActiveSection()

const sections = ['about', 'experience', 'portfolio', 'skills', 'contact'] as const
const isDark = computed(() => themeStore.theme === 'dark')
const themeLabel = computed(() => (isDark.value ? t('nav.themeLight') : t('nav.themeDark')))
</script>

<template>
  <nav class="hx-nav" :aria-label="t('nav.main')">
    <a class="hx-nav__brand" href="#top" :aria-label="t('nav.home')" @click.prevent="scrollToTarget('#top')">
      <img src="/images/avatar.webp" width="32" height="32" :alt="t('nav.brand')" />
      <span>{{ t('nav.brand') }}</span>
    </a>
    <ul class="hx-nav__links">
      <li v-for="id in sections" :key="id">
        <a :href="`#${id}`" :class="{ 'is-active': activeSection === id }" :aria-current="activeSection === id ? 'page' : undefined" @click.prevent="scrollToTarget(`#${id}`)">{{ t(`nav.${id}`) }}</a>
      </li>
    </ul>
    <div class="hx-nav__tools">
      <button type="button" class="hx-nav__btn" :aria-label="t('nav.langLabel')" :lang="otherLocale" @click="toggleLocale()">{{ t('nav.langCode') }}</button>
      <button type="button" class="hx-nav__btn" :aria-label="themeLabel" @click="themeStore.toggle()">
        <i class="fas" :class="isDark ? 'fa-sun' : 'fa-moon'" aria-hidden="true"></i>
      </button>
    </div>
  </nav>
</template>
