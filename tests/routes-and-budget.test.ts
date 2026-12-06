import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { validateProductCompliance } from '../src/core/compliance.ts';
import { PRODUCTS } from '../src/data/products.ts';
import { SUBCATEGORIES } from '../src/data/taxonomy.ts';
import { getEffectiveStockMap, updatePackStock } from '../src/server/stockRepository.ts';

function collectFiles(dir: string): string[] {
  const out: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...collectFiles(full));
    else out.push(full);
  }
  return out;
}

describe('Catalog Integrity, Zero E-Commerce & Stock Repository', () => {
  it('verifies 100% of store catalog products pass statutory compliance', () => {
    for (const product of PRODUCTS) {
      const res = validateProductCompliance(product);
      assert.equal(res.valid, true, `${product.id} failed compliance: ${res.violations.join('; ')}`);
    }
  });

  it('covers all 18 subcategories across the 3 product divisions', () => {
    assert.equal(SUBCATEGORIES.length, 18);
    for (const sub of SUBCATEGORIES) {
      const count = PRODUCTS.filter((p) => p.subcategory === sub.id).length;
      assert.ok(count >= 1, `Subcategory ${sub.id} has zero products`);
    }
  });

  it('contains zero cart, checkout, or payment UI across src/pages and src/components', () => {
    const pages = collectFiles(path.resolve(process.cwd(), 'src/pages'));
    const comps = collectFiles(path.resolve(process.cwd(), 'src/components'));
    const forbidden = /\b(add to cart|buy now|shopping cart|payment gateway)\b/i;

    for (const file of [...pages, ...comps]) {
      const content = fs.readFileSync(file, 'utf8');
      assert.equal(forbidden.test(content), false, `Forbidden e-commerce copy found in ${file}`);
      assert.equal(file.includes('checkout') || file.includes('cart'), false, `Forbidden e-commerce route ${file}`);
    }
  });

  it('validates PIN authorization and persists SQLite stock updates', () => {
    const unauthorized = updatePackStock(
      { skuId: 'sku-urea-45kg', manualStatus: 'LIMITED_STOCK', updatedBy: 'Test' },
      '0000'
    );
    assert.equal(unauthorized.ok, false);
    if (!unauthorized.ok) assert.equal(unauthorized.error, 'UNAUTHORIZED');

    const mapBefore = getEffectiveStockMap();
    assert.ok(mapBefore['sku-urea-45kg']);

    const authorized = updatePackStock(
      {
        skuId: 'sku-urea-45kg',
        manualStatus: 'IN_STOCK',
        quantityNote: '140 bags in godown',
        updatedBy: 'Ramesh (Store Manager)',
      },
      process.env.ADMIN_STOCK_PIN || '2468'
    );
    assert.equal(authorized.ok, true);
    if (authorized.ok) {
      assert.equal(authorized.record.effectiveStatus, 'IN_STOCK');
      assert.equal(authorized.record.isStaleOver24h, false);
    }
  });
});
