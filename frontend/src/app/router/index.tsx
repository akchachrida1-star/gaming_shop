import { Navigate, Route, Routes } from 'react-router-dom'
import { AdminLayout } from '../../features/admin/components/AdminLayout'
import { MainLayout } from '../../components/layout/MainLayout'
import { AdminBrandsPage } from '../../pages/AdminBrandsPage'
import { AdminCategoriesPage } from '../../pages/AdminCategoriesPage'
import { AdminDashboardPage } from '../../pages/AdminDashboardPage'
import { AdminInventoryPage } from '../../pages/AdminInventoryPage'
import { AdminOrderDetailsPage } from '../../pages/AdminOrderDetailsPage'
import { AdminOrdersPage } from '../../pages/AdminOrdersPage'
import { AdminPlatformsPage } from '../../pages/AdminPlatformsPage'
import { AdminUsersPage } from '../../pages/AdminUsersPage'
import { AdminProductFormPage } from '../../pages/AdminProductFormPage'
import { AdminProductsPage } from '../../pages/AdminProductsPage'
import { CartPage } from '../../pages/CartPage'
import { CheckoutPage } from '../../pages/CheckoutPage'
import { HomePage } from '../../pages/HomePage'
import { LoginPage } from '../../pages/LoginPage'
import { NotFoundPage } from '../../pages/NotFoundPage'
import { OrderDetailsPage } from '../../pages/OrderDetailsPage'
import { OrderSuccessPage } from '../../pages/OrderSuccessPage'
import { OrdersPage } from '../../pages/OrdersPage'
import { ProductDetailsPage } from '../../pages/ProductDetailsPage'
import { ProductsPage } from '../../pages/ProductsPage'
import { ProfilePage } from '../../pages/ProfilePage'
import { RegisterPage } from '../../pages/RegisterPage'
import { TrackOrderPage } from '../../pages/TrackOrderPage'
import { ProtectedRoute } from './ProtectedRoute'

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route index element={<HomePage />} />
        <Route path="products" element={<ProductsPage />} />
        <Route path="products/:productId" element={<ProductDetailsPage />} />
        <Route path="cart" element={<CartPage />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="register" element={<RegisterPage />} />

        <Route path="checkout" element={<CheckoutPage />} />
        <Route path="order-success" element={<OrderSuccessPage />} />
        <Route path="track" element={<TrackOrderPage />} />

        {/* Logged-in pages */}
        <Route element={<ProtectedRoute />}>
          <Route path="profile" element={<ProfilePage />} />
          <Route path="orders" element={<OrdersPage />} />
          <Route path="orders/:orderId" element={<OrderDetailsPage />} />
        </Route>

        {/* Admin only (the API checks the role too: this guard is just the friendly side) */}
        <Route element={<ProtectedRoute requireAdmin />}>
          <Route path="admin" element={<AdminLayout />}>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<AdminDashboardPage />} />
            <Route path="orders" element={<AdminOrdersPage />} />
            <Route path="orders/:orderId" element={<AdminOrderDetailsPage />} />
            <Route path="products" element={<AdminProductsPage />} />
            <Route path="products/new" element={<AdminProductFormPage />} />
            <Route path="products/:productId" element={<AdminProductFormPage />} />
            <Route path="inventory" element={<AdminInventoryPage />} />
            <Route path="categories" element={<AdminCategoriesPage />} />
            <Route path="brands" element={<AdminBrandsPage />} />
            <Route path="platforms" element={<AdminPlatformsPage />} />
            <Route path="users" element={<AdminUsersPage />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
