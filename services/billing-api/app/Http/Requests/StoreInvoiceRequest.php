<?php
namespace App\Http\Requests;
use Illuminate\Foundation\Http\FormRequest;
final class StoreInvoiceRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    } // Solo laboratorio protegido por red.
    public function rules(): array
    {
        return [
            'type' => ['required', 'in:01'],
            'series' => ['required', 'regex:/^F[A-Z0-9]{3}$/'],
            'number' => ['required', 'integer', 'min:1'],
            'customer_document' => ['required', 'digits:11'],
            'customer_name' => ['required', 'string', 'max:200'],
            'items' => ['required', 'array', 'min:1'],
            'items.*.code' => ['required', 'string', 'max:60'],
            'items.*.description' => ['required', 'string', 'max:200'],
            'items.*.quantity' => ['required', 'integer', 'min:1'],
            'items.*.net_unit_cents' => ['required', 'integer', 'min:1'],
        ];
    }
}
