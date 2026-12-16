<?php
namespace Tests\Unit\Sunat;
use App\Domain\Billing\Invoice;
use App\Infrastructure\Sunat\FakeSunatGateway;
use PHPUnit\Framework\TestCase;
final class FakeGatewayTest extends TestCase
{
    public function test_confirmacion_simulada(): void
    {
        $invoice = Invoice::draft(
            'test',
            '01',
            'F001',
            1,
            '20123456789',
            'CLIENTE',
            [['code' => 'P', 'description' => 'Producto', 'quantity' => 1, 'net_unit_cents' => 100]]
        );
        $response = (new FakeSunatGateway())->send($invoice);
        self::assertTrue($response['accepted']);
        self::assertSame('0', $response['code']);
    }
}