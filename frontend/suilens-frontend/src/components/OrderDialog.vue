<script setup lang="ts">
import { ref, computed } from 'vue'
import { Lens } from '@/composables/useLenses'
import { BranchStock } from '@/composables/useInventory'
import { useCreateOrder } from '@/composables/useOrders'

const props = defineProps<{
  modelValue: boolean
  lens: Lens
  inventory: BranchStock[]
}>()

const emit = defineEmits(['update:modelValue'])

const selectedBranch = ref('')
const customerName = ref('')
const customerEmail = ref('')
const startDate = ref('')
const endDate = ref('')
const errorMessage = ref('')

const { mutateAsync, isPending } = useCreateOrder()

const availableBranches = computed(() =>
  props.inventory.filter(b => b.availableQuantity > 0)
)

const getBranchName = (code: string) => {
  const branches: Record<string, string> = {
    'KB-JKT-S': 'Kebayoran Baru',
    'KB-JKT-E': 'Jatinegara',
    'KB-JKT-N': 'Kelapa Gading'
  }
  return branches[code] || code
}

async function submit() {
  errorMessage.value = ''
  try {
    await mutateAsync({
      customerName: customerName.value,
      customerEmail: customerEmail.value,
      lensId: props.lens.id,
      branchCode: selectedBranch.value,
      startDate: startDate.value,
      endDate: endDate.value,
    })
    
    // Bersihkan form setelah sukses
    customerName.value = ''
    customerEmail.value = ''
    selectedBranch.value = ''
    startDate.value = ''
    endDate.value = ''
    
    emit('update:modelValue', false)
  } catch (err: any) {
    errorMessage.value = err.message
  }
}
</script>

<template>
  <v-dialog :model-value="modelValue" max-width="500" persistent theme="dark">
    <v-card rounded="lg" class="bg-grey-darken-4">
      <v-card-title class="d-flex align-center pa-4 pb-2 text-white">
        <span class="text-h6 font-weight-medium">Pesan {{ lens.modelName }}</span>
      </v-card-title>

      <v-card-text class="pt-4">
        <v-alert
          v-if="errorMessage"
          type="error"
          variant="tonal"
          class="mb-4"
          closable
          @click:close="errorMessage = ''"
        >
          {{ errorMessage }}
        </v-alert>

        <v-form @submit.prevent="submit">
          <v-text-field 
            v-model="customerName" 
            label="Nama Lengkap" 
            variant="outlined"
            density="comfortable"
            bg-color="grey-darken-4"
          />
          <v-text-field 
            v-model="customerEmail" 
            label="Email" 
            type="email"
            variant="outlined"
            density="comfortable"
            bg-color="grey-darken-4"
          />
          
          <v-row>
            <v-col cols="6">
              <v-text-field 
                v-model="startDate" 
                type="date" 
                label="Start Date" 
                variant="outlined"
                density="comfortable"
                bg-color="grey-darken-4"
              />
            </v-col>
            <v-col cols="6">
              <v-text-field 
                v-model="endDate" 
                type="date" 
                label="End Date" 
                variant="outlined"
                density="comfortable"
                bg-color="grey-darken-4"
              />
            </v-col>
          </v-row>

          <v-select
            v-model="selectedBranch"
            :items="availableBranches"
            :item-title="(item) => `${getBranchName(item.branchCode)} (${item.availableQuantity} unit)`"
            item-value="branchCode"
            label="Pilih Cabang"
            variant="outlined"
            density="comfortable"
            bg-color="grey-darken-4"
          />
        </v-form>
      </v-card-text>

      <v-divider class="border-opacity-25"></v-divider>

      <v-card-actions class="pa-4">
        <v-spacer />
        <v-btn 
          variant="text" 
          color="grey-lighten-1"
          class="text-none"
          @click="emit('update:modelValue', false)"
        >
          Batal
        </v-btn>
        <v-btn
          color="blue-darken-1"
          variant="flat"
          class="text-none px-6 font-weight-medium"
          :loading="isPending"
          :disabled="!selectedBranch || !customerName || !startDate || !endDate"
          @click="submit"
        >
          Konfirmasi
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>