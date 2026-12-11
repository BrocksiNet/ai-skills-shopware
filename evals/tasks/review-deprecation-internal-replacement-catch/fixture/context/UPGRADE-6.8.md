# 6.8.0.0

## Removal of `PromotionItemBuilder::buildPlaceholderItem()`

`\Shopware\Core\Checkout\Promotion\Cart\PromotionItemBuilder::buildPlaceholderItem()` was removed.
Create the promotion placeholder line item through the `LineItemFactoryRegistry` with the `promotion` type instead.
