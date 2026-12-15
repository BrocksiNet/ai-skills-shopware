# DAL & performance review findings

Load this when reviewing DAL access patterns or performance-sensitive code.
Seeded from real reviews; grow as findings recur.

## Recurring findings

- **REV-021** **N+1 via per-row association loads.** Looping over results and fetching an
  association per row instead of adding it to the `Criteria` up front.
- **Filtering on an unloaded association.** `EqualsFilter('foo.bar', …)` without
  `addAssociation('foo')`. Works sometimes, surprises often.
- **REV-022** **Over-fetching.** Loading entire association trees "to be safe" on a hot path.
  Request only the fields/associations actually used.
- **REV-023** **Wrong context for storefront reads.** Using the plain `Context` /
  `product.repository` instead of the sales-channel context, so rules/pricing/
  availability are wrong.
- Entity reads and writes through the DAL are owned by `PLG-003`; read
  [dal-usage.md](../../sw-plugin-development/references/dal-usage.md).
- **REV-033** **Inline fallback for queued work.** A subscriber or controller dispatches a
  message, and when dispatch fails or no transport is configured it runs the
  heavy work synchronously in the request instead. The fallback is the path
  that runs on the shops where the queue is broken, so the request times out
  exactly where it hurts. Subscribers only dispatch; the handler does the
  work; a failed dispatch fails loudly or is retried by the transport.
- **REV-035** **A visibility check by ID misses restrictions on loaded
  entities.** `SalesChannelRepository::searchIds()` runs the
  `sales_channel.<entity>.process.criteria` subscribers but never dispatches
  `sales_channel.<entity>.loaded`; only `search()` and `read()` do.
  Extensions restrict there: Dynamic Access (SwagDynamicAccess 4.4 and later)
  sets restricted categories to `active = false` on the loaded event. A check
  that picks by ID the category or product a customer can open (a readiness
  probe, a sitemap, a "first visible" fallback) then picks one the storefront
  rejects, because `NavigationPageLoader` checks `getActive()` on the loaded
  category. Load the candidates with `search()` and apply the check the
  storefront applies. Test the restriction through a `loaded` listener, not
  only through `process.criteria`.
- **REV-036** **A write on a hot path that changes nothing still locks.**
  An indexer, updater or per-request subscriber gains an `UPDATE`, a
  `DELETE` or a `SELECT ... FOR UPDATE` / `FOR SHARE` that finds its rows
  through an index (a foreign key such as `parent_id` or `bundle_id`) and
  then filters them on a column without one (`... AND price IS NOT NULL`).
  Under `REPEATABLE READ` InnoDB locks every row it scans, so the statement
  holds locks on all those rows on every batch, even when it changes 0 of
  them, and stock updates or other indexer workers on the same rows wait or
  time out. Read first (the `SELECT` already in the method usually sees the
  rows; add the column there instead of a second round trip), then write only
  the rows that need it, by primary key; a locking read takes only those rows,
  by primary key, `ORDER BY id`. `RetryableQuery` and `RetryableTransaction`
  retry deadlocks; they do not remove the contention. When the diff and the
  table's migrations do not show whether an index covers the `WHERE`, ask for
  the row locks and the `EXPLAIN` of the statement in a transaction where it
  changes nothing. Not a finding: a `WHERE` narrowed by the primary or a
  unique key (extra guards on those rows are fine), migrations, one-off
  commands, scheduled tasks and handlers that do not run per batch, and
  inserts through `MultiInsertQueryQueue`.

## TODO

- TODO: indexer misuse (full reindex on small changes) findings.
- TODO: missing cache invalidation after writes (6.7 cache tags).

Owning topic for fixes: `sw-plugin-development` -> `references/dal-usage.md`
and `references/cache-tags.md`.
