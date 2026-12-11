<script setup lang="ts">
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
</script>

<template>
  <footer class="hx-footer">
    <p>© {{ new Date().getFullYear() }} {{ t('nav.brand') }} &nbsp;·&nbsp; {{ t('footer.madeWith') }} <i class="fab fa-vuejs" aria-hidden="true"></i> Vue 3 + TypeScript</p>
    <div class="hx-footer__links">
      <router-link to="/#about">{{ t('nav.about') }}</router-link>
      <router-link to="/#experience">{{ t('nav.experience') }}</router-link>
      <router-link to="/#portfolio">{{ t('nav.portfolio') }}</router-link>
      <router-link to="/#contact">{{ t('nav.contact') }}</router-link>
      <a href="/cgu.html">{{ t('footer.cgu') }}</a>
      <a href="/universe.html" :aria-label="t('footer.universeAria')"><i class="fas fa-flask" aria-hidden="true"></i> {{ t('footer.universe') }}</a>
    </div>
    <div class="hx-footer__social">
      <a href="https://github.com/LBasil" target="_blank" rel="noopener noreferrer" aria-label="GitHub"><i class="fab fa-github" aria-hidden="true"></i></a>
      <a href="https://www.linkedin.com/in/basil-l-hote-a653b8213" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn"><i class="fab fa-linkedin-in" aria-hidden="true"></i></a>
      <a href="mailto:basil.lhote@gmail.com" aria-label="Email"><i class="fas fa-envelope" aria-hidden="true"></i></a>
    </div>
  </footer>
</template>
