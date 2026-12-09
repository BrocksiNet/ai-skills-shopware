<?php declare(strict_types=1);

namespace Swag\MerchantReports\Export;

interface OrderExporterInterface
{
    public function export(iterable $orders): string;
}
