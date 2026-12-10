<?php declare(strict_types=1);

namespace Swag\Loyalty\Program;

use Shopware\Core\Framework\Context;
use Shopware\Core\Framework\DataAbstractionLayer\EntityRepository;
use Shopware\Core\Framework\DataAbstractionLayer\Search\Criteria;

class LoyaltyProgramChecker
{
    /**
     * @param EntityRepository<LoyaltyProgramCollection> $programRepository
     */
    public function __construct(private readonly EntityRepository $programRepository)
    {
    }

    public function isActive(?string $programId, Context $context): bool
    {
        if ($programId === null) {
            return false;
        }

        $program = $this->programRepository->search(new Criteria([$programId]), $context)->getEntities()->first();

        return $program?->isActive() ?? false;
    }
}
