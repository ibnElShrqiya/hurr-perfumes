import React from 'react';
import { useStore } from '../../context/StoreContext';
import { ProductCard } from '../product/ProductCard';
import { Search, SlidersHorizontal } from 'lucide-react';

export const CatalogSection: React.FC = () => {
  const {
    products, activeCategory, setActiveCategory, searchQuery, setSearchQuery,
    selectedFamily, setSelectedFamily, sortBy, setSortBy,
  } = useStore();

  const visibleProducts = products.filter((product) => product.status !== 'draft');
  const filteredProducts = visibleProducts.filter((product) => {
    const matchCategory = activeCategory === 'all' || product.category === activeCategory;
    const matchFamily = selectedFamily === 'all' || product.scentFamily === selectedFamily;
    const query = searchQuery.trim().toLowerCase();
    const matchQuery = !query ||
      product.nameAr.toLowerCase().includes(query) ||
      product.tagline.toLowerCase().includes(query) ||
      product.description.toLowerCase().includes(query) ||
      product.notes.top.some((note) => note.toLowerCase().includes(query)) ||
      product.notes.heart.some((note) => note.toLowerCase().includes(query)) ||
      product.notes.base.some((note) => note.toLowerCase().includes(query));
    return matchCategory && matchFamily && matchQuery;
  });

  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortBy === 'price_asc') return a.price - b.price;
    if (sortBy === 'price_desc') return b.price - a.price;
    if (sortBy === 'rating') return b.rating - a.rating;
    return Number(Boolean(b.isBestseller)) - Number(Boolean(a.isBestseller));
  });

  return (
    <section id="catalog-section" dir="rtl" className="hurr-catalog mx-auto w-full max-w-[1080px] px-4 py-8 sm:px-6 sm:py-12">
      <div className="hurr-catalog__heading">
        <span className="hurr-catalog__eyebrow">اختيرت بعناية لتترك أثراً</span>
        <h2 className="hurr-ornate-heading"><span>اكتشف عطور حُرّ</span></h2>
        <p className="hurr-catalog__subtitle">جميع العطور في مكان واحد</p>
        <span className="hurr-catalog__count">{sortedProducts.length} {sortedProducts.length === 1 ? 'عطر' : 'عطور'}</span>
      </div>

      <div className="hurr-catalog__toolbar">
        <label className="hurr-catalog__search">
          <Search aria-hidden="true" />
          <input value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} placeholder="ابحث عن عطرك المفضل..." aria-label="ابحث عن عطر" />
          {searchQuery && <button type="button" onClick={() => setSearchQuery('')} aria-label="مسح البحث">×</button>}
        </label>
        <label className="hurr-catalog__sort">
          <SlidersHorizontal aria-hidden="true" />
          <select value={sortBy} onChange={(event) => setSortBy(event.target.value as typeof sortBy)} aria-label="ترتيب العطور">
            <option value="featured">الأكثر تميزاً</option>
            <option value="price_asc">السعر: الأقل أولاً</option>
            <option value="price_desc">السعر: الأعلى أولاً</option>
            <option value="rating">الأعلى تقييماً</option>
          </select>
        </label>
      </div>

      {searchQuery && <p className="hurr-catalog__search-note">نتائج البحث عن: «{searchQuery}»</p>}

      {sortedProducts.length === 0 ? (
        <div className="hurr-catalog__empty">
          <p>{visibleProducts.length === 0 ? 'تُجهّز مجموعة حُرّ للإطلاق' : 'لم نجد عطراً يطابق بحثك الحالي'}</p>
          <span>{visibleProducts.length === 0 ? 'ستظهر هنا المنتجات المعتمدة فور إضافتها.' : 'جرّب تغيير كلمات البحث أو عوامل التصفية.'}</span>
          {visibleProducts.length > 0 && <button type="button" onClick={() => { setActiveCategory('all'); setSelectedFamily('all'); setSearchQuery(''); }}>عرض جميع العطور</button>}
        </div>
      ) : (
        <div className="hurr-product-list">
          {sortedProducts.map((product) => <ProductCard key={product.id} product={product} />)}
        </div>
      )}
    </section>
  );
};
