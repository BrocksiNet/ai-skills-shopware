<?php declare(strict_types=1);

namespace Shopware\Tests\Unit\Core\Content\Product\ProductNumber;

use PHPUnit\Framework\Attributes\CoversClass;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;
use Shopware\Core\Content\Product\ProductNumber\ProductNumberNormalizer;
use Shopware\Core\Framework\Log\Package;

/**
 * @internal
 */
#[Package('inventory')]
#[CoversClass(ProductNumberNormalizer::class)]
class ProductNumberNormalizerTest extends TestCase
{
    #[DataProvider('numberProvider')]
    public function testNormalize(string $input, string $expected): void
    {
        static::assertSame($expected, ProductNumberNormalizer::normalize($input));
    }

    /**
     * @return iterable<string, array{string, string}>
     */
    public static function numberProvider(): iterable
    {
        yield 'already normalized' => ['SW10001', 'SW10001'];
        yield 'outer whitespace' => ['  SW10001 ', 'SW10001'];
        yield 'inner whitespace' => ['SW 100 01', 'SW10001'];
    }
}
