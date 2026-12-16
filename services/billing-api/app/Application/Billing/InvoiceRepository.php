<?php
namespace App\Application\Billing;
use App\Domain\Billing\Invoice;
interface InvoiceRepository
{
    public function save(Invoice $invoice): void;
    public function find(string $id): ?Invoice;
}