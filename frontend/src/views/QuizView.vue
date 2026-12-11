<template>
  <!-- Full-screen sheet: breaks out of App.vue's max-width so landscape iPad gets the whole width -->
  <div
    class="fixed inset-0 z-10 flex flex-col gap-3 md:gap-4 bg-[#EEF1F8] text-[#1B2340] tabular-nums select-none
           pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))]
           pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))]"
  >
    <!-- ── Top bar: count · timer · actions (no pace indicator: too much pressure) ── -->
    <div class="flex items-center gap-3 md:gap-4">
      <span class="text-2xl md:text-3xl font-black whitespace-nowrap">
        {{ answeredCount }} <span class="text-[#5B6480] font-extrabold">/ {{ questions.length }}</span>
      </span>
      <div class="flex-1 h-2.5 rounded-full bg-[#D5DAE8] overflow-hidden">
        <div
          class="h-full rounded-full transition-[width] duration-1000 ease-linear"
          :class="lowTime ? 'bg-orange-600' : 'bg-indigo-700'"
          :style="{ width: timerPercent + '%' }"
        />
      </div>
      <span
        class="text-3xl md:text-4xl font-black min-w-[4ch] text-right"
        :class="lowTime ? 'text-orange-700' : 'text-indigo-700'"
      >
        {{ formattedTime }}
      </span>
      <button
        v-if="allAnswered"
        @click="showEndConfirm = true"
        class="text-base md:text-lg font-bold text-white bg-green-600 rounded-xl px-4 md:px-5 min-h-[44px] active:bg-green-700"
      >
        Terminer
      </button>
      <button
        @click="openQuitConfirm"
        class="text-base md:text-lg font-semibold text-red-700 bg-red-50 border border-red-300 rounded-xl px-4 md:px-5 min-h-[44px] active:bg-red-100"
        aria-label="Quitter le quiz"
      >
        Quitter
      </button>
    </div>

    <!-- ── Sheet + input panel: stacked in portrait, side by side in landscape ── -->
    <div class="flex-1 min-h-0 flex flex-col landscape:flex-row gap-3 md:gap-4">

      <!-- The 40 questions, like the paper sheet. Tap a cell to go there. -->
      <div class="flex-1 min-h-0 min-w-0 grid grid-cols-4 grid-rows-10 gap-1.5 md:gap-2">
        <button
          v-for="(q, i) in questions"
          :key="i"
          @click="selectCell(i)"
          class="min-h-0 min-w-0 flex items-center justify-center gap-[0.3em] rounded-xl px-1 font-extrabold whitespace-nowrap overflow-hidden transition-colors
                 text-[clamp(13px,2.5vw,21px)] landscape:text-[clamp(13px,1.8vw,21px)]"
          :class="i === currentIndex ? 'border-3 border-indigo-700 bg-indigo-50' : 'border-2 border-transparent bg-white'"
          :aria-label="`Question ${i + 1}`"
        >
          <span>{{ q.pre }}</span>
          <span
            class="min-w-[2.2em] h-[1.8em] px-[0.2em] rounded-lg border-2 bg-white flex items-center justify-center font-black text-indigo-700"
            :class="cellBoxClass(i)"
          >{{ cellValue(i) }}</span>
          <span v-if="q.post">{{ q.post }}</span>
        </button>
      </div>

      <div class="flex flex-col gap-3 md:gap-4 landscape:w-[min(360px,32vw)] landscape:shrink-0">
        <!-- Loupe: the current question, big, right above the keys -->
        <div
          class="shrink-0 h-[clamp(88px,12vh,148px)] landscape:h-[clamp(88px,16vh,132px)] bg-white border-3 border-indigo-700 rounded-3xl
                 flex items-center justify-center gap-[0.25em] font-black leading-none whitespace-nowrap
                 text-[clamp(36px,8vw,72px)] landscape:text-[clamp(28px,3.9vw,46px)]"
        >
          <span>{{ currentQuestion.pre }}</span>
          <span
            class="min-w-[2em] h-[1.45em] px-[0.25em] box-border rounded-2xl border-4 flex items-center justify-center text-indigo-700"
            :class="loupeValue !== '' ? 'border-indigo-500 bg-indigo-50' : 'border-dashed border-[#C3C9DB] bg-white'"
          >{{ loupeValue }}</span>
          <span v-if="currentQuestion.post">{{ currentQuestion.post }}</span>
        </div>

        <!-- Numpad: 2×6 under the sheet in portrait, calculator 3×4 in landscape -->
        <div class="grid grid-cols-6 gap-2.5 landscape:grid-cols-3 landscape:grid-rows-4 landscape:flex-1 landscape:min-h-0">
          <button
            v-for="key in numpadKeys"
            :key="key.id"
            @click="handleKey(key)"
            :disabled="key.id === 'ok' && !typed"
            class="h-[clamp(56px,7.5vh,84px)] landscape:h-auto rounded-2xl font-black transition-transform active:scale-95
                   text-[clamp(28px,4.5vw,44px)] landscape:text-[clamp(28px,3.5vw,48px)]"
            :class="key.class"
            :aria-label="key.aria"
          >
            {{ key.label }}
          </button>
        </div>
      </div>
    </div>

    <!-- Quit confirmation (pauses the timer; opaque so the sheet can't be studied meanwhile) -->
    <Teleport to="body">
      <Transition name="modal">
        <div
          v-if="showQuitConfirm"
          class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1B2340]"
          @click.self="cancelQuit"
        >
          <div
            class="modal-box bg-white rounded-2xl shadow-xl max-w-sm md:max-w-md w-full p-6 md:p-8 text-center"
            role="dialog"
            aria-modal="true"
            aria-labelledby="quit-modal-title"
            @click.stop
          >
            <h2 id="quit-modal-title" class="text-lg md:text-xl font-bold text-gray-800 mb-2">Quitter le quiz ?</h2>
            <p class="text-gray-600 mb-6 md:mb-8 md:text-lg">Ta progression sera perdue. Tu es sûr ?</p>
            <div class="flex gap-3 md:gap-4">
              <button
                @click="cancelQuit"
                class="flex-1 py-3 px-4 md:py-4 rounded-xl font-semibold md:text-lg bg-gray-100 text-gray-700 active:bg-gray-200"
              >
                Annuler
              </button>
              <button
                @click="quitQuiz"
                class="flex-1 py-3 px-4 md:py-4 rounded-xl font-semibold md:text-lg bg-red-600 text-white active:bg-red-700"
              >
                Quitter
              </button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- End confirmation (all questions have an answer) -->
    <Teleport to="body">
      <Transition name="modal">
        <div
          v-if="showEndConfirm"
          class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
          @click.self="showEndConfirm = false"
        >
          <div
            class="modal-box bg-white rounded-2xl shadow-xl max-w-sm md:max-w-md w-full p-6 md:p-8 text-center"
            role="dialog"
            aria-modal="true"
            aria-labelledby="end-modal-title"
            @click.stop
          >
            <h2 id="end-modal-title" class="text-lg md:text-xl font-bold text-gray-800 mb-2">Terminer le quiz ?</h2>
            <p class="text-gray-600 mb-6 md:mb-8 md:text-lg">Tu as répondu à toutes les questions. Tu veux voir ton score ?</p>
            <div class="flex gap-3 md:gap-4">
              <button
                @click="showEndConfirm = false"
                class="flex-1 py-3 px-4 md:py-4 rounded-xl font-semibold md:text-lg bg-gray-100 text-gray-700 active:bg-gray-200"
              >
                Annuler
              </button>
              <button
                @click="finishQuiz"
                class="flex-1 py-3 px-4 md:py-4 rounded-xl font-semibold md:text-lg bg-green-600 text-white active:bg-green-700"
              >
                Terminer
              </button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAppStore } from '../stores/appStore.js'
