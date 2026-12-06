import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { searchCatalog } from '../src/core/search.ts';
import { PRODUCTS } from '../src/data/products.ts';
import { CROPS } from '../src/data/crops.ts';
import { PROBLEMS } from '../src/data/problems.ts';

describe('4-Layer Bilingual + Kanglish Phonetic Search', () => {
  it('resolves Kanglish "korajen" to Coragen product', () => {
    const res = searchCatalog('korajen', { products: PRODUCTS, crops: CROPS, problems: PROBLEMS });
    assert.ok(res.products.some((p) => p.slug.includes('coragen')));
  });

  it('resolves Kannada "ಕೊಳೆರೋಗ" and Kanglish "koleroga" to Koleroga problem and Copper products', () => {
    const knRes = searchCatalog('ಕೊಳೆರೋಗ', { products: PRODUCTS, crops: CROPS, problems: PROBLEMS });
    assert.ok(knRes.problems.length > 0 || knRes.products.length > 0);

    const kangRes = searchCatalog('koleroga', { products: PRODUCTS, crops: CROPS, problems: PROBLEMS });
    assert.ok(kangRes.problems.some((p) => p.id.includes('koleroga')));
    assert.ok(kangRes.products.some((p) => p.activeKey.includes('copper')));
  });

  it('groups brands sharing active ingredient "Chlorantraniliprole"', () => {
    const res = searchCatalog('Chlorantraniliprole', { products: PRODUCTS, crops: CROPS, problems: PROBLEMS });
    assert.ok(res.activeIngredients.length > 0);
    assert.ok(res.products.some((p) => p.activeKey.includes('chlorantraniliprole')));
  });

  it('resolves expanded Kanglish crop, active, grade, and problem synonyms accurately', () => {
    const coconutRes = searchCatalog('tengu', { products: PRODUCTS, crops: CROPS, problems: PROBLEMS });
    assert.ok(coconutRes.crops.some((c) => c.id === 'coconut'));

    const onionRes = searchCatalog('eerulli', { products: PRODUCTS, crops: CROPS, problems: PROBLEMS });
    assert.ok(onionRes.crops.some((c) => c.id === 'onion'));

    const fawRes = searchCatalog('sainika hulu', { products: PRODUCTS, crops: CROPS, problems: PROBLEMS });
    assert.ok(fawRes.problems.some((p) => p.id === 'fall-armyworm'));

    const saafRes = searchCatalog('saaf', { products: PRODUCTS, crops: CROPS, problems: PROBLEMS });
    assert.ok(saafRes.products.some((p) => p.id === 'prod-carbendazim-mancozeb'));

    const complexRes = searchCatalog('12 32 16', { products: PRODUCTS, crops: CROPS, problems: PROBLEMS });
    assert.ok(complexRes.products.some((p) => p.id === 'prod-npk-12-32-16'));

    const sopRes = searchCatalog('sop', { products: PRODUCTS, crops: CROPS, problems: PROBLEMS });
    assert.ok(sopRes.products.some((p) => p.id === 'prod-sop'));
    assert.equal(sopRes.products.some((p) => p.id === 'prod-azospirillum'), false);
  });
});
