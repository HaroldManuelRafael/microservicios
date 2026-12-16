<?php
namespace App\Application\Billing;
use DomainException;
final class SendInvoice
{
    public function __construct(
        private InvoiceRepository $repository,
        private SunatGateway $gateway
    ) {
    }
    public function execute(string $id): \App\Domain\Billing\Invoice
    {
        $invoice = $this->repository->find($id);
        if ($invoice === null)
            throw new DomainException('Comprobante no encontrado');
        if ($invoice->status() !== 'DRAFT')
            throw new DomainException('Comprobante ya procesado');
        $result = $this->gateway->send($invoice);
        if ($result['accepted']) {
            $invoice->markAccepted($result['code'], $result['message']);
        } else {
            $invoice->markRejected($result['code'], $result['message']);
        }
        $this->repository->save($invoice);
        return $invoice;

    }
}