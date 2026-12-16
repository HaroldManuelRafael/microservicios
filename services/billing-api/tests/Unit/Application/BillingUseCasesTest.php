<?php
namespace Tests\Unit\Application;
use App\Application\Billing\CreateDraft;
use App\Application\Billing\SendInvoice;
use App\Application\Billing\InvoiceRepository;
use App\Application\Billing\SunatGateway;
use App\Domain\Billing\Invoice;
use DomainException;
use PHPUnit\Framework\TestCase;
final class BillingUseCasesTest extends TestCase
{
    private function repository(): InvoiceRepository
    {
        return new class implements InvoiceRepository {
            private array $items = [];
            public function save(Invoice $invoice): void
            {
                $this->items[$invoice->toArray()['id']]
                    = $invoice;
            }
            public function find(string $id): ?Invoice
            {
                return $this->items[$id] ?? null;
            }
        };
    }
    public function test_crea_borrador_y_envia_con_gateway_falso(): void
    {
        $repo = $this->repository();
        $created = (new CreateDraft($repo))->execute([
            'id' => 'doc-001',
            'type' => '01',
            'series' => 'F001',
            'number' => 1,
            'customer_document' => '20123456789',
            'customer_name' => 'CLIENTE',
            'items' => [['code' => 'A', 'description' => 'Producto', 'quantity' => 1, 'net_unit_cents' => 10000]],
        ]);
        self::assertSame('DRAFT', $created->status());
        $gateway = new class implements SunatGateway {
            public function send(Invoice $invoice): array
            {
                return ['accepted' => true, 'code' => '0', 'message' => 'ACEPTADO'];
            }
        };
        $sent = (new SendInvoice($repo, $gateway))->execute('doc-001');
        self::assertSame('ACCEPTED', $sent->status());
        $this->expectException(DomainException::class);
        (new SendInvoice($repo, $gateway))->execute('doc-001');
    }
}
