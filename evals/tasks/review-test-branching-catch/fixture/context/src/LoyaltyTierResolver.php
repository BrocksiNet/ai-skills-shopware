<?php declare(strict_types=1);

namespace Swag\Loyalty;

class LoyaltyTierResolver
{
    public function resolve(int $points): ?LoyaltyTier
    {
        return match (true) {
            $points >= 1000 => new LoyaltyTier('gold', 10),
            $points >= 100 => new LoyaltyTier('silver', 5),
            default => null,
        };
    }
}
