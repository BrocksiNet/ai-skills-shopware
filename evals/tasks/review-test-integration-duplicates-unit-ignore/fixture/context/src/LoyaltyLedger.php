<?php declare(strict_types=1);

namespace Swag\Loyalty;

use Doctrine\DBAL\Connection;
use Shopware\Core\Framework\Context;
use Shopware\Core\Framework\Uuid\Uuid;

class LoyaltyLedger
{
    public function __construct(private readonly Connection $connection)
    {
    }

    public function book(string $customerId, int $points, Context $context): void
    {
        $this->connection->insert('swag_loyalty_booking', [
            'id' => Uuid::randomBytes(),
            'customer_id' => Uuid::fromHexToBytes($customerId),
            'points' => $points,
            'created_at' => (new \DateTimeImmutable())->format('Y-m-d H:i:s.v'),
        ]);
    }

    public function balance(string $customerId, Context $context): int
    {
        return (int) $this->connection->fetchOne(
            'SELECT COALESCE(SUM(points), 0) FROM swag_loyalty_booking WHERE customer_id = :customerId',
            ['customerId' => Uuid::fromHexToBytes($customerId)],
        );
    }
}
