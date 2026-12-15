<?php declare(strict_types=1);

namespace Swag\ProductBundles\Core\Content\Bundle\DataAbstractionLayer;

use Doctrine\DBAL\ArrayParameterType;
use Doctrine\DBAL\Connection;
use Shopware\Core\Framework\Context;
use Shopware\Core\Framework\DataAbstractionLayer\Doctrine\RetryableQuery;
use Shopware\Core\Framework\Uuid\Uuid;

class BundlePriceUpdater
{
    public function __construct(private readonly Connection $connection)
    {
    }

    /**
     * @param list<string> $bundleIds
     */
    public function update(array $bundleIds, Context $context): void
    {
        if ($bundleIds === []) {
            return;
        }

        $slots = $this->connection->fetchAllAssociative(
            'SELECT LOWER(HEX(slot.id)) AS id, product.price
             FROM swag_bundle_slot slot
             INNER JOIN product ON product.id = slot.product_id AND product.version_id = slot.product_version_id
             WHERE slot.bundle_id IN (:ids) AND slot.optional = 0',
            ['ids' => Uuid::fromHexToBytesList($bundleIds)],
            ['ids' => ArrayParameterType::BINARY]
        );

        $query = new RetryableQuery(
            $this->connection,
            $this->connection->prepare('UPDATE swag_bundle_slot SET resolved_price = :price WHERE id = :id')
        );

        foreach ($slots as $slot) {
            $query->execute([
                'price' => $slot['price'],
                'id' => Uuid::fromHexToBytes($slot['id']),
            ]);
        }
    }
}
