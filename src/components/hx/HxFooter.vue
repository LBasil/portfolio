<script setup lang="ts">
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
</script>

<template>
  <footer class="hx-footer">
    <p>© {{ new Date().getFullYear() }} {{ t('nav.brand') }} &nbsp;·&nbsp; {{ t('footer.madeWith') }} <i class="fab fa-vuejs" aria-hidden="true"></i> Vue 3 + TypeScript</p>
    <div class="hx-footer__links">
      <a href="/cgu.html">{{ t('footer.cgu') }}</a>
      <a href="/universe.html" :aria-label="t('footer.universeAria')"><i class="fas fa-flask" aria-hidden="true"></i> {{ t('footer.universe') }}</a>
    </div>
  </footer>
</template>
