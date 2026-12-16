// src/lib/catalog.js
import { matchesVietnameseSearch, normalizeVietnamese } from './vietnamese.js';

/**
 * Extract string category ID whether product.category is an ObjectId string or populated object.
 */
export function getCategoryId(category) {
  if (!category) return '';
  if (typeof category === 'object' && category._id) {
    return String(category._id);
  }
  return String(category);
}

/**
 * Compute real pricing for a product without fabricating discounts.
 * A discount is active only when product.isFeatured is true, discountPercent > 0,
 * and discountEndTime (if set) has not expired.
 */
export function getProductPricing(product, now = Date.now()) {
  const originalPrice = Number(product?.price) || 0;
  const rawPercent = Number(product?.discountPercent) || 0;
  const clampedPercent = Math.min(100, Math.max(0, rawPercent));

  let isExpired = false;
  let discountEndTime = null;
  if (product?.discountEndTime) {
    const parsed = new Date(product.discountEndTime);
    if (!Number.isNaN(parsed.getTime())) {
      discountEndTime = parsed;
      isExpired = parsed.getTime() <= now;
    }
  }

  const hasDiscount =
    Boolean(product?.isFeatured) && clampedPercent > 0 && !isExpired;
  const finalPrice = hasDiscount
    ? Math.round(originalPrice * (1 - clampedPercent / 100))
    : originalPrice;

  return {
    hasDiscount,
    discountPercent: hasDiscount ? clampedPercent : 0,
    originalPrice,
    finalPrice,
    discountEndTime: hasDiscount ? discountEndTime : null,
  };
}

/**
 * Format Vietnamese Dong price consistently.
 */
export function formatVnd(amount) {
  const numeric = Number(amount) || 0;
  return `${Math.round(numeric).toLocaleString('vi-VN')}₫`;
}

/**
 * Attach accurate product counts to category list.
 */
export function attachCategoryCounts(categories = [], products = []) {
  const counts = new Map();
  for (const product of products) {
    const cid = getCategoryId(product?.category);
    if (!cid) continue;
    counts.set(cid, (counts.get(cid) || 0) + 1);
  }

  return categories.map((cat) => ({
    ...cat,
    productCount: counts.get(String(cat._id)) || 0,
  }));
}

/**
 * Filter and sort products with Vietnamese accent-insensitive search (including đ/Đ).
 */
export function filterProducts(
  products = [],
  {
    categoryId = null,
    query = '',
    onlyDiscounted = false,
    sortBy = 'default',
    categoryMap = null,
    now = Date.now(),
  } = {},
) {
  let result = Array.isArray(products) ? [...products] : [];

  if (categoryId) {
    const targetId = String(categoryId);
    result = result.filter((p) => getCategoryId(p.category) === targetId);
  }

  if (onlyDiscounted) {
    result = result.filter((p) => getProductPricing(p, now).hasDiscount);
  }

  if (query && String(query).trim()) {
    result = result.filter((p) => {
      const catId = getCategoryId(p.category);
      const catName =
        categoryMap && catId ? categoryMap.get(catId) || '' : p.categoryName || '';
      const searchable = [p.name, p.unit, catName, p.description]
        .filter(Boolean)
        .join(' ');
      return matchesVietnameseSearch(searchable, query);
    });
  }

  switch (sortBy) {
    case 'name-asc':
      result.sort((a, b) => (a.name || '').localeCompare(b.name || '', 'vi'));
      break;
    case 'price-asc':
      result.sort(
        (a, b) =>
          getProductPricing(a, now).finalPrice -
          getProductPricing(b, now).finalPrice,
      );
      break;
    case 'price-desc':
      result.sort(
        (a, b) =>
          getProductPricing(b, now).finalPrice -
          getProductPricing(a, now).finalPrice,
      );
      break;
    default:
      break;
  }

  return result;
}

/**
 * Determine trustworthy image URL (rejects placeholder/random remote picsum links).
 */
export function getTrustedImageUrl(imageUrl) {
  if (typeof imageUrl !== 'string') return null;
  const trimmed = imageUrl.trim();
  if (!trimmed) return null;
  if (/picsum\.photos/i.test(trimmed)) return null;
  return trimmed;
}

/**
 * Map a category name or product name to a local visual motif & palette key.
 */
export function getVisualMotif(label = '') {
  const norm = normalizeVietnamese(label);

  if (/(rau|cu|la|nam|ca chua|cai|hanh|toi|khoai|ot|salad|bi|muop)/.test(norm)) {
    return {
      key: 'greens',
      accentBg: 'from-[#E8F2E8] to-[#D8E9DA] dark:from-[#1B3124] dark:to-[#13251B]',
      badgeText: 'Rau củ tươi',
      stroke: '#1F5137',
      fill: '#4E8F64',
      highlight: '#D95D22',
    };
  }
  if (/(trai cay|hoa qua|cam|tao|xoai|dua|chuoi|buoi|nho|dau tay|oi|chanh)/.test(norm)) {
    return {
      key: 'fruit',
      accentBg: 'from-[#FDF0E3] to-[#F7DEC7] dark:from-[#322218] dark:to-[#241911]',
      badgeText: 'Trái cây tuyển chọn',
      stroke: '#B54516',
      fill: '#E57A3C',
      highlight: '#2A6344',
    };
  }
  if (/(thit|ca|hai san|tom|muc|ga|heo|bo|trung)/.test(norm)) {
    return {
      key: 'protein',
      accentBg: 'from-[#F9EBE7] to-[#F0D9D2] dark:from-[#2F1D1B] dark:to-[#221412]',
      badgeText: 'Tươi sống mỗi ngày',
      stroke: '#8D3A2A',
      fill: '#D16A52',
      highlight: '#2A6344',
    };
  }
  if (/(sua|bo|pho mai|yaourt|sua chua|do uong|tra|ca phe)/.test(norm)) {
    return {
      key: 'dairy',
      accentBg: 'from-[#F5F1E4] to-[#EAE2CD] dark:from-[#26251C] dark:to-[#1C1B15]',
      badgeText: 'Sữa & Đồ uống',
      stroke: '#4B5E4E',
      fill: '#8FA88B',
      highlight: '#D95D22',
    };
  }
  if (/(do kho|gao|dau|gia vi|duong|muoi|nuoc mam|mi|bun|pho|hat|ngu coc|banh)/.test(norm)) {
    return {
      key: 'pantry',
      accentBg: 'from-[#F7EFE0] to-[#ECDEC2] dark:from-[#2E271A] dark:to-[#211C13]',
      badgeText: 'Đồ khô & Gia vị',
      stroke: '#8A5A20',
      fill: '#D19A4A',
      highlight: '#1F5137',
    };
  }

  return {
    key: 'basket',
    accentBg: 'from-[#EFF2E8] to-[#E1E8D5] dark:from-[#1D2D23] dark:to-[#15221A]',
    badgeText: 'Nông sản GroMind',
    stroke: '#1F5137',
    fill: '#5D8E6D',
    highlight: '#D95D22',
  };
}
