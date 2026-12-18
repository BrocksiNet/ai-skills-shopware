<?php declare(strict_types=1);

namespace Shopware\Core\Content\Product\SalesChannel\Review;

use Shopware\Core\Content\Product\Aggregate\ProductReview\ProductReviewCollection;
use Shopware\Core\Content\Product\ProductException;
use Shopware\Core\Framework\DataAbstractionLayer\EntityRepository;
use Shopware\Core\Framework\DataAbstractionLayer\Search\Criteria;
use Shopware\Core\Framework\DataAbstractionLayer\Search\Filter\EqualsFilter;
use Shopware\Core\Framework\Log\Package;
use Shopware\Core\Framework\Uuid\Uuid;
use Shopware\Core\Framework\Validation\DataBag\RequestDataBag;
use Shopware\Core\Framework\Validation\DataValidationDefinition;
use Shopware\Core\Framework\Validation\DataValidator;
use Shopware\Core\System\SalesChannel\SalesChannelContext;
use Symfony\Component\Validator\Constraints\Length;
use Symfony\Component\Validator\Constraints\NotBlank;

/**
 * Records a customer's report about an active review of the current sales
 * channel, for the moderation list in the Administration. A customer reports
 * a review once; repeated reports are ignored.
 *
 * @internal
 */
#[Package('after-sales')]
class ProductReviewReporter
{
    /**
     * @param EntityRepository<ProductReviewCollection> $reviewRepository
     */
    public function __construct(
        private readonly EntityRepository $reviewRepository,
        private readonly EntityRepository $reportRepository,
        private readonly DataValidator $validator,
    ) {
    }

    public function report(string $reviewId, RequestDataBag $data, SalesChannelContext $context): void
    {
        $definition = new DataValidationDefinition('product_review.report');
        $definition->add('reason', new NotBlank(), new Length(max: 255));
        $this->validator->validate($data->all(), $definition);

        $criteria = new Criteria([$reviewId]);
        $criteria->addFilter(new EqualsFilter('status', true));
        $criteria->addFilter(new EqualsFilter('salesChannelId', $context->getSalesChannelId()));

        if ($this->reviewRepository->searchIds($criteria, $context->getContext())->getTotal() === 0) {
            throw ProductException::reviewNotFound($reviewId);
        }

        $existing = (new Criteria())
            ->addFilter(new EqualsFilter('productReviewId', $reviewId))
            ->addFilter(new EqualsFilter('customerId', $context->getCustomerId()));

        if ($this->reportRepository->searchIds($existing, $context->getContext())->getTotal() > 0) {
            return;
        }

        $this->reportRepository->create([[
            'id' => Uuid::randomHex(),
            'productReviewId' => $reviewId,
            'customerId' => $context->getCustomerId(),
            'reason' => $data->getString('reason'),
        ]], $context->getContext());
    }
}
