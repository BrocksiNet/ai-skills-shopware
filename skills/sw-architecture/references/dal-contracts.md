# DAL public contract vs internals

Load when reading/writing entity data or tempted to “reach into” the DAL.

## Public surface (default)

- `EntityRepository` + `Criteria` (filters, associations, sorting, aggregations,
  `setLimit`, pagination).
- Correct `Context` / `SalesChannelContext` for the layer (storefront reads use
  sales-channel repositories).
- `EntityWriter` / sync payloads only for documented bulk writes.

## Anti-patterns

| Mistake | Fix |
| ------- | --- |
| `search()` with **no limit** on catalog entities | `setLimit()` for a page or widget; a job that needs every row pages in a loop (`RepositoryIterator`, or `IteratorFactory` / a DBAL query with a last-ID cursor for an ID scan) |
| One `setLimit()` in a job that needs every row | Loop until the iterator or the cursor is exhausted; one page silently drops the rest |
| Raw `Connection->fetch*` for entity CRUD | Repository + Criteria |
| Reading an association the criteria never loaded (`getManufacturer()` is `null`) | `addAssociation()` for data you read; a filter on `manufacturer.name` joins on its own |
| N+1 loops calling repository per row | Load association in Criteria |
| Plugin subclassing core `EntityDefinition` | Entity extension / custom fields |

## Internals (core-only, strong reason)

Avoid in plugins and project code:

- Bypassing validation via direct `DefinitionInstanceRegistry` hacks.
- SQL that duplicates translation, versioning, or indexer invariants.
- Reading arbitrary tables without entity definitions.

On **core**, if independence requires a new read path, add a **narrow port**
(service that wraps Criteria) instead of exposing registry lookups.

## Progressive enhancement

Replacing a raw SQL report with DAL: verify results, context, ordering and error
behavior. An equivalent internal swap can replace the SQL directly; an
incompatible change retains the required legacy behavior behind a major flag.

See eval: `dal-search-without-limit`, `no-dal-connection-for-entity-read`.
