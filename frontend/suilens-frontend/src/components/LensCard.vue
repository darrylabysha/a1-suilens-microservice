<script setup lang="ts">
import { ref, computed } from 'vue'
import { Lens } from '@/composables/useLenses'
import { useInventory } from '@/composables/useInventory'
import OrderDialog from './OrderDialog.vue'

const props = defineProps<{ lens: Lens }>()

const { data: inventory } = useInventory(props.lens.id)
const dialog = ref(false)

const hasStock = computed(() =>
  inventory.value?.some(b => b.availableQuantity > 0)
)

// Helper: Format Rupiah
const formatRupiah = (value: string | number) => {
  return new Intl.NumberFormat('id-ID', { 
    style: 'currency', 
    currency: 'IDR',
    minimumFractionDigits: 0
  }).format(Number(value))
}

// Helper: Ubah kode cabang jadi nama lokasi
const getBranchName = (code: string) => {
  const branches: Record<string, string> = {
    'KB-JKT-S': 'Kebayoran Baru',
    'KB-JKT-E': 'Jatinegara',
    'KB-JKT-N': 'Kelapa Gading'
  }
  return branches[code] || code
}

// Helper: Format Focal Length (gabung jika min dan max sama)
const formatFocalLength = (min: number, max: number) => {
  return min === max ? `${min}mm` : `${min}-${max}mm`
}
</script>

<template>
  <v-card theme="dark" class="d-flex flex-column h-100 bg-grey-darken-4" elevation="4" rounded="lg">
    <v-img height="160" class="bg-grey-darken-3 d-flex align-center justify-center">
      <v-icon size="48" color="grey-darken-1">mdi-camera-lens</v-icon>
    </v-img>

    <v-card-text class="flex-grow-1 d-flex flex-column pt-5">
      <div class="text-h6 font-weight-bold text-white mb-1 lh-sm">{{ lens.modelName }}</div>
      <div class="text-blue-lighten-2 text-subtitle-2 mb-4">{{ lens.manufacturerName }}</div>

      <div class="d-flex flex-wrap gap-2 mb-5">
        <v-chip size="small" variant="flat" color="grey-darken-3" class="text-grey-lighten-1 mr-2 mb-2">
          <v-icon start size="14">mdi-camera-iris</v-icon>
          f/{{ lens.maxAperture }}
        </v-chip>
        <v-chip size="small" variant="flat" color="grey-darken-3" class="text-grey-lighten-1 mr-2 mb-2">
          <v-icon start size="14">mdi-tape-measure</v-icon>
          {{ formatFocalLength(lens.minFocalLength, lens.maxFocalLength) }}
        </v-chip>
        <v-chip size="small" variant="flat" color="grey-darken-3" class="text-grey-lighten-1 mb-2">
          <v-icon start size="14">mdi-link-variant</v-icon>
          {{ lens.mountType }}
        </v-chip>
      </div>

      <div class="text-h6 font-weight-bold text-white mb-4">
        {{ formatRupiah(lens.dayPrice) }} <span class="text-body-2 text-grey-lighten-1 font-weight-regular">/ hari</span>
      </div>

      <div class="d-flex flex-wrap mt-auto">
        <v-chip
          v-for="branch in inventory"
          :key="branch.branchCode"
          :color="branch.availableQuantity > 0 ? 'success' : 'error'"
          :variant="branch.availableQuantity > 0 ? 'flat' : 'outlined'"
          size="small"
          class="mr-2 mb-2 font-weight-medium"
        >
          <v-icon start size="14">
            {{ branch.availableQuantity > 0 ? 'mdi-check-circle' : 'mdi-close-circle' }}
          </v-icon>
          {{ branch.availableQuantity }} di {{ getBranchName(branch.branchCode) }}
        </v-chip>
      </div>
    </v-card-text>

    <v-card-actions class="pa-4 pt-0">
      <v-btn
        block
        :color="hasStock ? 'blue-darken-1' : 'grey-darken-2'"
        variant="flat"
        class="text-none font-weight-medium"
        :disabled="!hasStock"
        @click="dialog = true"
      >
        <v-icon start>{{ hasStock ? 'mdi-cart-plus' : 'mdi-cart-off' }}</v-icon>
        {{ hasStock ? 'Pesan Sekarang' : 'Stok Habis' }}
      </v-btn>
    </v-card-actions>

    <OrderDialog
      v-model="dialog"
      :lens="lens"
      :inventory="inventory || []"
    />
  </v-card>
</template>