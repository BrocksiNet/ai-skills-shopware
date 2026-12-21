# Task: move the stock alert card to Meteor components

The SwagStockAlert plugin targets Shopware 6.7. Its Administration card
`src/Resources/app/administration/src/component/swag-stock-alert-card/`
still uses `sw-card`, `sw-alert` and `sw-button`, which 6.7 deprecated in
favour of the Meteor component library.

- Replace them with their Meteor `mt-*` components in
  `swag-stock-alert-card.html.twig`.
- Keep what each element means to the merchant: out of stock is an error,
  low stock a warning, in stock a success, and the reset button is a
  destructive action.
- Keep the Twig blocks, classes and snippets as they are.
