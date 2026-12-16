<?php
use App\Http\Controllers\InvoiceController;
use Illuminate\Support\Facades\Route;
Route::prefix('facturacion')->group(function (): void {
    Route::post('/comprobantes', [InvoiceController::class, 'store']);
    Route::get('/comprobantes/{id}', [InvoiceController::class, 'show']);
    Route::post('/comprobantes/{id}/enviar', [InvoiceController::class, 'send']);
});