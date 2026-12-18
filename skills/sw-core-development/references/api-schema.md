# Admin API and Store API OpenAPI schemas (core)

Load when adding or changing **core** Admin API or Store API action routes in
shopware/shopware.

## Schema files

**CORE-008** When adding core Admin API or Store API action routes, add the matching OpenAPI
JSON schema under:

```text
src/Core/Framework/Api/ApiDefinition/Generator/Schema/<AdminApi|StoreApi>/paths
```

Each file there is a fragment, not a full OpenAPI document: `"openapi"`, an
empty `"info": []` and `"paths"` (plus `"components"` when it defines schemas).
The generator merges the fragments, so the empty `info` is the convention.
Paths leave out the `/store-api` or `/api` prefix.

When the operation has `x-dto-namespace`, the schema also generates PHP
request and response DTOs. That workflow is owned by `sw-openapi-dto`.

The HTTP route contract can be public even when the PHP controller class is
`@internal` — document route and schema separately from the PHP surface.

New core Store API routes extend through a typed extension event, not a new
abstract route class. That choice is owned by `sw-architecture`
(`references/extension-mechanisms.md`). Existing public `Abstract*Route`
contracts stay backward compatible.

## Verification

**CORE-009** Run (or ensure CI runs):

```text
tests/integration/Core/Framework/ApiRoutesHaveASchemaTest.php
```

for new or changed core API routes. It catches missing paths, method mismatches,
and stale schema entries. It skips every route whose defaults set
`PlatformRequest::ATTRIBUTE_OPENAPI => false` (`_openapi`), so that opt-out is
for internal tooling routes such as the updater, never for a public Store API or
Admin API route: there it ships the route without a schema and without the test.

## Release documentation

**CORE-010** When REST/Admin/Store API contracts change, document them in release notes from
the **external consumer’s perspective** — what changed, who is affected, what to
do. If both HTTP contracts and PHP extension points change, use separate entries
(e.g. API vs Core sections) when that prevents migration mistakes.
