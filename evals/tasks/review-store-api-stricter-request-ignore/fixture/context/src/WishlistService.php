<?php declare(strict_types=1);

namespace Swag\Wishlist;

use Shopware\Core\Framework\DataAbstractionLayer\EntityRepository;
use Shopware\Core\Framework\Uuid\Uuid;
use Shopware\Core\System\SalesChannel\SalesChannelContext;

final class WishlistService
{
    public function __construct(private readonly EntityRepository $itemRepository)
    {
    }

    public function add(string $productId, string $list, SalesChannelContext $context): void
    {
        $this->itemRepository->create([[
            'id' => Uuid::randomHex(),
            'customerId' => $context->getCustomerId(),
            'productId' => $productId,
            'list' => $list,
        ]], $context->getContext());
    }
}
