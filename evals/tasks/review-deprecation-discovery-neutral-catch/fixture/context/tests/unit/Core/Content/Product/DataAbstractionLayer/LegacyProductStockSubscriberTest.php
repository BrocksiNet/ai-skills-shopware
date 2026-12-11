<?php declare(strict_types=1);

namespace Shopware\Tests\Unit\Core\Content\Product\DataAbstractionLayer;

use PHPUnit\Framework\Attributes\CoversClass;
use PHPUnit\Framework\TestCase;
use Shopware\Core\Content\Product\DataAbstractionLayer\LegacyProductStockSubscriber;
use Shopware\Core\Content\Product\DataAbstractionLayer\ProductStockIndexer;
use Shopware\Core\Content\Product\ProductEvents;
use Shopware\Core\Framework\DataAbstractionLayer\Event\EntityWrittenContainerEvent;
use Shopware\Core\Framework\Log\Package;

/**
 * @internal
 */
#[Package('inventory')]
#[CoversClass(LegacyProductStockSubscriber::class)]
class LegacyProductStockSubscriberTest extends TestCase
{
    public function testSubscribedEvents(): void
    {
        static::assertSame(
            [ProductEvents::PRODUCT_WRITTEN_EVENT => 'onProductWritten'],
            LegacyProductStockSubscriber::getSubscribedEvents(),
        );
    }

    public function testOnProductWrittenRefreshesStock(): void
    {
        $indexer = $this->createMock(ProductStockIndexer::class);
        $indexer->expects(static::once())->method('refresh')->with(['id-1']);

        $event = $this->createMock(EntityWrittenContainerEvent::class);
        $event->method('getEventIds')->willReturn(['id-1']);

        (new LegacyProductStockSubscriber($indexer))->onProductWritten($event);
    }
}
