import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { getUsers, updateUser, type UserAdminPatch } from '../api/users.admin.api'

export function useAdminUsers(skip: number, limit: number) {
  return useQuery({
    queryKey: ['admin', 'users', { skip, limit }],
    queryFn: () => getUsers({ skip, limit }),
    placeholderData: keepPreviousData,
  })
}

export function useUpdateUser() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, patch }: { id: number; patch: UserAdminPatch }) => updateUser(id, patch),
    // the list and the dashboard's account count
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin'] }),
  })
}
