# SwagQuickOrder 3.0.0

- CSV upload now accepts up to 500 lines instead of 100.
- Product search in the quick order form answers in about 150 ms instead of
  about 1.2 s on catalogs with 50,000 products.
- Customers can save a quick order list and load it again later.
- Requires Shopware 6.6.4 or newer. A database migration adds the table
  `swag_quick_order_list`; it runs on plugin update.
- No template changes. Theme overrides of `@SwagQuickOrder` blocks keep working.
