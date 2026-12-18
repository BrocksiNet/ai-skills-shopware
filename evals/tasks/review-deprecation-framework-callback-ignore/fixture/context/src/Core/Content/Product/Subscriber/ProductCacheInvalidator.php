<?php declare(strict_types=1);

namespace Shopware\Core\Content\Product\Subscriber;

use Shopware\Core\Content\Product\Events\ProductIndexerEvent;
use Shopware\Core\Framework\Adapter\Cache\CacheInvalidator;
use Shopware\Core\Framework\Log\Package;
use Symfony\Component\EventDispatcher\EventSubscriberInterface;

/**
 * Invalidates the product caches after indexing. It subscribes to
 * ProductIndexerEvent itself, so no other subscriber has to call it.
 */
#[Package('inventory')]
class ProductCacheInvalidator implements EventSubscriberInterface
{
    public function __construct(private readonly CacheInvalidator $cacheInvalidator)
    {
    }

    /**
     * @return array<string, string>
     */
    public static function getSubscribedEvents(): array
    {
        return [
            ProductIndexerEvent::class => 'onProductIndexed',
        ];
    }

    public function onProductIndexed(ProductIndexerEvent $event): void
    {
        $this->invalidate($event->getIds());
    }

    /**
     * @param list<string> $ids
     */
    public function invalidate(array $ids): void
    {
        $this->cacheInvalidator->invalidate(array_map(static fn (string $id): string => 'product-' . $id, $ids));
    }
}
