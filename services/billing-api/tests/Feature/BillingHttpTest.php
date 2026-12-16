<?php
namespace Tests\Feature;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;
final class BillingHttpTest extends TestCase
{
    use RefreshDatabase;
    public function test_crear_consultar_y_enviar_factura(): void
    {
        $response = $this->postJson('/api/facturacion/comprobantes', [
            'type' => '01',
            'series' => 'F001',
            'number' => 98,
            'customer_document' => '20123456789',
            'customer_name' => 'CLIENTE',
            'items' => [['code' => 'A', 'description' => 'Pieza', 'quantity' => 1, 'net_unit_cents' => 10000]],
        ])->assertCreated()->assertJsonPath('total_cents', 11800);
        $id = $response->json('id');
        $this->getJson('/api/facturacion/comprobantes/' . $id)->assertOk();
        $this->postJson('/api/facturacion/comprobantes/' . $id . '/enviar')
            ->assertOk()->assertJsonPath('status', 'ACCEPTED');
    }
    public function test_rechaza_cantidad_cero(): void
    {
        $this->postJson('/api/facturacion/comprobantes', [
            'type' => '01',
            'series' => 'F001',
            'number' => 99,
            'customer_document' => '20123456789',
            'customer_name' => 'CLIENTE',
            'items' => [['code' => 'A', 'description' => 'Pieza', 'quantity' => 0, 'net_unit_cents' => 100]],
        ])->assertUnprocessable()->assertJsonValidationErrors('items.0.quantity');
    }
}