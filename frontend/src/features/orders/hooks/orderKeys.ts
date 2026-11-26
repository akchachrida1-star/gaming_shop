export const orderKeys = {
  all: ['orders'] as const,
  lists: () => [...orderKeys.all, 'list'] as const,
  list: (skip: number, limit: number) => [...orderKeys.lists(), { skip, limit }] as const,
  details: () => [...orderKeys.all, 'detail'] as const,
  detail: (id: number) => [...orderKeys.details(), id] as const,
  // admin views: under `all`, so any order change refreshes customer and admin screens alike
  adminLists: () => [...orderKeys.all, 'admin-list'] as const,
  adminList: (params: object) => [...orderKeys.adminLists(), params] as const,
  adminDetail: (id: number) => [...orderKeys.all, 'admin-detail', id] as const,
}
