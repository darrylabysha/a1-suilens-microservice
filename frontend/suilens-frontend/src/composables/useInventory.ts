import { useQuery } from '@tanstack/vue-query'

const API_BASE =
  import.meta.env.VITE_INVENTORY_API || 'http://localhost:3004'

export interface BranchStock {
  branchCode: string
  availableQuantity: number
}

export function useInventory(lensId: string) {
  return useQuery<BranchStock[]>({
    queryKey: ['inventory', lensId],
    queryFn: async () => {
      const res = await fetch(
        `${API_BASE}/api/inventory/lenses/${lensId}`
      )
      if (!res.ok) throw new Error('Failed to fetch inventory')
      return res.json()
    },
    enabled: !!lensId,
  })
}