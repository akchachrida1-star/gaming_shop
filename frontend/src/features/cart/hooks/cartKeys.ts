export const cartKeys = {
  all: ['cart'] as const,
  server: () => [...cartKeys.all, 'server'] as const,
  merge: (userId: number) => [...cartKeys.all, 'merge', userId] as const,
}
