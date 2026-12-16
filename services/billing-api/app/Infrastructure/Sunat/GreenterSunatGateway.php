<?php
namespace App\Infrastructure\Sunat;
use App\Application\Billing\SunatGateway;
use App\Domain\Billing\Invoice;
use Greenter\Model\Client\Client;
use Greenter\Model\Company\Address;
use Greenter\Model\Company\Company;
use Greenter\Model\Sale\FormaPagos\FormaPagoContado;
use Greenter\Model\Sale\Invoice as GreenterInvoice;
use Greenter\Model\Sale\SaleDetail;
use Greenter\See;
use Greenter\Ws\Services\SunatEndpoints;
use RuntimeException;
final class GreenterSunatGateway implements SunatGateway
{
    public function send(Invoice $invoice): array
    {
        $issuer = config('billing.issuer');
        $cfg = config('billing.greenter');
        if (($cfg['env'] ?? 'beta') !== 'beta') {
            throw new RuntimeException('Produccion deshabilitada en este manual');
        }
        $path = base_path($cfg['cert_path']);
        if (!is_readable($path))
            throw new RuntimeException('Certificado PEM faltante');
        $data = $invoice->toArray();
        $see = new See();
        $see->setCertificate(file_get_contents($path));
        $see->setService(SunatEndpoints::FE_BETA);
        $see->setClaveSOL($issuer['ruc'], $cfg['sol_user'], $cfg['sol_password']);
        $address = (new Address())->setUbigueo($issuer['ubigeo'])
            ->setDepartamento($issuer['department'])
            ->setProvincia($issuer['province'])->setDistrito($issuer['district'])
            ->setDireccion($issuer['address'])->setCodLocal('0000');
        $company = (new Company())->setRuc($issuer['ruc'])
            ->setRazonSocial($issuer['name'])->setNombreComercial($issuer['trade'])
            ->setAddress($address);
        $client = (new Client())->setTipoDoc('6')
            ->setNumDoc($data['customer_document'])
            ->setRznSocial($data['customer_name']);
        $details = [];
        foreach ($data['items'] as $line) {
            $net = $line['quantity'] * $line['net_unit_cents'] / 100;
            $tax = round($net * .18, 2);
            $details[] = (new SaleDetail())
                ->setCodProducto($line['code'])->setUnidad('NIU')
                ->setCantidad($line['quantity'])->setDescripcion($line['description'])
                ->setMtoValorUnitario($line['net_unit_cents'] / 100)
                ->setMtoBaseIgv($net)->setPorcentajeIgv(18.0)
                ->setIgv($tax)->setTipAfeIgv('10')->setTotalImpuestos($tax)
                ->setMtoValorVenta($net)
                ->setMtoPrecioUnitario(round($line['net_unit_cents'] * 1.18 / 100, 2));
        }
        $bill = (new GreenterInvoice())
            ->setUblVersion('2.1')->setTipoOperacion('0101')
            ->setTipoDoc('01')->setSerie($data['series'])
            ->setCorrelativo((string) $data['number'])
            ->setFechaEmision(new \DateTime('now', new \DateTimeZone('America/Lima')))
            ->setFormaPago(new FormaPagoContado())->setTipoMoneda('PEN')
            ->setCompany($company)->setClient($client)
            ->setMtoOperGravadas($data['net_cents'] / 100)
            ->setMtoIGV($data['tax_cents'] / 100)
            ->setTotalImpuestos($data['tax_cents'] / 100)
            ->setValorVenta($data['net_cents'] / 100)
            ->setSubTotal($data['total_cents'] / 100)
            ->setMtoImpVenta($data['total_cents'] / 100)
            ->setMtoImpVenta($data[''] / 100)
            ->setDetails($details);
        $result = $see->send($bill);
        // Guardar XML firmado incluso ante errores recuperables. Proteger artefactos.
        $xml = $see->getFactory()->getLastXml();
        if ($xml)
            \Illuminate\Support\Facades\Storage::disk('local')->put('billing/' . $data['id'] . '.xml', $xml);
        if (!$result->isSuccess()) {
            $error = $result->getError();
            // Un fallo de red no equivale a un rechazo tributario definitivo.
            throw new RuntimeException('Estado de SUNAT indeterminado: ' . ($error?->getMessage() ??
                'sin respuesta'));
        }
        \Illuminate\Support\Facades\Storage::disk('local')->put(
            'billing/R-' . $data['id'] . '.zip',
            $result->getCdrZip()
        );
        $cdr = $result->getCdrResponse();
        return [
            'accepted' => (string) $cdr->getCode() === '0',
            'code' => (string) $cdr->getCode(),
            'message' => (string) $cdr->getDescription(),
        ];
    }
}