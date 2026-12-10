<?php declare(strict_types=1);

namespace Swag\Loyalty\Tests\Unit;

use PHPUnit\Framework\Attributes\CoversClass;
use PHPUnit\Framework\TestCase;
use Shopware\Core\Framework\Context;
use Shopware\Core\Framework\Uuid\Uuid;
use Shopware\Core\Test\Stub\SystemConfigService\StaticSystemConfigService;
use Swag\Loyalty\LoyaltyBalanceProvider;
use Swag\Loyalty\LoyaltyException;
use Swag\Loyalty\LoyaltyLedger;

/**
 * @internal
 */
#[CoversClass(LoyaltyBalanceProvider::class)]
class LoyaltyBalanceProviderTest extends TestCase
{
    public function testReturnsTheLedgerBalance(): void
    {
        $ledger = $this->createStub(LoyaltyLedger::class);
        $ledger->method('balance')->willReturn(250);

        $provider = new LoyaltyBalanceProvider($ledger, new StaticSystemConfigService(['SwagLoyalty.config.enabled' => true]));

        static::assertSame(250, $provider->balance(Uuid::randomHex(), 'sales-channel', Context::createDefaultContext()));
    }

    public function testRejectsAnInvalidCustomerId(): void
    {
        $provider = new LoyaltyBalanceProvider($this->createStub(LoyaltyLedger::class), new StaticSystemConfigService());

        $this->expectExceptionObject(LoyaltyException::invalidCustomerId('not-a-uuid'));

        $provider->balance('not-a-uuid', 'sales-channel', Context::createDefaultContext());
    }

    public function testIsNullWhenLoyaltyIsDisabled(): void
    {
        $ledger = $this->createMock(LoyaltyLedger::class);
        $ledger->expects($this->never())->method('balance');

        $provider = new LoyaltyBalanceProvider($ledger, new StaticSystemConfigService(['SwagLoyalty.config.enabled' => false]));

        static::assertNull($provider->balance(Uuid::randomHex(), 'sales-channel', Context::createDefaultContext()));
    }
}
