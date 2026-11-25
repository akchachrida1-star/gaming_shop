import { useQuery } from '@tanstack/react-query'
import { getBrands } from '../api/brands.api'

export function useBrands() {
  return useQuery({
    queryKey: ['brands'],
    queryFn: getBrands,
    staleTime: 1000 * 60 * 10,
  })
}
