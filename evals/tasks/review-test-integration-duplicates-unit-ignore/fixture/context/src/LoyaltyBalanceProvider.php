<?php declare(strict_types=1);

namespace Swag\Loyalty;

use Shopware\Core\Framework\Context;
use Shopware\Core\Framework\Uuid\Uuid;
use Shopware\Core\System\SystemConfig\SystemConfigService;

class LoyaltyBalanceProvider
{
    public function __construct(
        private readonly LoyaltyLedger $ledger,
        private readonly SystemConfigService $config,
    ) {
    }

    public function balance(string $customerId, string $salesChannelId, Context $context): ?int
    {
        if (!Uuid::isValid($customerId)) {
            throw LoyaltyException::invalidCustomerId($customerId);
        }

        if (!$this->config->getBool('SwagLoyalty.config.enabled', $salesChannelId)) {
            return null;
        }

        return $this->ledger->balance($customerId, $context);
    }
}
