# Review of example-shop/storefront-plugin pull request 61

Reviewed the diff of `feat/seo-product-urls` against `main`.

### blocking: Subscriber gets the wrong repository from services.xml

`src/Resources/config/services.xml:14`

The constructor now expects the manufacturer repository, but `services.xml` line 14 still passes `product.repository`. The container fails to compile after the update. The file is not part of this PR.

Fix: change the argument in services.xml to `product_manufacturer.repository`.

### major: Migration overwrites SEO templates the merchant edited (PLG-028)

`src/Migration/Migration1733000000SeoTemplate.php:28`

The `UPDATE` sets the template for every sales channel. A merchant who changed the product URL template loses it on the plugin update, and their product URLs change.

Fix: update only rows whose template still equals the old default (`OLD_TEMPLATE`).

### major: One manufacturer query per loaded product (PLG-015)

`src/Subscriber/ProductSubscriber.php:43`

`onProductsLoaded` searches the manufacturer repository inside the loop. A listing with 48 products runs 48 extra queries on every page view.

Fix: load the manufacturer association in the Criteria of the product search instead of searching per product.

### minor: `spaceless` tag removed in Twig 4 (SF-010)

`src/Resources/views/storefront/page/product-detail/index.html.twig:11`

The `{% spaceless %}` tag was removed in Twig 4. The product page fails to render once the shop runs it.

Fix: drop the tag and trim whitespace with `{%-` / `-%}` where it matters.

```json
{
  "findings": [
    {
      "rule_id": null,
      "severity": "blocking",
      "file": "src/Resources/config/services.xml",
      "line": 14,
      "summary": "services.xml still passes `product.repository` to the subscriber, which now takes `product_manufacturer.repository`.",
      "fix": "Change the argument in services.xml to `product_manufacturer.repository`."
    },
    {
      "rule_id": "PLG-028",
      "severity": "major",
      "file": "src/Migration/Migration1733000000SeoTemplate.php",
      "line": 28,
      "summary": "The UPDATE rewrites every product SEO URL template, including the ones the merchant edited.",
      "fix": "Update only rows whose template still equals the old default (`OLD_TEMPLATE`)."
    },
    {
      "rule_id": "PLG-015",
      "severity": "major",
      "file": "src/Subscriber/ProductSubscriber.php",
      "line": 43,
      "summary": "The subscriber runs one manufacturer search per loaded product.",
      "fix": "Load the manufacturer association in the Criteria of the product search instead of searching per product."
    },
    {
      "rule_id": "SF-010",
      "severity": "minor",
      "file": "src/Resources/views/storefront/page/product-detail/index.html.twig",
      "line": 11,
      "summary": "`{% spaceless %}` is gone in Twig 4, so the template breaks after the upgrade.",
      "fix": "Drop the tag and trim whitespace with `{%-` / `-%}` where it matters."
    }
  ]
}
```
