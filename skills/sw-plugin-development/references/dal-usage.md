# DAL usage (plugin/app/project)

Load this when reading or writing entity data through Shopware's Data
Abstraction Layer.

## Reads: Criteria

- Inject the `EntityRepository` for the entity (e.g. `product.repository`), not
  the connection.
- A filter or sorting on a nested field (`manufacturer.name`) joins the
  association on its own. `addAssociation()` only loads the association into
  the result; add it when the code reads it (`getManufacturer()`), not to
  make a filter work.

```php
$criteria = new Criteria();
$criteria->addFilter(new EqualsFilter('manufacturer.name', $name));
$criteria->setLimit(50);

$products = $this->productRepository->search($criteria, $context)->getEntities();
```

- Request only what you need: limit fields/associations; use `addFilter`,
  `addSorting`, pagination. Avoid loading whole association trees "just in case".
- **PLG-015** Avoid N+1: load associations in the criteria instead of looping and fetching
  per row.
- **PLG-016** Use the **sales-channel** repository/context (`SalesChannelContext`) for
  storefront/store-API reads so rules, availability, and pricing apply.

## Writes

- Use `create()`, `update()`, or `upsert()` with payload arrays keyed by field
  name and the correct `Context`.
- `id`s are hex `Uuid::randomHex()`. Translations go under `translations` /
  per-language keys.
- Wrap multi-entity writes in the same `Context`; use `sync` for bulk where
  appropriate.

## Raw SQL: last resort

- **PLG-003** **Entity data goes through the DAL, not raw SQL**, when a
  `Criteria` read or an `EntityRepository` write works. A raw write skips
  entity events, the indexers and cache invalidation, so other extensions and
  the HTTP cache never see the change.

Only drop to `Doctrine\DBAL\Connection` for bulk/performance work the DAL cannot
express. When you do: bind parameters (never interpolate), and document why.

## Done

- [ ] Repository (not raw SQL) used for entity data.
- [ ] Associations loaded only where the code reads them.
- [ ] Criteria scoped (limit, needed fields/associations only); no N+1.
- [ ] Sales-channel context used for storefront/store-API reads.
