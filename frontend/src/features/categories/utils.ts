import type { CategoryTreeNode } from './types/category.types'

export interface FlatCategory {
  id: number
  name: string
  depth: number
}

/** Tree -> ordered flat list, e.g. for an indented <select>. */
export function flattenCategoryTree(nodes: CategoryTreeNode[], depth = 0): FlatCategory[] {
  return nodes.flatMap((node) => [
    { id: node.id, name: node.name, depth },
    ...flattenCategoryTree(node.children, depth + 1),
  ])
}
