<script setup lang="ts">
import { onBeforeUnmount, onMounted } from 'vue'
import HxNav from '@/components/hx/HxNav.vue'
import HxHero from '@/components/hx/HxHero.vue'
import HxCareer from '@/components/hx/HxCareer.vue'
import HxAbout from '@/components/hx/HxAbout.vue'
import HxProjects from '@/components/hx/HxProjects.vue'
import HxSkills from '@/components/hx/HxSkills.vue'
import HxContact from '@/components/hx/HxContact.vue'
import HxFooter from '@/components/hx/HxFooter.vue'
import { startScroll } from '@/scroll/engine'
import { watchReveals } from '@/scroll/reveals'

let stopScroll = () => {}
let stopReveals = () => {}

onMounted(() => {
  document.documentElement.classList.add('hx-page', 'js')
  stopScroll = startScroll()
  stopReveals = watchReveals()
})
onBeforeUnmount(() => {
  stopScroll()
  stopReveals()
  document.documentElement.classList.remove('hx-page')
})
</script>

<template>
  <div class="hx">
    <HxNav />
    <main id="main-content">
      <HxHero />
      <HxAbout />
      <HxCareer />
      <HxProjects />
      <HxSkills />
      <HxContact />
    </main>
    <HxFooter />
  </div>
</template>
