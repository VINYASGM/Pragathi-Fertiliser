---
type: community
cohesion: 0.08
members: 51
---

# Community 2

**Cohesion:** 0.08 - loosely connected
**Members:** 51 nodes

## Members
- [[BUILTIN_ACTIVE_RESTRICTIONS]] - code - src/core/compliance.ts
- [[BuiltinRestriction]] - code - src/core/compliance.ts
- [[ComplianceCheckResult]] - code - src/core/compliance.ts
- [[DIVISIONS]] - code - src/data/taxonomy.ts
- [[FCO_GRADE_REQUIRED_SUBCATEGORIES]] - code - src/core/compliance.ts
- [[FRAMEWORK_VALIDATORS]] - code - src/core/compliance.ts
- [[FarmerEnquiryRow]] - code - src/server/stockRepository.ts
- [[NATIONAL_BANNED_ACTIVES]] - code - src/core/compliance.ts
- [[PackStockRow]] - code - src/server/stockRepository.ts
- [[RFC-4180]] - concept - src/server/stockRepository.ts
- [[SUBCATEGORIES]] - code - src/data/taxonomy.ts
- [[StockAuditRow]] - code - src/server/stockRepository.ts
- [[VALID_ENQUIRY_STATUSES]] - code - src/server/stockRepository.ts
- [[VALID_STATUSES]] - code - src/server/stockRepository.ts
- [[baseProduct]] - code - tests/compliance-stock.test.ts
- [[bulkUpdatePackStock()]] - code - src/server/stockRepository.ts
- [[collectBilingualText()]] - code - src/core/compliance.ts
- [[collectFiles()]] - code - tests/routes-and-budget.test.ts
- [[compliance-stock.test.ts]] - code - tests/compliance-stock.test.ts
- [[compliance.ts]] - code - src/core/compliance.ts
- [[createFarmerEnquiry()]] - code - src/server/stockRepository.ts
- [[escapeCsvCell()]] - code - src/server/stockRepository.ts
- [[exportStockSnapshot()]] - code - src/server/stockRepository.ts
- [[findProductIdForSku()]] - code - src/server/stockRepository.ts
- [[getAllEffectiveStock()]] - code - src/server/stockRepository.ts
- [[getDb()]] - code - src/server/stockRepository.ts
- [[getDbPath()]] - code - src/server/stockRepository.ts
- [[getEffectiveStockMap()]] - code - src/server/stockRepository.ts
- [[getProductEffectiveStock()]] - code - src/server/stockRepository.ts
- [[getStockAuditLog()]] - code - src/server/stockRepository.ts
- [[isBannedActive()]] - code - src/core/compliance.ts
- [[isCropAllowedForProduct()]] - code - src/core/compliance.ts
- [[isRegisteredProductValid()]] - code - src/core/calculators/pure.ts
- [[isValidAdminPin()]] - code - src/server/stockRepository.ts
- [[listFarmerEnquiries()]] - code - src/server/stockRepository.ts
- [[matchesBuiltinRestriction()]] - code - src/core/compliance.ts
- [[routes-and-budget.test.ts]] - code - tests/routes-and-budget.test.ts
- [[rowToAuditEntry()]] - code - src/server/stockRepository.ts
- [[rowToEnquiry()]] - code - src/server/stockRepository.ts
- [[rowToRecord()]] - code - src/server/stockRepository.ts
- [[scanGreenwashViolations()]] - code - src/core/compliance.ts
- [[stockRepository.ts]] - code - src/server/stockRepository.ts
- [[syncSeedSkus()]] - code - src/server/stockRepository.ts
- [[taxonomy.ts]] - code - src/data/taxonomy.ts
- [[updateFarmerEnquiryStatus()]] - code - src/server/stockRepository.ts
- [[updatePackStock()]] - code - src/server/stockRepository.ts
- [[upsertSkuAndAudit()]] - code - src/server/stockRepository.ts
- [[validateCibrcProduct()]] - code - src/core/compliance.ts
- [[validateFcoProduct()]] - code - src/core/compliance.ts
- [[validatePackVariantPricing()]] - code - src/core/compliance.ts
- [[validateProductCompliance()]] - code - src/core/compliance.ts

## Live Query (requires Dataview plugin)

```dataview
TABLE source_file, type FROM #community/Community_2
SORT file.name ASC
```

## Connections to other communities
- 15 edges to [[_COMMUNITY_Community 4]]
- 3 edges to [[_COMMUNITY_Community 1]]

## Top bridge nodes
- [[compliance.ts]] - degree 21, connects to 2 communities
- [[validateProductCompliance()]] - degree 9, connects to 2 communities
- [[stockRepository.ts]] - degree 30, connects to 1 community
- [[routes-and-budget.test.ts]] - degree 10, connects to 1 community
- [[isBannedActive()]] - degree 6, connects to 1 community