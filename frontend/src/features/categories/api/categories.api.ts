import { api } from '../../../lib/axios'
import type { CategoryTreeNode } from '../types/category.types'

export async function getCategoryTree(): Promise<CategoryTreeNode[]> {
  const { data } = await api.get<CategoryTreeNode[]>('/categories/tree')
  return data
}
