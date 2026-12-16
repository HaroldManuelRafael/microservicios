<?php
namespace App\Application\Billing;
use App\Domain\Billing\Invoice;
interface SunatGateway
{
    /** @return array{accepted:bool,code:string,message:string} */
    public function send(Invoice $invoice): array;
}