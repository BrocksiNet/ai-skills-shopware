<?php declare(strict_types=1);

namespace Swag\Loyalty;

use Shopware\Core\Framework\HttpException;
use Symfony\Component\HttpFoundation\Response;

class LoyaltyException extends HttpException
{
    public const INVALID_CUSTOMER_ID = 'SWAG_LOYALTY__INVALID_CUSTOMER_ID';

    public static function invalidCustomerId(string $customerId): self
    {
        return new self(
            Response::HTTP_BAD_REQUEST,
            self::INVALID_CUSTOMER_ID,
            'The customer id "{{ customerId }}" is not a valid id.',
            ['customerId' => $customerId],
        );
    }
}
