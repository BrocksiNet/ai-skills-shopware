<?php declare(strict_types=1);

namespace Shopware\Tests\Unit\Core\Content\Product\Subscriber;

use PHPUnit\Framework\Attributes\CoversClass;
use PHPUnit\Framework\TestCase;
use Shopware\Core\Content\Product\Events\ProductIndexerEvent;
use Shopware\Core\Content\Product\Subscriber\ProductCacheInvalidator;
use Shopware\Core\Content\Product\Subscriber\ProductIndexingSubscriber;
use Shopware\Core\Framework\Context;
use Shopware\Core\Framework\Log\Package;

/**
 * @internal
 */
#[Package('inventory')]
#[CoversClass(ProductIndexingSubscriber::class)]
class ProductIndexingSubscriberTest extends TestCase
{
    public function testSubscribedEvents(): void
    {
        static::assertSame(
            [ProductIndexerEvent::class => 'onProductIndexed'],
            ProductIndexingSubscriber::getSubscribedEvents(),
        );
    }

    public function testOnProductIndexedInvalidatesCache(): void
    {
        $invalidator = $this->createMock(ProductCacheInvalidator::class);
        $invalidator->expects(static::once())->method('invalidate')->with(['id-1']);

        (new ProductIndexingSubscriber($invalidator))->onProductIndexed(
            new ProductIndexerEvent(['id-1'], Context::createDefaultContext()),
        );
    }
}
