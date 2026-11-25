export interface Category {
  id: number
  name: string
  description: string | null
  parent_id: number | null
}

export interface CategoryTreeNode extends Category {
  children: CategoryTreeNode[]
}
