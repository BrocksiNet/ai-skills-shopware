<?php declare(strict_types=1);

namespace Shopware\Core\Content\DependencyInjection;

use Shopware\Core\Content\Product\SalesChannel\Review\ProductReviewReporter;
use Shopware\Core\Framework\Validation\DataValidator;
use Symfony\Component\DependencyInjection\Loader\Configurator\ContainerConfigurator;

use function Symfony\Component\DependencyInjection\Loader\Configurator\service;

return static function (ContainerConfigurator $containerConfigurator): void {
    $services = $containerConfigurator->services();

    $services->set(ProductReviewReporter::class)
        ->args([
            service('product_review.repository'),
            service('product_review_report.repository'),
            service(DataValidator::class),
        ]);
};
