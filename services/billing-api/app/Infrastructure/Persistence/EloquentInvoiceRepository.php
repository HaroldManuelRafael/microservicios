<?php
namespace App\Infrastructure\Persistence;
use App\Application\Billing\InvoiceRepository;
use App\Domain\Billing\Invoice;
final class EloquentInvoiceRepository implements InvoiceRepository
{
    public function save(Invoice $invoice): void
    {
        $data = $invoice->toArray();
        BillingDocumentModel::query()->updateOrCreate(['id' => $data['id']], $data);
    }
    public function find(string $id): ?Invoice
    {
        $model = BillingDocumentModel::query()->find($id);
        return $model ? Invoice::restore($model->toArray()) : null;
    }
}