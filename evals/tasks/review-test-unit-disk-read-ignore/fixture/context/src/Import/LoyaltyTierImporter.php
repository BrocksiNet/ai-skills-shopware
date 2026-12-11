<?php declare(strict_types=1);

namespace Swag\Loyalty\Import;

use League\Flysystem\FilesystemOperator;
use Swag\Loyalty\LoyaltyTier;

class LoyaltyTierImporter
{
    public function __construct(private readonly FilesystemOperator $privateFilesystem)
    {
    }

    /**
     * @return list<LoyaltyTier>
     */
    public function import(string $path): array
    {
        $rows = json_decode($this->privateFilesystem->read($path), true, 512, \JSON_THROW_ON_ERROR);

        return array_map(
            static fn (array $row): LoyaltyTier => new LoyaltyTier((string) $row['name'], (int) $row['discount']),
            $rows,
        );
    }
}
