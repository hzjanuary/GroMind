// Original, brand-neutral ImageGen photography for the synthetic catalogue only.
// Slots refer to the untouched four-shot image (left-to-right, top-to-bottom).
const photosByProduct = new Map([
  ['demo-prod-1', { name: 'Cải bó xôi Đà Lạt', set: 'produce', slot: 0 }],
  ['demo-prod-2', { name: 'Cà chua bi đỏ chín cây', set: 'produce', slot: 1 }],
  ['demo-prod-3', { name: 'Đậu phụ non làng Mơ', set: 'pantry', slot: 0 }],
  ['demo-prod-4', { name: 'Đường phèn vàng Quảng Ngãi', set: 'pantry', slot: 1 }],
  ['demo-prod-5', { name: 'Dưa hấu đỏ không hạt', set: 'produce', slot: 2 }],
  ['demo-prod-6', { name: 'Cam sành Vĩnh Long', set: 'produce', slot: 3 }],
  ['demo-prod-7', { name: 'Thịt ba chỉ heo tươi', set: 'pantry', slot: 2 }],
  ['demo-prod-8', { name: 'Trứng gà ta thả vườn', set: 'pantry', slot: 3 }],
  ['demo-prod-9', { name: 'Gạo thơm ST25 Sóc Trăng', set: 'staples', slot: 0 }],
  ['demo-prod-10', { name: 'Sữa tươi thanh trùng không đường', set: 'staples', slot: 1 }],
  ['demo-prod-11', { name: 'Đậu cô ve hữu cơ', set: 'staples', slot: 2 }],
  ['demo-prod-12', { name: 'Sữa chua nếp cẩm thủ công', set: 'staples', slot: 3 }],
]);

export function getDemoProductPhoto(product) {
  const photo = photosByProduct.get(product?._id);
  if (!photo || photo.name !== product.name) return null;
  return {
    src: `/catalog-photos/${photo.set}.webp`,
    column: photo.slot % 2,
    row: Math.floor(photo.slot / 2),
    alt: `Ảnh minh họa: ${photo.name}`,
  };
}
