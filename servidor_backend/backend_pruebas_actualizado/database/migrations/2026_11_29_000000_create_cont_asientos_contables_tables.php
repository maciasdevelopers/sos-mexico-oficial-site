<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('cont_asientos_contables', function (Blueprint $table) {
            $table->bigIncrements('id');
            $table->uuid('token_asiento')->unique();
            $table->unsignedBigInteger('empresa');
            $table->string('folio', 40);
            $table->date('fecha');
            $table->unsignedSmallInteger('ejercicio');
            $table->unsignedTinyInteger('mes');
            $table->string('tipo_poliza', 20);
            $table->string('concepto', 255);
            $table->text('observaciones')->nullable();
            $table->string('estado', 20)->default('BORRADOR');
            $table->string('origen_modulo', 40)->nullable();
            $table->string('origen_tipo_evento', 60)->nullable();
            $table->string('origen_token', 100)->nullable();
            $table->unsignedBigInteger('asiento_reversa_de')->nullable();
            $table->text('motivo_reversa')->nullable();
            $table->decimal('total_debe', 19, 4)->default(0);
            $table->decimal('total_haber', 19, 4)->default(0);
            $table->unsignedBigInteger('creado_por');
            $table->unsignedBigInteger('autorizado_por')->nullable();
            $table->dateTime('autorizado_en')->nullable();
            $table->timestamps();

            $table->unique(['empresa', 'folio'], 'cont_asiento_empresa_folio_unico');
            $table->unique(
                ['empresa', 'origen_modulo', 'origen_tipo_evento', 'origen_token'],
                'cont_asiento_origen_unico'
            );
            $table->unique(['empresa', 'asiento_reversa_de'], 'cont_asiento_reversa_unica');
            $table->index(['empresa', 'fecha']);
            $table->index(['empresa', 'estado', 'fecha']);
        });

        Schema::create('cont_asientos_contables_movimientos', function (Blueprint $table) {
            $table->bigIncrements('id');
            $table->unsignedBigInteger('asiento_id');
            $table->unsignedSmallInteger('numero_linea');
            $table->uuid('cuenta_token');
            $table->unsignedBigInteger('cuenta_id');
            $table->string('cuenta_origen', 20);
            $table->string('concepto', 255)->nullable();
            $table->decimal('debe', 19, 4)->default(0);
            $table->decimal('haber', 19, 4)->default(0);
            $table->string('referencia_origen', 100)->nullable();
            $table->timestamps();

            $table->foreign('asiento_id', 'cont_asiento_mov_asiento_fk')
                ->references('id')
                ->on('cont_asientos_contables')
                ->cascadeOnDelete();
            $table->unique(['asiento_id', 'numero_linea'], 'cont_asiento_mov_linea_unica');
            $table->index('cuenta_token', 'cont_asiento_mov_cuenta_idx');
        });

        Schema::create('cont_asientos_configuracion', function (Blueprint $table) {
            $table->bigIncrements('id');
            $table->unsignedBigInteger('empresa');
            $table->string('evento', 60);
            $table->string('clave_regla', 80);
            $table->uuid('cuenta_token');
            $table->string('lado', 5);
            $table->boolean('activo')->default(true);
            $table->timestamps();

            $table->unique(
                ['empresa', 'evento', 'clave_regla'],
                'cont_asiento_config_empresa_evento_clave_unica'
            );
            $table->index(['empresa', 'evento', 'activo']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('cont_asientos_configuracion');
        Schema::dropIfExists('cont_asientos_contables_movimientos');
        Schema::dropIfExists('cont_asientos_contables');
    }
};
