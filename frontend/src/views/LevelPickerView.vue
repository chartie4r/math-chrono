<template>
  <div class="flex flex-col min-h-dvh px-5 pt-8 pb-6 md:px-8 gap-5 md:gap-6 text-[#1B2340]">

    <div class="flex items-start justify-between gap-4">
      <div>
        <h1 class="text-4xl md:text-5xl font-black">Choisis ton niveau</h1>
        <p class="text-lg md:text-xl font-bold text-[#5B6480] mt-1">40 questions · 2 min 15 s</p>
      </div>
      <RouterLink to="/" class="text-indigo-700 font-bold text-lg pt-2 whitespace-nowrap">← Retour</RouterLink>
    </div>

    <!-- Grade tabs -->
    <div class="grid grid-cols-2 gap-1.5 p-1.5 bg-[#DDE2EE] rounded-2xl">
      <button
        v-for="t in tabs"
        :key="t.grade"
        @click="grade = t.grade"
        class="min-h-[52px] rounded-xl text-lg md:text-xl font-extrabold transition-colors"
        :class="grade === t.grade ? 'bg-white text-[#1B2340] shadow-sm' : 'text-[#5B6480]'"
      >
        {{ t.label }}
      </button>
    </div>

    <!-- Levels -->
    <div class="flex-1 flex flex-col gap-3">
      <template v-for="section in sections" :key="section.title">
        <p class="mt-1 text-base md:text-lg font-extrabold tracking-widest uppercase text-[#5B6480]">{{ section.title }}</p>
        <div class="grid grid-cols-2 sm:grid-cols-3 gap-3">
          <button
            v-for="level in section.levels"
            :key="level.id"
            @click="selectedId = level.id"
            :aria-pressed="selectedId === level.id"
            class="min-h-[96px] rounded-2xl px-4 py-2.5 flex flex-col justify-center gap-0.5 text-left transition-colors active:scale-[.97]"
            :class="selectedId === level.id ? 'border-3 border-indigo-700 bg-indigo-50' : 'border-2 border-transparent bg-white'"
          >
            <span class="w-full flex items-center justify-between gap-2">
              <span class="min-w-0 text-xl md:text-[23px] leading-tight font-black">{{ level.name }}</span>
              <span
                v-if="isPassed(level)"
                role="img"
                aria-label="Réussi"
                class="shrink-0 w-7 h-7 rounded-full bg-emerald-100 flex items-center justify-center"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#065F46" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
              </span>
            </span>
            <span class="text-base md:text-[17px] font-bold text-[#5B6480] whitespace-nowrap">{{ level.example }}</span>
            <span
              v-if="store.weekLevel?.id === level.id"
              class="self-start text-sm font-extrabold text-indigo-800 bg-indigo-100 rounded-full px-2.5 py-0.5"
            >Cette semaine</span>
          </button>
        </div>
      </template>
    </div>

    <!-- What's coming + start -->
    <div class="sticky bottom-4 bg-white rounded-3xl shadow-[0_8px_24px_rgba(27,35,64,.12)] p-5 md:p-6 flex flex-col sm:flex-row sm:items-center gap-4 md:gap-5">
      <div class="flex-1 min-w-0 flex flex-col gap-1">
        <p class="text-2xl md:text-[28px] font-black">{{ summary.name }}</p>
        <p class="text-lg md:text-xl font-extrabold">{{ summary.mix }}</p>
        <p class="text-sm md:text-base font-bold text-[#5B6480] leading-snug">{{ summary.from }}</p>
      </div>
      <button
        @click="start"
        class="shrink-0 rounded-2xl bg-indigo-700 text-white text-2xl md:text-3xl font-black px-10 min-h-[80px] md:min-h-[88px] active:scale-95 transition-transform"
      >
        Commencer
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAppStore } from '../stores/appStore.js'
import {
  LEVELS_5E, LEVELS_4E_ADD, LEVELS_4E_SUB, getLevelById, levelLabel,
  isLevelPassed, reviewLevelsFor, reviewCountFor,
} from '../data/levels.js'
import { QUIZ_QUESTION_COUNT } from '../data/quiz.js'

const store = useAppStore()
const router = useRouter()

// The school's level of the week is preselected; the kid can pick any other
const selectedId = ref((store.weekLevel ?? store.currentLevel).id)
const selected = computed(() => getLevelById(selectedId.value))
const grade = ref(selected.value.grade)

const tabs = [
  { grade: 5, label: '5e année · × et ÷' },
  { grade: 4, label: '4e année · + et −' },
]

const sections = computed(() => grade.value === 5
  ? [{ title: 'Multiplication et division', levels: LEVELS_5E }]
  : [{ title: 'Addition', levels: LEVELS_4E_ADD }, { title: 'Soustraction', levels: LEVELS_4E_SUB }])

const isPassed = (level) => isLevelPassed(level, store.passedLevelIds)

function listNames(names) {
  if (names.length <= 4) return names.join(', ')
  return `${names.slice(0, 3).join(', ')} et ${names.length - 3} autres`
}

const summary = computed(() => {
  const level = selected.value
  const review = reviewCountFor(level, store.passedLevelIds)
  let from = 'Pas encore de rappel : aucune autre table réussie.'
  if (review && level.grade === 5) {
    from = `Rappels pigés dans : ${listNames(reviewLevelsFor(level, store.passedLevelIds).map((l) => l.name))}`
  } else if (review) {
    from = 'Rappels pigés dans les autres niveaux d’addition et de soustraction de 4e année.'
  }
  return {
    name: levelLabel(level),
    mix: review
      ? `${QUIZ_QUESTION_COUNT - review} nouvelles questions + ${review} rappels`
      : `${QUIZ_QUESTION_COUNT} nouvelles questions`,
    from,
  }
})

function start() {
  store.selectLevel(selectedId.value)
  router.push('/quiz')
}
</script>
