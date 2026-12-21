<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('ingresos_cfdi_sat', function (Blueprint $table) {
            $table->bigIncrements('id');
            $table->uuid('token_factura')->unique();
            $table->unsignedBigInteger('empresa');
            $table->uuid('request_token');
            $table->char('request_hash', 64);
            $table->string('folio', 40);
            $table->string('serie', 25)->nullable();
            $table->dateTime('fecha_emision');
            $table->string('emisor_rfc', 13);
            $table->string('receptor_rfc', 13);
            $table->char('moneda', 3);
            $table->decimal('total', 19, 2);
            $table->string('entorno', 12);
            $table->string('estado', 25)->default('EN_PROCESO');
            $table->string('validacion_xml', 20)->default('PENDIENTE');
            $table->string('facturama_id', 100)->nullable();
            $table->uuid('uuid_sat')->nullable()->unique();
            $table->longText('xml')->nullable();
            $table->text('mensaje_error')->nullable();
            $table->unsignedBigInteger('creado_por');
            $table->timestamps();

            $table->unique(['empresa', 'request_token'], 'ingresos_cfdi_sat_request_unico');
            $table->unique(['empresa', 'folio'], 'ingresos_cfdi_sat_folio_unico');
            $table->index(['empresa', 'estado', 'fecha_emision'], 'ingresos_cfdi_sat_estado_fecha_idx');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('ingresos_cfdi_sat');
    }
};
