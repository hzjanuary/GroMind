// tests/vietnamese.test.js
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  normalizeVietnamese,
  slugifyVietnamese,
  slugifyLegacy,
  matchesSlug,
  matchesVietnameseSearch,
} from '../src/lib/vietnamese.js';

test('normalizeVietnamese removes accents and maps đ/Đ to d', () => {
  assert.equal(normalizeVietnamese('Đậu phụ non làng Mơ'), 'dau phu non lang mo');
  assert.equal(normalizeVietnamese('ĐƯỜNG PHÈN'), 'duong phen');
  assert.equal(normalizeVietnamese('Cải bó xôi Đà Lạt'), 'cai bo xoi da lat');
  assert.equal(normalizeVietnamese('  Dưa   hấu đỏ  '), 'dua hau do');
  assert.equal(normalizeVietnamese(null), '');
});

test('slugifyVietnamese generates clean slugs with đ/Đ handled properly', () => {
  assert.equal(slugifyVietnamese('Đồ khô & Gia vị'), 'do-kho-gia-vi');
  assert.equal(slugifyVietnamese('Đậu phụ non'), 'dau-phu-non');
  assert.equal(slugifyVietnamese('Rau củ tươi'), 'rau-cu-tuoi');
});

test('matchesSlug supports both canonical đ->d slugs and legacy NFD slugs', () => {
  assert.equal(matchesSlug('Đồ khô', 'do-kho'), true);
  assert.equal(matchesSlug('Đồ khô', slugifyLegacy('Đồ khô')), true);
  assert.equal(matchesSlug('Đậu cô ve hữu cơ', 'dau-co-ve-huu-co'), true);
  assert.equal(matchesSlug('Đậu cô ve hữu cơ', 'rau-cu'), false);
});

test('matchesVietnameseSearch matches accented, unaccented, and đ/Đ queries', () => {
  assert.equal(matchesVietnameseSearch('Đậu phụ non làng Mơ', 'dau phu'), true);
  assert.equal(matchesVietnameseSearch('Đậu phụ non làng Mơ', 'đậu phụ'), true);
  assert.equal(matchesVietnameseSearch('Đường phèn vàng', 'DUONG PHEN'), true);
  assert.equal(matchesVietnameseSearch('Cải bó xôi Đà Lạt', 'da lat cai'), true);
  assert.equal(matchesVietnameseSearch('Cà chua bi đỏ', 'ca chua do'), true);
  assert.equal(matchesVietnameseSearch('Cam sành Vĩnh Long', 'dau tay'), false);
  assert.equal(matchesVietnameseSearch('Cam sành Vĩnh Long', ''), true);
});
