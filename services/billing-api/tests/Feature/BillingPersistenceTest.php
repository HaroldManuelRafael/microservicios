<?php
namespace Tests\Feature;
use App\Domain\Billing\Invoice;
use App\Infrastructure\Persistence\EloquentInvoiceRepository;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;
final class BillingPersistenceTest extends TestCase
{
    use RefreshDatabase;
    public function test_guarda_y_recupera_comprobante_en_postgres(): void
    {
        $repo = new EloquentInvoiceRepository();
        $invoice = Invoice::draft(
            '8a4e5993-66a5-4d19-bdf0-3b3ce450edaa',
            '01',
            'F001',
            7,
            '20123456789',
            'CLIENTE',
            [
                ['code' => 'A', 'description' => 'Pieza', 'quantity' => 2, 'net_unit_cents' => 1000],
            ]
        );
        $repo->save($invoice);
        self::assertSame(2360, $repo->find($invoice->toArray()['id'])->totalCents());
        $this->assertDatabaseHas('billing_documents', ['series' => 'F001', 'number' => 7]);
    }
}