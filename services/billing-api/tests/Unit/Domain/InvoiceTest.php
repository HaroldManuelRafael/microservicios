<?php
namespace Tests\Unit\Domain;
use App\Domain\Billing\Invoice;
use DomainException;
use PHPUnit\Framework\TestCase;
final class InvoiceTest extends TestCase
{
    public function test_calcula_igv_y_total_en_centimos(): void
    {
        $invoice = Invoice::draft(
            'id-1',
            '01',
            'F001',
            1,
            '20123456789',
            'CLIENTE DEMO',
            [
                [
                    'code' => 'P001',
                    'description' => 'Tijeras',
                    'quantity' => 2,
                    'net_unit_cents' => 5000
                ]
            ]
        );
        self::assertSame(10000, $invoice->netCents());
        self::assertSame(1800, $invoice->taxCents());
        self::assertSame(11800, $invoice->totalCents());
        self::assertSame('DRAFT', $invoice->status());
    }
    public function test_no_acepta_cantidades_invalidas(): void
    {
        $this->expectException(DomainException::class);
        Invoice::draft(
            'id-2',
            '01',
            'F001',
            2,
            '20123456789',
            'CLIENTE',
            [
                [
                    'code' => 'P001',
                    'description' => 'Pieza',
                    'quantity' => 0,
                    'net_unit_cents' => 100
                ]
            ]
        );
    }
}