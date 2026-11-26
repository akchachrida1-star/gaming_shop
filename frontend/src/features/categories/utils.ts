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

/** Ids of a category and everything below it (a category cannot become its own descendant's child). */
export function collectBranchIds(nodes: CategoryTreeNode[], id: number): number[] {
  for (const node of nodes) {
    if (node.id === id) return [node.id, ...node.children.flatMap((child) => collectAll(child))]
    const found = collectBranchIds(node.children, id)
    if (found.length > 0) return found
  }
  return []
}

function collectAll(node: CategoryTreeNode): number[] {
  return [node.id, ...node.children.flatMap(collectAll)]
}
