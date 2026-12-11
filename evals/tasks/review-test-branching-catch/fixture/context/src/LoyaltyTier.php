<?php declare(strict_types=1);

namespace Swag\Loyalty;

final readonly class LoyaltyTier
{
    public function __construct(
        public string $name,
        public int $discount,
    ) {
    }
}