import { buildQuiz } from '../data/levels.js'
import { QUIZ_QUESTION_COUNT, QUIZ_SECONDS, splitQuestion, formatSeconds } from '../data/quiz.js'

const store = useAppStore()
const router = useRouter()

const level = store.currentLevel
const questions = ref(
  buildQuiz(level, store.passedLevelIds, QUIZ_QUESTION_COUNT)
    .map((q) => ({ ...q, ...splitQuestion(q.text) })),
)
const answers = ref(questions.value.map(() => null)) // number | null, same order as the sheet
const currentIndex = ref(0)
const typed = ref('')
const timeLeft = ref(QUIZ_SECONDS)
const showQuitConfirm = ref(false)
const showEndConfirm = ref(false)

let timerInterval = null

const currentQuestion = computed(() => questions.value[currentIndex.value])
const answeredCount = computed(() => answers.value.filter((a) => a !== null).length)
const allAnswered = computed(() => answeredCount.value === questions.value.length)
const formattedTime = computed(() => formatSeconds(timeLeft.value))
const timerPercent = computed(() => (timeLeft.value / QUIZ_SECONDS) * 100)
const lowTime = computed(() => timeLeft.value <= 20)

// What the current cell shows: what's being typed, else the answer already given
const loupeValue = computed(() => {
  if (typed.value) return typed.value
  const a = answers.value[currentIndex.value]
  return a === null ? '' : String(a)
})

function cellValue(i) {
  if (i === currentIndex.value) return loupeValue.value
  const a = answers.value[i]
  return a === null ? '' : a
}

