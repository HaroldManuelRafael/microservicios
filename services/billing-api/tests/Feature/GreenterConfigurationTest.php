<?php
namespace Tests\Feature;
use App\Domain\Billing\Invoice;
use App\Infrastructure\Sunat\GreenterSunatGateway;
use RuntimeException;
use Tests\TestCase;
final class GreenterConfigurationTest extends TestCase
{
    public function test_no_permite_enviar_sin_certificado_pem(): void
    {
        config()->set('billing.greenter.env', 'beta');
        config()->set('billing.greenter.cert_path', 'storage/app/private/missing.pem');
        $invoice = Invoice::draft('id-1', '01', 'F001', 1, '20123456789', 'CLIENTE', [
            ['code' => 'P', 'description' => 'Pieza', 'quantity' => 1, 'net_unit_cents' => 100],
        ]);
        $this->expectException(RuntimeException::class);
        $this->expectExceptionMessage('Certificado PEM faltante');
        (new GreenterSunatGateway())->send($invoice);
    }
}