<?php declare(strict_types=1);

namespace Swag\ProductBundles\Migration;

use Doctrine\DBAL\Connection;
use Shopware\Core\Framework\Migration\MigrationStep;

class Migration1712000000BundleSlot extends MigrationStep
{
    public function getCreationTimestamp(): int
    {
        return 1712000000;
    }

    public function update(Connection $connection): void
    {
        $connection->executeStatement(<<<'SQL'
            CREATE TABLE IF NOT EXISTS `swag_bundle_slot` (
                `id` BINARY(16) NOT NULL,
                `bundle_id` BINARY(16) NOT NULL,
                `product_id` BINARY(16) NOT NULL,
                `product_version_id` BINARY(16) NOT NULL,
                `quantity` INT NOT NULL DEFAULT 1,
                `optional` TINYINT(1) NOT NULL DEFAULT 0,
                `reserved_stock` INT NOT NULL DEFAULT 0,
                `resolved_price` JSON NULL,
                `created_at` DATETIME(3) NOT NULL,
                `updated_at` DATETIME(3) NULL,
                PRIMARY KEY (`id`),
                CONSTRAINT `json.swag_bundle_slot.resolved_price` CHECK (JSON_VALID(`resolved_price`)),
                CONSTRAINT `fk.swag_bundle_slot.bundle_id` FOREIGN KEY (`bundle_id`)
                    REFERENCES `swag_bundle` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
                CONSTRAINT `fk.swag_bundle_slot.product_id` FOREIGN KEY (`product_id`, `product_version_id`)
                    REFERENCES `product` (`id`, `version_id`) ON DELETE CASCADE ON UPDATE CASCADE
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
            SQL);
    }
}
