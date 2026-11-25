import { useQuery } from '@tanstack/react-query'
import { getPlatforms } from '../api/platforms.api'

export function usePlatforms() {
  return useQuery({
    queryKey: ['platforms'],
    queryFn: getPlatforms,
    staleTime: 1000 * 60 * 10,
  })
}
