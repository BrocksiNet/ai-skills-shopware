<?php declare(strict_types=1);

namespace Swag\ProductBundles\Core\Content\Bundle\DataAbstractionLayer;

use Shopware\Core\Framework\DataAbstractionLayer\Dbal\Common\IterableQuery;
use Shopware\Core\Framework\DataAbstractionLayer\Dbal\Common\IteratorFactory;
use Shopware\Core\Framework\DataAbstractionLayer\EntityRepository;
use Shopware\Core\Framework\DataAbstractionLayer\Event\EntityWrittenContainerEvent;
use Shopware\Core\Framework\DataAbstractionLayer\Indexing\EntityIndexer;
use Shopware\Core\Framework\DataAbstractionLayer\Indexing\EntityIndexingMessage;
use Swag\ProductBundles\Core\Content\Bundle\BundleDefinition;

class BundleIndexer extends EntityIndexer
{
    public function __construct(
        private readonly IteratorFactory $iteratorFactory,
        private readonly EntityRepository $bundleRepository,
        private readonly BundlePriceUpdater $priceUpdater,
    ) {
    }

    public function getName(): string
    {
        return 'swag_bundle.indexer';
    }

    public function iterate(?array $offset): ?EntityIndexingMessage
    {
        $iterator = $this->getIterator($offset);
        $ids = $iterator->fetch();

        if ($ids === []) {
            return null;
        }

        return new BundleIndexingMessage(array_values($ids), $iterator->getOffset());
    }

    public function update(EntityWrittenContainerEvent $event): ?EntityIndexingMessage
    {
        $ids = $event->getPrimaryKeys(BundleDefinition::ENTITY_NAME);

        if ($ids === []) {
            return null;
        }

        return new BundleIndexingMessage(array_values($ids), null, $event->getContext());
    }

    public function handle(EntityIndexingMessage $message): void
    {
        $ids = array_unique(array_filter($message->getData()));

        if ($ids === []) {
            return;
        }

        // Runs for every batch: after each bundle write and on a full reindex.
        $this->priceUpdater->update($ids, $message->getContext());
    }

    public function getTotal(): int
    {
        return $this->getIterator(null)->fetchCount();
    }

    public function getDecorated(): EntityIndexer
    {
        throw new \RuntimeException('Indexer is not decoratable');
    }

    private function getIterator(?array $offset): IterableQuery
    {
        return $this->iteratorFactory->createIterator($this->bundleRepository->getDefinition(), $offset);
    }
}
