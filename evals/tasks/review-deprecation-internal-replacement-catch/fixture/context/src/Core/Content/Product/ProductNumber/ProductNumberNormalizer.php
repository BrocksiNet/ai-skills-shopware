<?php declare(strict_types=1);

namespace Shopware\Core\Content\Product\ProductNumber;

use Shopware\Core\Framework\Log\Package;

/**
 * @internal
 */
#[Package('inventory')]
final class ProductNumberNormalizer
{
    public static function normalize(string $productNumber): string
    {
        return (string) preg_replace('/\s+/u', '', mb_trim($productNumber));
    }
}
