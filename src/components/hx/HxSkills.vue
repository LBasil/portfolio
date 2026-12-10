<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { skillGroups } from '@/data/skills'
import { useLocale } from '@/composables/useLocale'

const { t } = useI18n()
const { localize } = useLocale()
</script>

<template>
  <section id="skills" class="hx-section" aria-labelledby="skills-title">
    <h2 id="skills-title" class="hx-h2" data-reveal>{{ t('skills.title') }}</h2>
    <div class="hx-skills">
      <div v-for="(g, gi) in skillGroups" :key="g.titleKey" class="hx-skills__group" data-reveal :style="{ '--i': gi + 1 }">
        <h3 class="hx-mono hx-skills__title">{{ t(g.titleKey) }}</h3>
        <ul class="hx-chips hx-chips--lg">
          <li v-for="tech in g.techs" :key="localize(tech.name)"><i :class="[tech.iconType ?? 'fas', tech.icon]" aria-hidden="true"></i> {{ localize(tech.name) }}</li>
        </ul>
      </div>
    </div>
  </section>
</template>
