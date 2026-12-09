<?php declare(strict_types=1);

namespace Swag\MerchantReports\ScheduledTask;

use Psr\Log\LoggerInterface;
use Shopware\Core\Checkout\Order\OrderEntity;
use Shopware\Core\Content\Mail\Service\AbstractMailService;
use Shopware\Core\Framework\Context;
use Shopware\Core\Framework\DataAbstractionLayer\EntityRepository;
use Shopware\Core\Framework\DataAbstractionLayer\Search\Criteria;
use Shopware\Core\Framework\DataAbstractionLayer\Search\Filter\RangeFilter;
use Shopware\Core\Framework\MessageQueue\ScheduledTask\ScheduledTaskHandler;
use Shopware\Core\System\SystemConfig\SystemConfigService;
use Symfony\Component\Messenger\Attribute\AsMessageHandler;

#[AsMessageHandler(handles: OrderExportTask::class)]
class OrderExportTaskHandler extends ScheduledTaskHandler
{
    public function __construct(
        EntityRepository $scheduledTaskRepository,
        LoggerInterface $logger,
        private readonly EntityRepository $orderRepository,
        private readonly AbstractMailService $mailService,
        private readonly SystemConfigService $systemConfig,
    ) {
        parent::__construct($scheduledTaskRepository, $logger);
    }

    public function run(): void
    {
        $context = Context::createCLIContext();
        $from = new \DateTimeImmutable('yesterday');
        $criteria = (new Criteria())
            ->addAssociation('orderCustomer')
            ->addFilter(new RangeFilter('orderDateTime', [
                RangeFilter::GTE => $from->format('Y-m-d H:i:s'),
                RangeFilter::LT => $from->modify('+1 day')->format('Y-m-d H:i:s'),
            ]));

        $csv = fopen('php://temp', 'r+');
        fputcsv($csv, ['Order number', 'Order date', 'Customer email', 'Total']);
        foreach ($this->orderRepository->search($criteria, $context)->getEntities() as $order) {
            \assert($order instanceof OrderEntity);
            fputcsv($csv, [
                $order->getOrderNumber(),
                $order->getOrderDateTime()->format('Y-m-d H:i'),
                $order->getOrderCustomer()?->getEmail(),
                $order->getAmountTotal(),
            ]);
        }
        rewind($csv);

        $shopEmail = (string) $this->systemConfig->get('core.basicInformation.email');
        $this->mailService->send([
            'recipients' => [$shopEmail => $shopEmail],
            'senderName' => 'Order export',
            'subject' => 'Orders of ' . $from->format('Y-m-d'),
            'contentPlain' => 'Yesterday\'s orders are attached.',
            'contentHtml' => '<p>Yesterday\'s orders are attached.</p>',
            'salesChannelId' => null,
            'binAttachments' => [[
                'content' => stream_get_contents($csv),
                'fileName' => 'orders-' . $from->format('Y-m-d') . '.csv',
                'mimeType' => 'text/csv',
            ]],
        ], $context);
    }
}
