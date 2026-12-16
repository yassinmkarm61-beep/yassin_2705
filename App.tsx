/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import React, { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AdminAuthGuard } from './components/AdminAuthGuard';
import { AdminLayout } from './components/AdminLayout';
import { StoreLayout } from './components/StoreLayout';
import { AdminAuthProvider } from './context/AdminAuthContext';
import { StoreProvider, useStore } from './context/StoreContext';
import { AccountPage } from './pages/AccountPage';
import { AuthPage } from './pages/AuthPage';
import { CartPage } from './pages/CartPage';
import { CatalogPage } from './pages/CatalogPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { HomePage } from './pages/HomePage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { AdminCategoriesPage } from './pages/admin/AdminCategoriesPage';
import { AdminContentPage } from './pages/admin/AdminContentPage';
import { AdminCustomersPage } from './pages/admin/AdminCustomersPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminDiscountsPage } from './pages/admin/AdminDiscountsPage';
import { AdminOrdersPage } from './pages/admin/AdminOrdersPage';
import { AdminProductFormPage } from './pages/admin/AdminProductFormPage';
import { AdminProductsPage } from './pages/admin/AdminProductsPage';
import { AdminSettingsPage } from './pages/admin/AdminSettingsPage';

const RouteEffects: React.FC = () => {
  const location = useLocation();
  const { settings, products } = useStore();

  useEffect(() => {
    if (location.hash) {
      const targetId = location.hash.replace('#', '');
      window.setTimeout(() => {
        document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      window.scrollTo({ top: 0 });
    }
  }, [location.pathname, location.search, location.hash]);

  useEffect(() => {
    const storeName = settings.storeName || 'سامی و تک';
    let nextTitle = settings.seoHomeTitle || `${storeName} | فروشگاه لوازم الکتریکی مدرن`;
    let nextDescription = settings.seoMetaDescription;

    if (location.pathname.startsWith('/product')) {
      const idParam = location.pathname.split('/')[2];
      const product = products.find((p) => p.id === idParam || p.slug === idParam) || products[0];
      if (product) {
        nextTitle = product.seoTitle || `${product.name} | ${storeName}`;
        if (product.metaDesc) {
          nextDescription = product.metaDesc;
        }
      }
    } else if (location.pathname === '/catalog') {
      nextTitle = `کاتالوگ محصولات | ${storeName}`;
    } else if (location.pathname === '/cart') {
      nextTitle = `سبد خرید | ${storeName}`;
    } else if (location.pathname === '/checkout') {
      nextTitle = `تکمیل سفارش | ${storeName}`;
    } else if (location.pathname === '/account') {
      nextTitle = `حساب کاربری | ${storeName}`;
    } else if (location.pathname === '/auth') {
      nextTitle = `ورود و ثبت نام | ${storeName}`;
    } else if (location.pathname.startsWith('/admin')) {
      nextTitle = `پنل مدیریت | ${storeName}`;
    }

    document.title = nextTitle;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc && nextDescription) {
      metaDesc.setAttribute('content', nextDescription);
    }
  }, [
    location.pathname,
    products,
    settings.seoHomeTitle,
    settings.seoMetaDescription,
    settings.storeName,
  ]);

  return null;
};

const AppShell: React.FC = () => {
  const { toastMessage } = useStore();

  return (
    <>
      <RouteEffects />
      <Routes>
        {/* Storefront Routes */}
        <Route element={<StoreLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/catalog" element={<CatalogPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/product" element={<ProductDetailPage />} />
          <Route path="/product/:id" element={<ProductDetailPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/account" element={<AccountPage />} />
        </Route>

        {/* Standalone Phone Auth Screen */}
        <Route path="/auth" element={<AuthPage />} />

        {/* Protected Admin Section */}
        <Route path="/admin" element={<AdminAuthGuard />}>
          <Route element={<AdminLayout />}>
            <Route index element={<AdminDashboardPage />} />
            <Route path="products" element={<AdminProductsPage />} />
            <Route path="products/new" element={<AdminProductFormPage />} />
            <Route path="products/:id" element={<AdminProductFormPage />} />
            <Route path="categories" element={<AdminCategoriesPage />} />
            <Route path="orders" element={<AdminOrdersPage />} />
            <Route path="customers" element={<AdminCustomersPage />} />
            <Route path="discounts" element={<AdminDiscountsPage />} />
            <Route path="content" element={<AdminContentPage />} />
            <Route path="settings" element={<AdminSettingsPage defaultTab="general" />} />
            <Route path="seo" element={<AdminSettingsPage defaultTab="seo" />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 end-6 z-50 max-w-sm bg-surface-container-high border border-primary/50 text-on-surface px-gutter-lg py-3 rounded-lg shadow-xl flex items-center gap-gutter-sm font-label text-label-md"
        >
          <span className="material-symbols-outlined text-success text-title-md" aria-hidden="true">
            check_circle
          </span>
          <span>{toastMessage}</span>
        </div>
      )}
    </>
  );
};

export default function App() {
  return (
    <BrowserRouter>
      <AdminAuthProvider>
        <StoreProvider>
          <AppShell />
        </StoreProvider>
      </AdminAuthProvider>
    </BrowserRouter>
  );
}
