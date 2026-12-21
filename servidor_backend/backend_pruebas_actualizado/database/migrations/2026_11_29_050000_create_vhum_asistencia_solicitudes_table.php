<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('vhum_asistencia_solicitudes', function (Blueprint $table) {
            $table->bigIncrements('id');
            $table->unsignedBigInteger('empresa');
            $table->unsignedBigInteger('empleado_id');
            $table->string('tipo', 20);
            $table->date('fecha_desde');
            $table->date('fecha_hasta');
            $table->time('hora_inicio')->nullable();
            $table->time('hora_fin')->nullable();
            $table->text('detalle')->nullable();
            $table->string('estado', 20)->default('PENDIENTE');
            $table->unsignedBigInteger('creado_por');
            $table->unsignedBigInteger('revisado_por')->nullable();
            $table->dateTime('revisado_en')->nullable();
            $table->text('resolucion')->nullable();
            $table->unsignedBigInteger('cancelado_por')->nullable();
            $table->dateTime('cancelado_en')->nullable();
            $table->timestamps();

            $table->index(
                ['empresa', 'empleado_id', 'estado', 'fecha_desde', 'fecha_hasta'],
                'vhum_asist_solicitud_empleado_idx'
            );
            $table->index(
                ['empresa', 'estado', 'fecha_desde'],
                'vhum_asist_solicitud_revision_idx'
            );
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('vhum_asistencia_solicitudes');
    }
};
