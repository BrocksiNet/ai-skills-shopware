<?php declare(strict_types=1);

namespace Swag\Loyalty\Service;

/**
 * @internal
 */
class LoyaltyLinkBuilder
{
    public function build(string $customerId): string
    {
        return \sprintf('https://%s/loyalty/%s', $_SERVER['HTTP_HOST'] ?? 'localhost', $customerId);
    }
}
