<template>
  <div class="min-h-screen min-h-dvh px-5 py-10">

    <!-- Header -->
    <div class="flex items-center justify-between mb-8">
      <RouterLink to="/" class="text-indigo-600 hover:text-indigo-800 font-bold text-lg">← Retour</RouterLink>
      <h1 class="text-3xl font-black text-indigo-700">⚙️ Paramètres</h1>
      <span class="w-16" />
    </div>

    <!-- Réussi levels card -->
    <div class="bg-white rounded-3xl shadow-lg px-8 py-8 mb-6 border border-indigo-100">
      <h2 class="text-lg font-black text-gray-700 mb-1">Tables réussies (5e année)</h2>
      <p class="text-sm text-gray-400 mb-6">
        Coche une table quand le test de l'école est réussi. Les rappels de chaque quiz sont pigés dans les tables réussies.
        Le niveau de la semaine est la première table pas encore réussie.
      </p>

      <div class="flex flex-col gap-3">
        <div
          v-for="(level, i) in LEVELS_5E"
          :key="level.id"
          class="flex items-center justify-between px-5 py-4 rounded-2xl border-2"
          :class="passed(level) ? 'border-green-200 bg-green-50' : store.weekLevel?.id === level.id ? 'border-indigo-300 bg-indigo-50' : 'border-gray-100 bg-gray-50'"
        >
          <div class="flex items-center gap-3 min-w-0">
            <span
              v-if="passed(level)"
              class="shrink-0 w-7 h-7 rounded-full bg-green-500 flex items-center justify-center text-white text-sm font-black"
            >✓</span>
            <span
              v-else
              class="shrink-0 w-7 h-7 rounded-full border-2 border-gray-200 flex items-center justify-center text-gray-400 text-xs font-black"
            >{{ i + 1 }}</span>
            <div class="min-w-0">
              <p class="font-black text-gray-800">
                {{ level.name }}
                <span v-if="store.weekLevel?.id === level.id" class="ml-1 text-xs font-extrabold text-indigo-700 bg-indigo-100 rounded-full px-2 py-0.5">Cette semaine</span>
              </p>
              <p class="text-sm text-gray-500 truncate">{{ level.example }}</p>
            </div>
          </div>
          <button
            @click="store.toggleLevelPassed(level.id)"
            class="ml-3 shrink-0 text-xs font-black px-2.5 py-1.5 rounded-xl border-2 transition-all active:scale-90"
            :class="passed(level)
              ? 'bg-green-500 border-green-500 text-white'
              : 'bg-white border-gray-200 text-gray-500 hover:border-green-300 hover:text-green-600'"
            :title="passed(level) ? 'Retirer la réussite' : 'Marquer comme réussi'"
          >
            {{ passed(level) ? '✓ Réussi' : '+ Réussi' }}
          </button>
        </div>
      </div>
    </div>

    <!-- Info -->
    <div class="bg-indigo-50 rounded-2xl px-6 py-4 border border-indigo-100 mb-6 flex flex-col gap-2">
      <p class="text-sm font-semibold text-indigo-700">
        💡 Chaque quiz : 40 questions en 2 min 15 s. 30 viennent du niveau choisi et 10 sont des rappels
        (25 rappels pour la Table du 10 et la Table du 0).
      </p>
      <p class="text-sm font-semibold text-indigo-700">
        Les niveaux de 4e année (addition et soustraction) comptent tous comme réussis. Leurs rappels restent entre eux :
        une table ne pige jamais d'addition ou de soustraction.
      </p>
    </div>

    <!-- Reset card -->
    <div class="bg-white rounded-3xl shadow-lg px-8 py-6 border border-red-100">
      <h2 class="text-lg font-black text-gray-700 mb-1">Réinitialiser la semaine</h2>
      <p class="text-sm text-gray-400 mb-5">
        Efface les résultats de <strong>cette semaine</strong> uniquement.
        Les résultats des semaines précédentes restent dans l'historique.
      </p>
      <button
        @click="resetWeek"
        :disabled="store.weekResults.length === 0"
        class="w-full bg-red-500 active:scale-95 disabled:bg-gray-300 disabled:cursor-not-allowed text-white text-lg font-black py-4 rounded-2xl shadow transition-all duration-150"
      >
        🗑️ Effacer les résultats de cette semaine
      </button>
      <p v-if="store.weekResults.length === 0" class="text-center text-gray-400 text-sm mt-3">
        Aucun quiz cette semaine à effacer.
      </p>
      <transition name="fade">
        <p v-if="reset" class="text-center text-red-500 font-bold mt-4">🗑️ Semaine effacée !</p>
      </transition>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useAppStore } from '../stores/appStore.js'
import { LEVELS_5E } from '../data/levels.js'

const store = useAppStore()

const reset = ref(false)

const passed = (level) => store.passedLevelIds.includes(level.id)

function resetWeek() {
  if (store.weekResults.length === 0) return
  if (window.confirm('Effacer tous les résultats de cette semaine ? Cette action est irréversible.')) {
    store.clearWeekResults()
    reset.value = true
    setTimeout(() => { reset.value = false }, 2500)
  }
}
</script>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
