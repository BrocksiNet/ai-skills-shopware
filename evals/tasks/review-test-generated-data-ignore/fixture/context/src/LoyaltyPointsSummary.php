<?php declare(strict_types=1);

namespace Swag\Loyalty;

class LoyaltyPointsSummary
{
    /**
     * @param list<array{id: string, points: int}> $bookings
     */
    public function total(array $bookings): int
    {
        return array_sum(array_column($bookings, 'points'));
    }
}
