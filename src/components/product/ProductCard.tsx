import React from 'react';
import { Product } from '../../types';
import { useStore } from '../../context/StoreContext';
import { BottleVisual } from '../common/BottleVisual';
import { ShoppingCart, Heart, Star, AlertCircle, ArrowLeft } from 'lucide-react';

interface ProductCardProps { product: Product; }

const categoryLabel: Record<string, string> = {
  men: 'عطر رجالي',
  women: 'عطر نسائي',
  unisex: 'عطر للجنسين',
  private_collection: 'مجموعة حُرّ',
  offers: 'عرض خاص',
};

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { addToCart, toggleWishlist, isInWishlist, setQuickViewProduct } = useStore();
  const inWishlist = isInWishlist(product.id);
  const isLowStock = product.stock > 0 && product.stock <= 5;
  const isOutOfStock = product.stock <= 0;
  const rating = Math.max(0, Math.min(5, Number(product.rating) || 0));

  return (
    <article className="hurr-product-row group" dir="rtl">
      <button
        type="button"
        onClick={() => setQuickViewProduct(product)}
        className="hurr-product-row__visual"
        aria-label={`عرض تفاصيل ${product.nameAr}`}
      >
        <span className="hurr-product-row__halo" aria-hidden="true" />
        <span className="hurr-product-row__bottle"><BottleVisual product={product} size="sm" className="!h-full !w-full" /></span>
        {product.discountPercentage ? (
          <span className="hurr-product-row__badge">خصم {product.discountPercentage}%</span>
        ) : product.isBestseller ? (
          <span className="hurr-product-row__badge">الأكثر مبيعاً</span>
        ) : product.isNew ? (
          <span className="hurr-product-row__badge">وصل حديثاً</span>
        ) : null}
      </button>

      <div className="hurr-product-row__body">
        <div className="hurr-product-row__topline">
          <span className="hurr-product-row__category">{categoryLabel[product.category] || product.scentFamilyAr}</span>
          <button
            type="button"
            onClick={() => toggleWishlist(product.id)}
            aria-label={inWishlist ? 'إزالة من المفضلة' : 'إضافة للمفضلة'}
            className={`hurr-product-row__wish ${inWishlist ? 'is-active' : ''}`}
          ><Heart aria-hidden="true" /></button>
        </div>

        <button type="button" onClick={() => setQuickViewProduct(product)} className="hurr-product-row__name">
          {product.nameAr}
        </button>
        <p className="hurr-product-row__tagline">{product.tagline}</p>
        <p className="hurr-product-row__description">{product.description}</p>

        <div className="hurr-product-row__rating" aria-label={`التقييم ${rating.toFixed(1)} من 5، ${product.reviewsCount || 0} تقييم`}>
          <span className="hurr-product-row__stars" aria-hidden="true">
            {Array.from({ length: 5 }, (_, index) => <Star key={index} className={index < Math.round(rating) ? 'is-filled' : ''} />)}
          </span>
          <span className="hurr-product-row__rating-value">{rating.toFixed(1)}</span>
          <span className="hurr-product-row__reviews">({product.reviewsCount || 0} تقييم)</span>
        </div>

        <div className="hurr-product-row__bottom">
          <div className="hurr-product-row__price-wrap">
            <span className="hurr-product-row__price">{product.price.toLocaleString('ar-EG')} <small>جنيه</small></span>
            {product.originalPrice && <del className="hurr-product-row__old-price">{product.originalPrice.toLocaleString('ar-EG')} جنيه</del>}
            {isLowStock && <span className="hurr-product-row__stock"><AlertCircle /> متبقي {product.stock} فقط</span>}
            {isOutOfStock && <span className="hurr-product-row__stock is-out">نفد مؤقتاً</span>}
          </div>
          <button
            type="button"
            onClick={() => addToCart(product, 1)}
            disabled={isOutOfStock}
            className="hurr-product-row__add"
          >
            <ShoppingCart aria-hidden="true" />
            {isOutOfStock ? 'غير متاح حالياً' : 'أضف إلى السلة'}
            {!isOutOfStock && <ArrowLeft aria-hidden="true" />}
          </button>
        </div>
      </div>
    </article>
  );
};
