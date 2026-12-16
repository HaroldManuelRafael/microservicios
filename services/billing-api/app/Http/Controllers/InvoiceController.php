<?php
namespace App\Http\Controllers;
use App\Application\Billing\CreateDraft;
use App\Application\Billing\InvoiceRepository;
use App\Application\Billing\SendInvoice;
use App\Http\Requests\StoreInvoiceRequest;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Str;
final class InvoiceController extends Controller
{
    public function store(StoreInvoiceRequest $request, CreateDraft $useCase): JsonResponse
    {
        $data = $request->validated();
        $data['id'] = (string) Str::uuid();
        return response()->json($useCase->execute($data)->toArray(), 201);
    }
    public function show(string $id, InvoiceRepository $repo): JsonResponse
    {
        $invoice = $repo->find($id);
        return $invoice ? response()->json($invoice->toArray())
            : response()->json(['error' => 'No encontrado'], 404);
    }
    public function send(string $id, SendInvoice $useCase): JsonResponse
    {
        try {
            return response()->json($useCase->execute($id)->toArray());
        } catch (\DomainException $e) {
            return response()->json(['error' => $e->getMessage()], 409);
        }
    }
}