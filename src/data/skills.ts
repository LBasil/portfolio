import type { LocalizedText } from '@/i18n'

export interface Tech {
  name: string | LocalizedText
  icon: string
  iconType?: 'fab' | 'fas'
}
export interface SkillGroup {
  titleKey: 'skills.languages' | 'skills.tooling' | 'skills.backend'
  techs: Tech[]
}

// Mêmes compétences, mêmes icônes que l'ancienne section.
export const skillGroups: SkillGroup[] = [
  {
    titleKey: 'skills.languages',
    techs: [
      { name: 'JavaScript', icon: 'fa-js', iconType: 'fab' },
      { name: 'TypeScript', icon: 'fa-file-code', iconType: 'fas' },
      { name: 'Vue 3', icon: 'fa-vuejs', iconType: 'fab' },
      { name: 'Pinia', icon: 'fa-layer-group', iconType: 'fas' },
      { name: 'HTML5', icon: 'fa-html5', iconType: 'fab' },
      { name: 'CSS3 / Less', icon: 'fa-css3-alt', iconType: 'fab' }
    ]
  },
  {
    titleKey: 'skills.tooling',
    techs: [
      { name: 'Vite', icon: 'fa-bolt', iconType: 'fas' },
      { name: 'Git', icon: 'fa-git-alt', iconType: 'fab' },
      { name: 'Vue Router', icon: 'fa-route', iconType: 'fas' },
      { name: 'ESLint', icon: 'fa-code', iconType: 'fas' },
      { name: 'YouTrack', icon: 'fa-tasks', iconType: 'fas' },
      { name: { fr: 'Tests unitaires', en: 'Unit testing' }, icon: 'fa-vial', iconType: 'fas' },
      { name: 'Vitest', icon: 'fa-vial', iconType: 'fas' },
      { name: 'Playwright', icon: 'fa-masks-theater', iconType: 'fas' },
      { name: 'GitHub Actions', icon: 'fa-github', iconType: 'fab' }
    ]
  },
  {
    titleKey: 'skills.backend',
    techs: [
      { name: 'Supabase', icon: 'fa-database', iconType: 'fas' },
      { name: 'PostgreSQL', icon: 'fa-database', iconType: 'fas' },
      { name: { fr: 'Temps réel', en: 'Realtime' }, icon: 'fa-tower-broadcast', iconType: 'fas' },
      { name: 'PWA', icon: 'fa-mobile-screen', iconType: 'fas' }
    ]
  }
]
