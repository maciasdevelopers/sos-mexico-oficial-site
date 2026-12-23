<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('vhum_asistencia_evidencias', function (Blueprint $table) {
            $table->bigIncrements('id');
            $table->unsignedBigInteger('empresa');
            $table->unsignedBigInteger('empleado_id');
            $table->unsignedBigInteger('solicitud_id')->nullable();
            $table->unsignedBigInteger('incidencia_id')->nullable();
            $table->string('archivo_original', 255);
            $table->string('ruta_archivo', 512);
            $table->string('mime_type', 100);
            $table->unsignedBigInteger('tamano_bytes');
            $table->text('nota')->nullable();
            $table->string('estado', 20)->default('PENDIENTE');
            $table->text('resolucion')->nullable();
            $table->unsignedBigInteger('revisado_por')->nullable();
            $table->dateTime('revisado_en')->nullable();
            $table->timestamps();

            $table->foreign('solicitud_id', 'vhum_asist_evid_solicitud_fk')
                ->references('id')->on('vhum_asistencia_solicitudes')->cascadeOnDelete();
            $table->foreign('incidencia_id', 'vhum_asist_evid_incidencia_fk')
                ->references('id')->on('vhum_asistencia_incidencias')->cascadeOnDelete();
            $table->index(
                ['empresa', 'empleado_id', 'created_at'],
                'vhum_asist_evid_empleado_idx'
            );
            $table->index(
                ['empresa', 'estado', 'created_at'],
                'vhum_asist_evid_revision_idx'
            );
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('vhum_asistencia_evidencias');
    }
};
