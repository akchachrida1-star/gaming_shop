import { api } from '../../../lib/axios'
import type { Category, CategoryPayload, CategoryTreeNode } from '../types/category.types'

export async function getCategoryTree(): Promise<CategoryTreeNode[]> {
  const { data } = await api.get<CategoryTreeNode[]>('/categories/tree')
  return data
}

export async function createCategory(payload: CategoryPayload): Promise<Category> {
  const { data } = await api.post<Category>('/categories', payload)
  return data
}

export async function updateCategory(id: number, payload: Partial<CategoryPayload>): Promise<Category> {
  const { data } = await api.patch<Category>(`/categories/${id}`, payload)
  return data
}

/** The API refuses (409) while the category has subcategories or products. */
export async function deleteCategory(id: number): Promise<void> {
  await api.delete(`/categories/${id}`)
}
