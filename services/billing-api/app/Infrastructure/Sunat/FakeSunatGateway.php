<?php
namespace App\Infrastructure\Sunat;
use App\Application\Billing\SunatGateway;
use App\Domain\Billing\Invoice;
final class FakeSunatGateway implements SunatGateway
{
    public function send(Invoice $invoice): array
    {
        return ['accepted' => true, 'code' => '0', 'message' => 'ACEPTADO EN LABORATORIO'];
    }
}