<?php declare(strict_types=1);

namespace Swag\Loyalty\Program;

use Shopware\Core\Framework\DataAbstractionLayer\EntityCollection;

/**
 * @extends EntityCollection<LoyaltyProgramEntity>
 */
class LoyaltyProgramCollection extends EntityCollection
{
    protected function getExpectedClass(): string
    {
        return LoyaltyProgramEntity::class;
    }
}
