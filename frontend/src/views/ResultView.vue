<template>
  <div class="flex flex-col items-center justify-center min-h-screen min-h-dvh px-5 py-10 text-center">

    <!-- Emoji -->
    <div class="text-8xl mb-4 anim-item" style="--delay: 0s">
      <span :class="{ 'animate-bounce': pct === 1 }">{{ resultEmoji }}</span>
    </div>

    <!-- Heading -->
    <h1 class="text-4xl font-black mb-1 anim-item" :class="scoreColor" style="--delay: 0.08s">
      {{ encouragement }}
    </h1>
    <p class="text-base font-semibold mb-2 anim-item" :class="subMessageColor" style="--delay: 0.12s">
      {{ subMessage }}
    </p>
    <p class="text-gray-400 font-semibold text-sm mb-8 anim-item" style="--delay: 0.16s">
      {{ result.stageName }}
    </p>

    <!-- Score card -->
    <div class="bg-white rounded-3xl shadow-xl w-full px-8 py-8 mb-8 border-2 border-indigo-100 anim-item" style="--delay: 0.2s">
      <p class="leading-none">
        <span class="text-7xl font-black text-indigo-700">{{ displayScore }}</span>
        <span class="text-3xl text-gray-400 font-bold"> / {{ result.total }}</span>
      </p>
      <p class="text-gray-500 mt-3 font-semibold">
        ⏱ Temps utilisé : {{ formattedTime }}
      </p>
    </div>

    <!-- Answers stay hidden until asked for -->
    <div class="w-full mb-8 anim-item" style="--delay: 0.28s">
      <button
        v-if="!showAnswers"
        @click="showAnswers = true"
        class="w-full bg-white border-2 border-indigo-200 text-indigo-700 text-xl font-black py-5 rounded-2xl shadow transition-all active:scale-95"
      >
        Voir les réponses
      </button>
      <div v-else class="bg-white rounded-2xl shadow p-3 md:p-4 text-left border border-gray-100">
        <p class="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Réponses</p>
        <p class="text-xs md:text-sm font-semibold text-gray-500 mb-3">
          Rouge : erreur, la bonne réponse est dans la case. Gris : pas répondu.
        </p>
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
          <div
            v-for="(a, i) in answerCells"
            :key="i"
            class="flex items-center justify-center gap-[0.3em] rounded-xl border-2 py-1.5 px-1 font-extrabold whitespace-nowrap tabular-nums text-[clamp(13px,2.2vw,18px)]"
            :class="a.cellClass"
          >
            <span>{{ a.pre }}</span>
            <span
              class="min-w-[2.2em] h-[1.8em] px-[0.2em] rounded-lg border-2 bg-white flex items-center justify-center font-black"
              :class="a.boxClass"
            >{{ a.correctAnswer }}</span>
            <span v-if="a.post">{{ a.post }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Actions -->
    <div class="flex flex-col gap-3 w-full anim-item" style="--delay: 0.36s">
      <button
        @click="tryAgain"
        class="bg-indigo-600 active:scale-95 text-white text-xl font-black py-5 rounded-2xl shadow transition-all duration-150"
      >
        Recommencer ! 🔁
      </button>
      <RouterLink
        to="/"
        class="text-center bg-white border-2 border-gray-200 text-gray-700 text-lg font-bold py-5 rounded-2xl shadow transition-all active:scale-95"
      >
        🏠 Accueil
      </RouterLink>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAppStore } from '../stores/appStore.js'
import confetti from 'canvas-confetti'
import { QUIZ_QUESTION_COUNT, splitQuestion, formatSeconds } from '../data/quiz.js'

const store = useAppStore()
const router = useRouter()

const result = computed(() => store.results[0] ?? {
  score: 0, total: QUIZ_QUESTION_COUNT, timeUsedSeconds: 0, stageName: '', answers: [],
})

const pct = computed(() => result.value.score / result.value.total)

const formattedTime = computed(() => formatSeconds(result.value.timeUsedSeconds ?? 0))

const showAnswers = ref(false)