function cellBoxClass(i) {
  const filled = cellValue(i) !== ''
  if (i === currentIndex.value) return filled ? 'border-indigo-500' : 'border-dashed border-indigo-300'
  return filled ? 'border-indigo-200' : 'border-dashed border-[#C3C9DB]'
}

// Portrait: 2 rows of 6 under the sheet. Landscape: calculator layout beside it.
const isLandscape = ref(false)
const landscapeQuery = window.matchMedia('(orientation: landscape)')
const onOrientationChange = (e) => { isLandscape.value = e.matches }

const DIGIT_CLASS = 'bg-white border border-[#D5DAE8] shadow-[0_2px_0_#D5DAE8] text-[#1B2340] active:bg-gray-100'
const KEY_DEFS = {
  back: { label: '⌫', aria: 'Effacer', class: 'bg-[#E2E6F0] border border-[#D5DAE8] text-[#1B2340] active:bg-gray-300' },
  ok: { label: '✓', aria: 'Valider', class: 'bg-green-700 text-white shadow-[0_2px_0_#14532d] disabled:bg-gray-300 disabled:shadow-none' },
}
const numpadKeys = computed(() => {
  const order = isLandscape.value
    ? ['7', '8', '9', '4', '5', '6', '1', '2', '3', 'back', '0', 'ok']
    : ['1', '2', '3', '4', '5', 'back', '6', '7', '8', '9', '0', 'ok']
  return order.map((id) => ({ id, ...(KEY_DEFS[id] ?? { label: id, aria: id, class: DIGIT_CLASS }) }))
})

function selectCell(i) {
  currentIndex.value = i
  typed.value = ''
}

function typeDigit(d) {
  if (typed.value.length < 3) typed.value += d
}

function nextOpen(from) {
  const n = questions.value.length
  for (let k = 1; k < n; k++) {
    const j = (from + k) % n
    if (answers.value[j] === null) return j
  }
  return -1
}

// Only ✓ (or a tap on a cell) moves on — never automatic
function submit() {
  if (!typed.value) return
  answers.value[currentIndex.value] = Number(typed.value)
  typed.value = ''
  const next = nextOpen(currentIndex.value)
  if (next !== -1) currentIndex.value = next
}

function handleKey(key) {
  if (key.id === 'back') typed.value = typed.value.slice(0, -1)
  else if (key.id === 'ok') submit()
  else typeDigit(key.id)
}

// Physical keyboard (desktop / iPad keyboard)
function handleKeydown(e) {
  if (showQuitConfirm.value || showEndConfirm.value) return
  if (e.key >= '0' && e.key <= '9') typeDigit(e.key)
  else if (e.key === 'Backspace') typed.value = typed.value.slice(0, -1)
  else if (e.key === 'Enter') submit()
  else return
  e.preventDefault() // a focused cell button would otherwise also get the Enter "click"
}

function startTimer() {
  if (timerInterval !== null) return
  timerInterval = setInterval(() => {
    timeLeft.value--
    if (timeLeft.value <= 0) finishQuiz()
  }, 1000)
}

function stopTimer() {
  clearInterval(timerInterval)
  timerInterval = null
}

function finishQuiz() {
  stopTimer()
  showEndConfirm.value = false
  const results = questions.value.map((q, i) => ({
    question: q.text,
    userAnswer: answers.value[i],
    correctAnswer: q.answer,
    correct: answers.value[i] === q.answer,
  }))
  store.saveResult({
    levelId: level.id,
    reviewCount: questions.value.filter((q) => q.review).length,
    score: results.filter((r) => r.correct).length,
    total: questions.value.length,
    timeUsedSeconds: QUIZ_SECONDS - Math.max(0, timeLeft.value),
    answers: results,
  })
  router.push('/result')
}

function openQuitConfirm() {
  showQuitConfirm.value = true
  stopTimer()
}

function cancelQuit() {
  showQuitConfirm.value = false
  startTimer()
}

function quitQuiz() {
  stopTimer()
  router.push('/')
}

onMounted(() => {
  isLandscape.value = landscapeQuery.matches
  landscapeQuery.addEventListener('change', onOrientationChange)
  window.addEventListener('keydown', handleKeydown)
  startTimer()
})

onUnmounted(() => {
  landscapeQuery.removeEventListener('change', onOrientationChange)
  window.removeEventListener('keydown', handleKeydown)
  stopTimer()
})
</script>

<style scoped>
.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.2s ease;
}
.modal-enter-active .modal-box,
.modal-leave-active .modal-box {
  transition: transform 0.2s ease;
}
.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}
.modal-enter-from .modal-box,
.modal-leave-to .modal-box {
  transform: scale(0.95);
}
</style>
