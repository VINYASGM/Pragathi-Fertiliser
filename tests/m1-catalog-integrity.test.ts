import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { CROPS } from '../src/data/crops.ts';
import { PROBLEMS } from '../src/data/problems.ts';
import { PRODUCTS } from '../src/data/products.ts';
import { AUTHORIZED_BRANDS } from '../src/data/storeProfile.ts';
import stockSeed from '../src/data/stock-seed.json';
import { isCropAllowedForProduct, validateProductCompliance } from '../src/core/compliance.ts';

describe('M1 Catalog, Cross-Reference, Bilingual Parity & SVG Asset Integrity', () => {
  it('meets expanded dataset counts (15+ crops, 16+ problems, 68+ products, 80+ SKUs)', () => {
    assert.ok(CROPS.length >= 15, `Expected >= 15 crops, got ${CROPS.length}`);
    assert.ok(PROBLEMS.length >= 16, `Expected >= 16 problems, got ${PROBLEMS.length}`);
    assert.ok(PRODUCTS.length >= 68, `Expected >= 68 products, got ${PRODUCTS.length}`);
    assert.ok((stockSeed as unknown[]).length >= 80, `Expected >= 80 SKUs in stock-seed.json`);
  });

  it('maintains 1-to-1 SKU parity between PRODUCTS packVariants and stock-seed.json', () => {
    const productSkus = new Map<string, string>();
    for (const product of PRODUCTS) {
      assert.ok(product.packVariants.length >= 1, `${product.id} must have >= 1 packVariant`);
      for (const variant of product.packVariants) {
        assert.equal(variant.productId, product.id, `SKU ${variant.skuId} productId mismatch`);
        assert.equal(productSkus.has(variant.skuId), false, `Duplicate SKU ${variant.skuId}`);
        productSkus.set(variant.skuId, product.id);
      }
    }

    const seedSkus = new Map<string, string>();
    for (const row of stockSeed as { skuId: string; productId: string }[]) {
      assert.equal(seedSkus.has(row.skuId), false, `Duplicate seed SKU ${row.skuId}`);
      seedSkus.set(row.skuId, row.productId);
      assert.equal(
        productSkus.get(row.skuId),
        row.productId,
        `Seed SKU ${row.skuId} does not match PRODUCTS`
      );
    }

    assert.equal(productSkus.size, seedSkus.size, 'PRODUCTS and stock-seed.json SKU counts differ');
  });

  it('resolves all crop, problem, product, brand, and labelDosages cross-references cleanly', () => {
    const cropIds = new Set(CROPS.map((c) => c.id));
    const problemIds = new Set(PROBLEMS.map((p) => p.id));
    const productMap = new Map(PRODUCTS.map((p) => [p.id, p]));
    const brandIds = new Set(AUTHORIZED_BRANDS.map((b) => b.id));

    for (const crop of CROPS) {
      assert.ok(crop.name.en.trim() && crop.name.kn.trim(), `${crop.id} missing bilingual name`);
      assert.ok(crop.stages.length >= 1, `${crop.id} must have >= 1 stage`);
      for (const stage of crop.stages) {
        for (const pid of stage.problemIds) {
          assert.ok(problemIds.has(pid), `Crop ${crop.id} stage ${stage.stageId} references missing problem ${pid}`);
        }
        for (const prodId of stage.recommendedProductIds) {
          assert.ok(productMap.has(prodId), `Crop ${crop.id} stage ${stage.stageId} references missing product ${prodId}`);
        }
      }
    }

    for (const prob of PROBLEMS) {
      assert.ok(prob.title.en.trim() && prob.title.kn.trim(), `${prob.id} missing bilingual title`);
      for (const cid of prob.cropIds) {
        assert.ok(cropIds.has(cid), `Problem ${prob.id} references missing crop ${cid}`);
      }
      for (const prodId of [...prob.bioOrganicProductIds, ...prob.chemicalProductIds]) {
        const prod = productMap.get(prodId);
        assert.ok(prod, `Problem ${prob.id} references missing product ${prodId}`);
        for (const cid of prob.cropIds) {
          assert.equal(
            isCropAllowedForProduct(prod, cid),
            true,
            `Problem ${prob.id} links excluded product ${prodId} for crop ${cid}`
          );
        }
      }
    }

    for (const prod of PRODUCTS) {
      assert.ok(validateProductCompliance(prod).valid, `${prod.id} failed compliance`);
      assert.ok(brandIds.has(prod.brandId), `${prod.id} references unknown brandId ${prod.brandId}`);
      assert.ok(prod.name.en.trim() && prod.name.kn.trim(), `${prod.id} missing bilingual name`);
      assert.ok(prod.activeIngredients.en.trim() && prod.activeIngredients.kn.trim(), `${prod.id} missing bilingual activeIngredients`);
      assert.ok(prod.safetyPrecautions.en.trim() && prod.safetyPrecautions.kn.trim(), `${prod.id} missing bilingual safetyPrecautions`);

      for (const row of prod.labelDosages ?? []) {
        assert.ok(cropIds.has(row.cropId), `${prod.id} labelDosages missing crop ${row.cropId}`);
        assert.ok(problemIds.has(row.targetProblemId), `${prod.id} labelDosages missing problem ${row.targetProblemId}`);
        assert.equal(
          isCropAllowedForProduct(prod, row.cropId),
          true,
          `${prod.id} labelDosages references excluded crop ${row.cropId}`
        );
      }
    }
  });

  it('verifies all packImageSrc, labelImageSrc, and store gallery SVGs exist and stay < 10 KB', () => {
    const publicDir = path.resolve(process.cwd(), 'public');
    for (const prod of PRODUCTS) {
      const packPath = path.join(publicDir, prod.packImageSrc.replace(/^\//, ''));
      assert.equal(fs.existsSync(packPath), true, `Missing packImageSrc: ${prod.packImageSrc}`);
      assert.ok(prod.labelImageSrc, `${prod.id} missing labelImageSrc`);
      const labelPath = path.join(publicDir, prod.labelImageSrc.replace(/^\//, ''));
      assert.equal(fs.existsSync(labelPath), true, `Missing labelImageSrc: ${prod.labelImageSrc}`);
    }

    for (const dir of ['images/labels', 'images/store']) {
      const fullDir = path.join(publicDir, dir);
      const files = fs.readdirSync(fullDir).filter((f) => f.endsWith('.svg'));
      assert.ok(files.length >= 4, `Expected >= 4 SVGs in ${dir}`);
      for (const file of files) {
        const filePath = path.join(fullDir, file);
        const stat = fs.statSync(filePath);
        assert.ok(stat.size < 10240, `${file} exceeds 10 KB (${stat.size} B)`);
        const content = fs.readFileSync(filePath, 'utf8');
        assert.ok(content.includes('<svg') && content.includes('</svg>'), `${file} is not valid SVG`);
      }
    }
  });

  it('keeps src/core/calculators/pure.ts decoupled from src/data/*', () => {
    const pureSrc = fs.readFileSync(
      path.resolve(process.cwd(), 'src/core/calculators/pure.ts'),
      'utf8'
    );
    assert.equal(pureSrc.includes('../../data/'), false, 'pure.ts must not import from src/data/*');
  });
});
