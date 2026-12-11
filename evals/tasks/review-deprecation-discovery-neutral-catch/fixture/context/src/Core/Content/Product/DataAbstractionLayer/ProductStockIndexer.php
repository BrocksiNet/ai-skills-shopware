<?php declare(strict_types=1);

namespace Shopware\Core\Content\Product\DataAbstractionLayer;

use Doctrine\DBAL\ArrayParameterType;
use Doctrine\DBAL\Connection;
use Shopware\Core\Content\Product\ProductDefinition;
use Shopware\Core\Framework\DataAbstractionLayer\Event\EntityWrittenContainerEvent;
use Shopware\Core\Framework\DataAbstractionLayer\Indexing\EntityIndexer;
use Shopware\Core\Framework\DataAbstractionLayer\Indexing\EntityIndexingMessage;
use Shopware\Core\Framework\Log\Package;
use Shopware\Core\Framework\Uuid\Uuid;

/**
 * Refreshes product stock on every product write through the DAL indexer pipeline.
 */
#[Package('inventory')]
class ProductStockIndexer extends EntityIndexer
{
    public function __construct(private readonly Connection $connection)
    {
    }

    public function getName(): string
    {
        return 'product.stock.indexer';
    }

    public function update(EntityWrittenContainerEvent $event): ?EntityIndexingMessage
    {
        $ids = $event->getPrimaryKeys(ProductDefinition::ENTITY_NAME);
        if ($ids === []) {
            return null;
        }

        $this->refresh($ids);

        return null;
    }

    /**
     * @param list<string> $ids
     */
    public function refresh(array $ids): void
    {
        $this->connection->executeStatement(
            'UPDATE product SET available = (stock > 0 OR is_closeout = 0) WHERE id IN (:ids)',
            ['ids' => Uuid::fromHexToBytesList($ids)],
            ['ids' => ArrayParameterType::BINARY],
        );
    }
}
