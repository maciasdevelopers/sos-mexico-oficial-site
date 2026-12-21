<?php

namespace App\Exceptions;

use RuntimeException;
use Throwable;

class FacturamaApiException extends RuntimeException
{
    private int $httpStatus;

    public function __construct(string $message, int $httpStatus = 502, ?Throwable $previous = null)
    {
        parent::__construct($message, 0, $previous);
        $this->httpStatus = $httpStatus;
    }

    public function httpStatus(): int
    {
        return $this->httpStatus;
    }
}
