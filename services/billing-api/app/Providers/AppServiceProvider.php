<?php
namespace App\Providers;
use App\Application\Billing\InvoiceRepository;
use App\Application\Billing\SunatGateway;
use App\Infrastructure\Persistence\EloquentInvoiceRepository;
use App\Infrastructure\Sunat\FakeSunatGateway;
use App\Infrastructure\Sunat\GreenterSunatGateway;
use Illuminate\Support\ServiceProvider;
use RuntimeException;
final class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        $this->app->bind(InvoiceRepository::class, EloquentInvoiceRepository::class);
        $this->app->bind(SunatGateway::class, function () {
            if (config('billing.gateway') === 'fake')
                return new FakeSunatGateway();
            if (config('billing.gateway') === 'greenter')
                return new GreenterSunatGateway();
            throw new RuntimeException('BILLING_GATEWAY no soportado');
        });
    }
    public function boot(): void
    {
    }
}