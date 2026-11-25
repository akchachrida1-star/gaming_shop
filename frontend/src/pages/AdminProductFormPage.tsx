import { Link, useNavigate, useParams } from 'react-router-dom'
import { ErrorMessage } from '../components/ui/ErrorMessage'
import { PageLoader } from '../components/ui/Spinner'
import { useBrands } from '../features/brands/hooks/useBrands'
import { useCategoryTree } from '../features/categories/hooks/useCategories'
import { flattenCategoryTree } from '../features/categories/utils'
import {
  EMPTY_PRODUCT_FORM,
  productToForm,
  toProductPayload,
  type ProductFormValues,
} from '../features/admin/products/adminForm'
import { GameDetailForm } from '../features/admin/products/components/GameDetailForm'
import { ProductForm } from '../features/admin/products/components/ProductForm'
import { ProductImagesManager } from '../features/admin/products/components/ProductImagesManager'
import { useAdminProduct } from '../features/admin/products/hooks/useAdminProducts'
import { useCreateProduct, useUpdateProduct } from '../features/admin/products/hooks/useProductMutations'
import { getErrorMessage } from '../lib/utils'

/** /admin/products/new creates; /admin/products/:productId edits (+ images and game details). */
export function AdminProductFormPage() {
  const { productId } = useParams()
  const id = productId ? Number(productId) : undefined
  const navigate = useNavigate()

  const { data: tree = [], isPending: loadingTree } = useCategoryTree()
  const { data: brands = [], isPending: loadingBrands } = useBrands()
  const product = useAdminProduct(id)
  const create = useCreateProduct()
  const update = useUpdateProduct()
  const categories = flattenCategoryTree(tree)

  function handleSubmit(values: ProductFormValues) {
    const payload = toProductPayload(values)
    if (id === undefined) {
      // after creating, open the edit page: that is where images and game details are added
      create.mutate(payload, { onSuccess: (created) => navigate(`/admin/products/${created.id}`, { replace: true }) })
    } else {
      update.mutate({ id, payload })
    }
  }

  const back = (
    <Link to="/admin/products" className="text-sm font-medium text-primary-hover hover:underline">
      ← Products
    </Link>
  )

  if (loadingTree || loadingBrands || (id !== undefined && product.isPending)) {
    return <PageLoader />
  }
  if (id !== undefined && product.isError) {
    return (
      <div className="space-y-4">
        {back}
        <ErrorMessage message={getErrorMessage(product.error)} />
      </div>
    )
  }

  const mutation = id === undefined ? create : update
  const current = product.data

  return (
    <div className="max-w-3xl space-y-6">
      {back}
      <h1 className="text-3xl font-bold">{current ? current.name : 'New product'}</h1>

      {mutation.isError && <ErrorMessage message={getErrorMessage(mutation.error)} />}
      {update.isSuccess && !update.isPending && id !== undefined && (
        <p role="status" className="rounded-lg bg-success-soft px-4 py-2 text-sm text-success-text">
          Product saved.
        </p>
      )}

      {/* key: when the saved product changes, the form restarts from the stored values */}
      <ProductForm
        key={current ? `${current.id}-${current.updated_at}` : 'new'}
        initialValues={current ? productToForm(current) : EMPTY_PRODUCT_FORM}
        categories={categories}
        brands={brands}
        submitLabel={current ? 'Save changes' : 'Create product'}
        submitting={mutation.isPending}
        onSubmit={handleSubmit}
      />

      {current ? (
        <>
          <ProductImagesManager productId={current.id} images={current.images} />
          <GameDetailForm
            key={current.game_detail ? `g-${current.game_detail.id}` : 'g-none'}
            productId={current.id}
            game={current.game_detail}
          />
        </>
      ) : (
        <p className="text-sm text-text-secondary">
          Save the product first: images and game details are added right after.
        </p>
      )}
    </div>
  )
}
