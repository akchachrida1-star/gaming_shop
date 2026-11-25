import { useQuery } from '@tanstack/react-query'
import { getCategoryTree } from '../api/categories.api'

export function useCategoryTree() {
  return useQuery({
    queryKey: ['categories', 'tree'],
    queryFn: getCategoryTree,
    staleTime: 1000 * 60 * 10, // categories rarely change
  })
}