const answerCells = computed(() =>
  result.value.answers.map((a) => {
    const missing = a.userAnswer === null || a.userAnswer === undefined
    let cellClass = 'bg-green-50 border-transparent text-gray-800'
    let boxClass = 'border-green-200 text-green-700'
    if (missing) {
      cellClass = 'bg-gray-100 border-transparent text-gray-600'
      boxClass = 'border-gray-300 text-gray-600'
    } else if (!a.correct) {
      cellClass = 'bg-red-50 border-red-600 text-gray-800'
      boxClass = 'border-red-300 text-green-700'
    }
    return { ...a, ...splitQuestion(a.question), cellClass, boxClass }
  }),
)

const scoreColor = computed(() => {
  if (pct.value >= 0.9) return 'text-green-600'
  if (pct.value >= 0.7) return 'text-indigo-600'
  if (pct.value >= 0.5) return 'text-yellow-600'
  return 'text-orange-500'
})

const subMessageColor = computed(() => {
  if (pct.value >= 0.9) return 'text-green-400'
  if (pct.value >= 0.7) return 'text-indigo-400'
  if (pct.value >= 0.5) return 'text-yellow-500'
  return 'text-orange-400'
})

const resultEmoji = computed(() => {
  if (pct.value === 1)   return '🌟'
  if (pct.value >= 0.9)  return '🎉'
  if (pct.value >= 0.7)  return '👏'
  if (pct.value >= 0.5)  return '💪'
  return '🔥'
})

const encouragement = computed(() => {
  if (pct.value === 1)   return 'Score parfait !'
  if (pct.value >= 0.9)  return 'Excellent !'
  if (pct.value >= 0.7)  return 'Bien joué !'
  if (pct.value >= 0.5)  return 'Bon effort !'
  return 'Ne lâche pas !'
})

const subMessage = computed(() => {
  if (pct.value === 1)   return 'Tu maîtrises parfaitement ce niveau !'
  if (pct.value >= 0.9)  return 'Tu es vraiment très fort !'
  if (pct.value >= 0.7)  return 'Tu progresses à chaque quiz !'
  if (pct.value >= 0.5)  return 'Chaque essai te rend plus fort !'
  return 'La pratique paie toujours, tu vas y arriver !'
})

// Animated score counter
const displayScore = ref(0)

function countUp(target) {
  const duration = 900
  const start = performance.now()
  function tick(now) {
    const t = Math.min((now - start) / duration, 1)
    // ease-out cubic
    const eased = 1 - Math.pow(1 - t, 3)
    displayScore.value = Math.round(eased * target)
    if (t < 1) requestAnimationFrame(tick)
  }
  requestAnimationFrame(tick)
}

function fireConfetti(p) {
  if (p === 1) {
    // Perfect score — multi-burst cannon
    const opts = { origin: { y: 0.65 } }
    confetti({ ...opts, particleCount: 60,  spread: 26, startVelocity: 55 })
    confetti({ ...opts, particleCount: 50,  spread: 70 })
    confetti({ ...opts, particleCount: 80,  spread: 110, decay: 0.91, scalar: 0.8 })
    confetti({ ...opts, particleCount: 25,  spread: 130, startVelocity: 25, decay: 0.92, scalar: 1.2 })
    // Side cannons after a short delay
    setTimeout(() => {
      confetti({ particleCount: 120, angle: 60,  spread: 60, origin: { x: 0,   y: 0.7 } })
      confetti({ particleCount: 120, angle: 120, spread: 60, origin: { x: 1,   y: 0.7 } })
    }, 350)
    setTimeout(() => {
      confetti({ particleCount: 80,  angle: 75,  spread: 45, origin: { x: 0.1, y: 0.5 } })
      confetti({ particleCount: 80,  angle: 105, spread: 45, origin: { x: 0.9, y: 0.5 } })
    }, 700)
  } else if (p >= 0.85) {
    confetti({ particleCount: 100, spread: 80,  origin: { y: 0.65 } })
  } else if (p >= 0.7) {
    confetti({ particleCount: 50,  spread: 60,  origin: { y: 0.65 } })
  }
  // < 70 %: no confetti — no need to celebrate a rough result
}

onMounted(() => {
  fireConfetti(pct.value)
  countUp(result.value.score)
})

function tryAgain() {
  router.push('/quiz')
}
</script>

<style scoped>
/* Staggered slide-up entrance */
.anim-item {
  animation: slide-up 0.4s ease-out both;
  animation-delay: var(--delay, 0s);
}

@keyframes slide-up {
  from { opacity: 0; transform: translateY(20px); }
  to   { opacity: 1; transform: translateY(0); }
}
</style>
