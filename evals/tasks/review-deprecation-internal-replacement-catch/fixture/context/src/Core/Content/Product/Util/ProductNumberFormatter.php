<?php declare(strict_types=1);

namespace Shopware\Core\Content\Product\Util;

use Shopware\Core\Content\Product\ProductNumber\ProductNumberNormalizer;
use Shopware\Core\Framework\Log\Package;

/**
 * Formats product numbers for lookups, so `SW 10001 ` and `SW10001` match.
 */
#[Package('inventory')]
class ProductNumberFormatter
{
    public static function normalize(string $productNumber): string
    {
        return ProductNumberNormalizer::normalize($productNumber);
    }
}
