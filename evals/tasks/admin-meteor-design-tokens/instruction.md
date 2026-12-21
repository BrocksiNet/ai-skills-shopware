# Task: use Meteor design tokens in the stock alert card styles

The SwagStockAlert plugin targets Shopware 6.7. Its Administration card
`src/Resources/app/administration/src/component/swag-stock-alert-card/`
hard-codes colours and sizes in `swag-stock-alert-card.scss`, so it does not
follow the Administration theme and breaks in dark mode.

- Replace every hard-coded colour, spacing, border radius, font size and
  font weight with the Meteor design token that has the same value and
  purpose. The `1px` border width and `display` stay as they are.
- The stock count colours mean: out of stock is critical, low stock needs
  attention, in stock is positive. The hint is secondary text.
- Keep the selectors.
