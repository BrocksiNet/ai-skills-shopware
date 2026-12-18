# Task: price tag component on Shopware 6.8

Our storefront plugin `SwagPriceTag` ships the anonymous Twig component
`src/Resources/views/components/PriceTag.html.twig`. Listing pages render it
as `<twig:SwagPriceTag:PriceTag value="{{ price }}" />`; most products pass no
`tax`.

The plugin must also run on Shopware 6.8. Fix the component so it renders
there. Keep its markup and output as they are otherwise.
