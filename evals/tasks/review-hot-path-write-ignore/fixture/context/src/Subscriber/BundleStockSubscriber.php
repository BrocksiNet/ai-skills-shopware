<?php declare(strict_types=1);

namespace Swag\ProductBundles\Subscriber;

use Doctrine\DBAL\Connection;
use Shopware\Core\Checkout\Cart\Event\CheckoutOrderPlacedEvent;
use Shopware\Core\Checkout\Cart\LineItem\LineItem;
use Shopware\Core\Framework\Uuid\Uuid;
use Symfony\Component\EventDispatcher\EventSubscriberInterface;

/**
 * Reserves stock on the bundle slots of every ordered product during checkout.
 */
class BundleStockSubscriber implements EventSubscriberInterface
{
    public function __construct(private readonly Connection $connection)
    {
    }

    public static function getSubscribedEvents(): array
    {
        return [CheckoutOrderPlacedEvent::class => 'onOrderPlaced'];
    }

    public function onOrderPlaced(CheckoutOrderPlacedEvent $event): void
    {
        foreach ($event->getOrder()->getLineItems() ?? [] as $lineItem) {
            if ($lineItem->getType() !== LineItem::PRODUCT_LINE_ITEM_TYPE || $lineItem->getReferencedId() === null) {
                continue;
            }

            $this->connection->executeStatement(
                'UPDATE swag_bundle_slot SET reserved_stock = reserved_stock + :quantity
                 WHERE product_id = :productId AND product_version_id = :versionId',
                [
                    'quantity' => $lineItem->getQuantity(),
                    'productId' => Uuid::fromHexToBytes($lineItem->getReferencedId()),
                    'versionId' => Uuid::fromHexToBytes($event->getContext()->getVersionId()),
                ]
            );
        }
    }
}
