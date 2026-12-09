<?php declare(strict_types=1);

namespace Swag\MerchantReports\ScheduledTask;

use Shopware\Core\Framework\MessageQueue\ScheduledTask\ScheduledTask;

class OrderExportTask extends ScheduledTask
{
    public static function getTaskName(): string
    {
        return 'swag_merchant_reports.order_export';
    }

    public static function getDefaultInterval(): int
    {
        return 86400;
    }
}
