<?php declare(strict_types=1);

namespace Swag\Loyalty\Storefront;

use Twig\Extension\AbstractExtension;
use Twig\TwigFilter;

/**
 * @internal
 */
class LoyaltyBadgeExtension extends AbstractExtension
{
    public function getFilters(): array
    {
        return [new TwigFilter('swag_loyalty_badge_label', $this->label(...))];
    }

    public function label(string $tierName): string
    {
        return ucwords(str_replace('_', ' ', $tierName));
    }
}
