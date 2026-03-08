<script setup lang="ts">
import { useLenses } from '@/composables/useLenses'
import LensCard from '@/components/LensCard.vue'

const { data: lenses, isLoading } = useLenses()
</script>

<template>
  <v-container fluid class="bg-grey-darken-4 min-vh-100 py-10">
    <v-container max-width="1200">
      <div class="mb-8">
        <h1 class="text-h4 font-weight-bold text-white mb-1">Katalog Lensa</h1>
        <p class="text-grey-lighten-1">Studio Komet Biru - Pilih lensa yang tersedia di berbagai cabang kami.</p>
      </div>

      <div v-if="isLoading" class="text-center pa-10 text-grey">
        <v-progress-circular indeterminate color="blue-lighten-2"></v-progress-circular>
        <div class="mt-4">Memuat data...</div>
      </div>

      <v-row v-else>
        <v-col
          v-for="lens in lenses"
          :key="lens.id"
          cols="12"
          md="4"
          sm="6"
        >
          <LensCard :lens="lens" />
        </v-col>
      </v-row>
    </v-container>
  </v-container>
</template>

<style scoped>
.min-vh-100 {
  min-height: 100vh;
}
</style>