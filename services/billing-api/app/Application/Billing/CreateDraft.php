<?php
namespace App\Application\Billing;
use App\Domain\Billing\Invoice;
final class CreateDraft
{
    public function __construct(private InvoiceRepository $repository)
    {
    }
    public function execute(array $input): Invoice
    {
        $invoice = Invoice::draft(
            $input['id'],
            $input['type'],
            $input['series'],
            $input['number'],
            $input['customer_document'],
            $input['customer_name'],
            $input['items']
        );
        $this->repository->save($invoice);
        return $invoice;
    }
}