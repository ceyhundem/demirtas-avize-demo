import { useCallback, useEffect, useState } from 'react';
import { AdminSessionUser, AdminUserRecord } from './types/auth';
import { Category, Locale, Product } from './types/catalog';
import { catalogRepository } from './services/catalogRepository';
import { authRepository } from './services/authRepository';
import { getEffectiveMetaTitle } from './utils/catalogLogic';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { HomePage } from './components/HomePage';
import { CollectionPage } from './components/CollectionPage';
import { ProductDetailPage } from './components/ProductDetailPage';
import { AboutPage, ContactPage, ProjectsPage } from './components/EditorialPages';
import { AdminPanel } from './components/AdminPanel';
import { AdminLoginScreen } from './components/admin/AdminLoginScreen';

function normalizePath(pathname: string): string {
  if (!pathname || pathname === '/') return '/';
  return pathname.endsWith('/') ? pathname.slice(0, -1) : pathname;
}

function isAdminRoute(path: string): boolean {
  return (
    path === '/admin' ||
    path.startsWith('/admin/') ||
    path === '/demirtas' ||
    path.startsWith('/demirtas/')
  );
}

export default function App() {
  const [currentPath, setCurrentPath] = useState<string>(() =>
    normalizePath(window.location.pathname)
  );
  const [locale, setLocale] = useState<Locale>(() => catalogRepository.loadLocale());
  const [categories, setCategories] = useState<Category[]>(
    () => catalogRepository.load().categories
  );
  const [products, setProducts] = useState<Product[]>(
    () => catalogRepository.load().products
  );
  const [users, setUsers] = useState<AdminUserRecord[]>(() =>
    authRepository.loadUsers()
  );
  // Active session held strictly in React memory (never persisted as raw secret tokens)
  const [sessionUser, setSessionUser] = useState<AdminSessionUser | null>(null);

  // Sync browser back/forward history
  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(normalizePath(window.location.pathname));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = useCallback((targetPath: string) => {
    const normalized = normalizePath(targetPath);
    if (window.location.pathname !== normalized) {
      window.history.pushState({}, '', normalized);
    }
    setCurrentPath(normalized);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const handleLocaleChange = useCallback((nextLocale: Locale) => {
    setLocale(nextLocale);
    catalogRepository.saveLocale(nextLocale);
    document.documentElement.lang = nextLocale;
  }, []);

  const handleSaveCategories = useCallback(
    (nextCategories: Category[]) => {
      setCategories(nextCategories);
      catalogRepository.save({ categories: nextCategories, products });
    },
    [products]
  );

  const handleSaveProducts = useCallback(
    (nextProducts: Product[]) => {
      setProducts(nextProducts);
      catalogRepository.save({ categories, products: nextProducts });
    },
    [categories]
  );

  const handleSaveUsers = useCallback(
    (nextUsers: AdminUserRecord[]) => {
      setUsers(nextUsers);
      authRepository.saveUsers(nextUsers);
      // Sync live session if current user's role or permissions changed
      setSessionUser((prev) => {
        if (!prev) return null;
        const updated = nextUsers.find((u) => u.id === prev.id);
        if (!updated) return null;
        const { passwordDigest: _ignored, ...safeUser } = updated;
        return { ...safeUser, permissions: { ...safeUser.permissions } };
      });
    },
    []
  );

  const handleResetDefaults = useCallback(() => {
    const fresh = catalogRepository.reset();
    setCategories(fresh.categories);
    setProducts(fresh.products);
  }, []);

  const handleLogout = useCallback(() => {
    setSessionUser(null);
  }, []);

  // Resolve active route
  const isAdmin = isAdminRoute(currentPath);
  const categoryMatch = currentPath.match(/^\/(?:koleksiyon|urunler)\/([^/]+)$/);
  const productMatch = currentPath.match(/^\/urun\/([^/]+)$/);

  const activeCategorySlug = categoryMatch ? decodeURIComponent(categoryMatch[1]) : null;
  const activeProductSlug = productMatch ? decodeURIComponent(productMatch[1]) : null;

  const activeCategory = activeCategorySlug
    ? categories.find((c) => c.seo.slug === activeCategorySlug)
    : undefined;
  const activeProduct = activeProductSlug
    ? products.find((p) => p.seo.slug === activeProductSlug)
    : undefined;

  // Dynamic SEO title & meta description updates
  useEffect(() => {
    document.documentElement.lang = isAdmin ? 'tr' : locale;
    let title = 'Demirtaş Aydınlatma | Mimari Aydınlatma Showroom & Katalog Samsun';
    let desc =
      'Demirtaş Aydınlatma — Samsun İlkadım mimari aydınlatma galerisi. Avize, aplik, lambader, abajur, galeri boşluğu ve teknik aydınlatma koleksiyonları.';

    if (isAdmin) {
      title = sessionUser
        ? 'Yönetim Paneli | Demirtaş Aydınlatma Samsun'
        : 'Yönetim Girişi | Demirtaş Aydınlatma Samsun';
    } else if (activeProduct) {
      title =
        locale === 'tr'
          ? getEffectiveMetaTitle(activeProduct.seo.metaTitle, activeProduct.name.tr)
          : getEffectiveMetaTitle('', activeProduct.name.en);
      if (activeProduct.seo.metaDescription) desc = activeProduct.seo.metaDescription;
    } else if (activeCategory) {
      title =
        locale === 'tr'
          ? getEffectiveMetaTitle(activeCategory.seo.metaTitle, activeCategory.name.tr)
          : getEffectiveMetaTitle('', activeCategory.name.en);
      if (activeCategory.seo.metaDescription) desc = activeCategory.seo.metaDescription;
    } else if (currentPath === '/koleksiyon' || currentPath === '/urunler') {
      title =
        locale === 'tr'
          ? 'Koleksiyonlar | Demirtaş Aydınlatma Samsun'
          : 'Collections | Demirtaş Aydınlatma Samsun';
    } else if (currentPath === '/projeler') {
      title =
        locale === 'tr'
          ? 'Proje & Mimari Çözümler | Demirtaş Aydınlatma Samsun'
          : 'Projects & Architectural Solutions | Demirtaş Aydınlatma Samsun';
    } else if (currentPath === '/hakkimizda') {
      title =
        locale === 'tr'
          ? 'Hakkımızda | Demirtaş Aydınlatma Samsun'
          : 'About | Demirtaş Aydınlatma Samsun';
    } else if (currentPath === '/iletisim') {
      title =
        locale === 'tr'
          ? 'İletişim | Demirtaş Aydınlatma Samsun'
          : 'Contact | Demirtaş Aydınlatma Samsun';
    }

    document.title = title;
    const metaDescEl = document.querySelector('meta[name="description"]');
    if (metaDescEl) {
      metaDescEl.setAttribute('content', desc);
    }
  }, [activeCategory, activeProduct, currentPath, isAdmin, locale, sessionUser]);

  if (isAdmin) {
    if (!sessionUser) {
      return (
        <AdminLoginScreen
          users={users}
          onAuthenticated={setSessionUser}
          onNavigateHome={() => navigate('/')}
        />
      );
    }

    return (
      <AdminPanel
        currentUser={sessionUser}
        users={users}
        categories={categories}
        products={products}
        onSaveUsers={handleSaveUsers}
        onSaveCategories={handleSaveCategories}
        onSaveProducts={handleSaveProducts}
        onResetDefaults={handleResetDefaults}
        onLogout={handleLogout}
        onNavigate={navigate}
      />
    );
  }

  let pageContent = (
    <HomePage categories={categories} locale={locale} onNavigate={navigate} />
  );

  if (currentPath === '/koleksiyon' || currentPath === '/urunler' || categoryMatch) {
    pageContent = (
      <CollectionPage
        categories={categories}
        products={products}
        activeCategorySlug={activeCategorySlug}
        locale={locale}
        onNavigate={navigate}
      />
    );
  } else if (productMatch) {
    pageContent = (
      <ProductDetailPage
        product={activeProduct}
        categories={categories}
        allProducts={products}
        locale={locale}
        onNavigate={navigate}
      />
    );
  } else if (currentPath === '/projeler') {
    pageContent = <ProjectsPage locale={locale} onNavigate={navigate} />;
  } else if (currentPath === '/hakkimizda') {
    pageContent = <AboutPage locale={locale} onNavigate={navigate} />;
  } else if (currentPath === '/iletisim') {
    pageContent = <ContactPage locale={locale} onNavigate={navigate} />;
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#161616]">
      <Header
        currentPath={currentPath}
        locale={locale}
        onLocaleChange={handleLocaleChange}
        onNavigate={navigate}
      />
      <main className="flex-1">{pageContent}</main>
      <Footer locale={locale} onNavigate={navigate} />
    </div>
  );
}
