<?php
namespace App\Domain\Billing;
use DomainException;
final class Invoice
{
    private string $status = 'DRAFT';
    private ?string $sunatCode = null;
    private ?string $sunatMessage = null;
    private function __construct(
        private string $id,
        private string $type,
        private string $series,
        private int $number,
        private string $customerDocument,
        private string $customerName,
        private array $items,
    ) {
    }
    public static function draft(
        string $id,
        string $type,
        string $series,
        int $number,
        string $document,
        string $name,
        array $items
    ): self {
        if (
            $type !== '01' || !preg_match('/^F[A-Z0-9]{3}$/', $series)
            || $number < 1 || !preg_match('/^\d{11}$/', $document)
            || trim($name) === '' || count($items) === 0
        ) {
            throw new DomainException('Datos de factura no validos');
        }
        foreach ($items as $line) {
            if (
                empty($line['code']) || empty($line['description']) ||
                !isset($line['quantity'], $line['net_unit_cents']) ||
                !is_int($line['quantity']) || $line['quantity'] <= 0 ||
                !is_int($line['net_unit_cents']) || $line['net_unit_cents'] < 1
            ) {
                throw new DomainException('Detalle de factura no valido');
            }
        }
        return new self($id, $type, $series, $number, $document, $name, $items);

    }
    public static function restore(array $row): self
    {
        $self = self::draft(
            $row['id'],
            $row['type'],
            $row['series'],
            $row['number'],
            $row['customer_document'],
            $row['customer_name'],
            $row['items']
        );
        $self->status = $row['status'];
        $self->sunatCode = $row['sunat_code'] ?? null;
        $self->sunatMessage = $row['sunat_message'] ?? null;
        return $self;
    }
    public function netCents(): int
    {
        return array_sum(array_map(fn($x) => $x['quantity'] * $x['net_unit_cents'], $this->items));
    }
    public function taxCents(): int
    {
        return array_sum(array_map(fn($x) => intdiv($x['quantity'] * $x['net_unit_cents'] * 18 +
            50, 100), $this->items));
    }
    public function totalCents(): int
    {
        return $this->netCents() + $this->taxCents();
    }
    public function status(): string
    {
        return $this->status;
    }
    public function markAccepted(string $code, string $message): void
    {
        if ($this->status !== 'DRAFT')
            throw new DomainException('Factura ya procesada');
        $this->status = 'ACCEPTED';
        $this->sunatCode = $code;
        $this->sunatMessage = $message;
    }
    public function markRejected(string $code, string $message): void
    {
        if ($this->status !== 'DRAFT')
            throw new DomainException('Factura ya procesada');
        $this->status = 'REJECTED';
        $this->sunatCode = $code;
        $this->sunatMessage = $message;
    }
    public function toArray(): array
    {
        return [
            'id' => $this->id,
            'type' => $this->type,
            'series' => $this->series,
            'number' => $this->number,
            'customer_document' => $this->customerDocument,
            'customer_name' => $this->customerName,
            'items' => $this->items,
            'net_cents' => $this->netCents(),
            'tax_cents' => $this->taxCents(),
            'total_cents' => $this->totalCents(),
            'status' => $this->status,
            'sunat_code' => $this->sunatCode,
            'sunat_message' => $this->sunatMessage,
        ];
    }
}