<?php
namespace App\Infrastructure\Persistence;
use Illuminate\Database\Eloquent\Model;
final class BillingDocumentModel extends Model
{
    protected $table = 'billing_documents';
    public $incrementing = false;
    protected $keyType = 'string';
    protected $guarded = [];
    protected $casts = [
        'items' => 'array',
        'number' => 'integer',
        'net_cents' => 'integer',
        'tax_cents' => 'integer',
        'total_cents' => 'integer'
    ];
}