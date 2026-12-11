<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { fitText } from '@/scroll/fit'

const { t } = useI18n()
const copied = ref(false)
const wordmark = ref<HTMLElement>()
let stopFit = () => {}

async function copyEmail() {
  await navigator.clipboard.writeText('basil.lhote@gmail.com')
  copied.value = true
  setTimeout(() => (copied.value = false), 2000)
}

onMounted(() => {
  if (wordmark.value) stopFit = fitText(wordmark.value)
})
onBeforeUnmount(() => stopFit())
</script>

<template>
  <section id="contact" class="hx-section hx-contact" aria-labelledby="contact-title">
    <h2 id="contact-title" class="hx-h2" data-reveal>{{ t('contact.title') }}</h2>
    <p class="hx-contact__lead" data-reveal style="--i: 1" v-html="t('contact.lead')"></p>
    <ul class="hx-chips" data-reveal style="--i: 2">
      <li><i class="fas fa-location-dot" aria-hidden="true"></i> {{ t('contact.belgium') }}</li>
      <li><i class="fas fa-location-dot" aria-hidden="true"></i> {{ t('contact.lille') }}</li>
      <li><i class="fas fa-wifi" aria-hidden="true"></i> {{ t('contact.remote') }}</li>
    </ul>
    <div class="hx-actions" data-reveal style="--i: 3">
      <a class="hx-pill hx-pill--solid" href="https://github.com/LBasil" target="_blank" rel="noopener noreferrer"><i class="fab fa-github" aria-hidden="true"></i>&nbsp;GitHub</a>
      <a class="hx-pill" href="https://www.linkedin.com/in/basil-l-hote-a653b8213" target="_blank" rel="noopener noreferrer"><i class="fab fa-linkedin-in" aria-hidden="true"></i>&nbsp;LinkedIn</a>
      <a class="hx-pill" href="/CV-Basil-LHote.pdf" download><i class="fas fa-file-arrow-down" aria-hidden="true"></i>&nbsp;{{ t('contact.cv') }}</a>
      <button class="hx-pill" type="button" :aria-label="copied ? t('contact.copiedAria') : t('contact.copy')" @click="copyEmail">
        <i class="fas" :class="copied ? 'fa-check' : 'fa-envelope'" aria-hidden="true"></i>&nbsp;{{ copied ? t('contact.copied') : 'basil.lhote@gmail.com' }}
      </button>
    </div>
    <span role="status" class="visually-hidden">{{ copied ? t('contact.copiedStatus') : '' }}</span>

    <div class="hx-wordmark-wrap" aria-hidden="true">
      <span ref="wordmark" class="hx-wordmark">{{ t('nav.brand').toUpperCase() }}</span>
    </div>
  </section>
</template>
