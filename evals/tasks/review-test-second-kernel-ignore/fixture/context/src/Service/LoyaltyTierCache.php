<?php declare(strict_types=1);

namespace Swag\Loyalty\Service;

use Symfony\Contracts\Service\ResetInterface;

/**
 * @internal
 */
class LoyaltyTierCache implements ResetInterface
{
    /**
     * @var array<string, string>
     */
    private array $tiers = [];

    public function remember(string $customerId, string $tier): void
    {
        $this->tiers[$customerId] = $tier;
    }

    public function get(string $customerId): ?string
    {
        return $this->tiers[$customerId] ?? null;
    }

    public function reset(): void
    {
        $this->tiers = [];
    }
}
