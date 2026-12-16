<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
return new class extends Migration {
    public function up(): void
    {
        Schema::create('billing_documents', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->string('type', 2);
            $table->string('series', 4);
            $table->unsignedBigInteger('number');
            $table->string('customer_document', 20);
            $table->string('customer_name', 200);
            $table->jsonb('items');
            $table->bigInteger('net_cents');
            $table->bigInteger('tax_cents');
            $table->bigInteger('total_cents');
            $table->string('status', 20);
            $table->string('sunat_code', 30)->nullable();
            $table->text('sunat_message')->nullable();
            $table->timestampsTz();
            $table->unique(['type', 'series', 'number']);
        });
    }
    public function down(): void
    {
        Schema::dropIfExists('billing_documents');
    }
};