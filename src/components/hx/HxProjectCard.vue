<script setup lang="ts">
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useLocale } from '@/composables/useLocale'
import type { Project } from '@/types'

const props = defineProps<{ project: Project }>()
const router = useRouter()
const { t } = useI18n()
const { localize } = useLocale()

function openBlog() {
  const url = props.project.blogUrl
  if (!url) return
  // Les pages HTML autonomes sont hors du routeur de la SPA : navigation directe.
  if (url.endsWith('.html') || url.startsWith('http')) window.location.href = url
  else router.push(url)
}
const blogLabel = () => (props.project.blogLabel ? localize(props.project.blogLabel) : t('card.blog'))

// Seuls les badges d'état et de genre sont traduits ; les noms de technologies restent tels quels.
const BADGE_LABEL_KEYS: Record<string, string> = {
  Game: 'badge.game',
  'In-Progress': 'badge.inProgress',
  Finished: 'badge.finished',
  'Prototype finished': 'badge.prototypeFinished',
  Paused: 'badge.paused'
}
const badgeLabel = (b: string) => (BADGE_LABEL_KEYS[b] ? t(BADGE_LABEL_KEYS[b]) : b)
</script>

<template>
  <figure class="hx-card">
    <div class="hx-card__frame">
      <img v-if="project.image" :src="project.image" :alt="project.title" width="900" height="598" loading="lazy" decoding="async" />
      <div v-else class="hx-card__placeholder" role="img" :aria-label="t('card.placeholderAria', { title: project.title })">
        <i class="fas fa-gamepad" aria-hidden="true"></i>
        <span aria-hidden="true">{{ t('card.placeholder') }}</span>
      </div>
    </div>
    <figcaption>
      <h3 class="hx-card__name">{{ project.title }}</h3>
      <p class="hx-card__desc">{{ localize(project.description) }}</p>
      <ul class="hx-chips">
        <li v-for="b in project.badges" :key="b">{{ badgeLabel(b) }}</li>
      </ul>
      <div class="hx-card__links">
        <a v-if="project.url" :href="project.url" target="_blank" rel="noopener noreferrer" :aria-label="t('card.viewAria', { title: project.title })">{{ t('card.view') }}</a>
        <a v-if="project.repoUrl" :href="project.repoUrl" target="_blank" rel="noopener noreferrer" :aria-label="t('card.codeAria', { title: project.title })">{{ t('card.code') }}</a>
        <button v-if="project.hasBlog" type="button" :aria-label="t('card.blogAria', { label: blogLabel(), title: project.title })" @click="openBlog">{{ blogLabel() }}</button>
      </div>
    </figcaption>
  </figure>
</template>
