<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('vhum_asistencia_jornadas', function (Blueprint $table) {
            $table->bigIncrements('id');
            $table->unsignedBigInteger('empresa');
            $table->string('nombre', 100);
            $table->unsignedSmallInteger('tolerancia_minutos')->default(0);
            $table->boolean('activa')->default(true);
            $table->unsignedBigInteger('creado_por');
            $table->timestamps();

            $table->unique(['empresa', 'nombre'], 'vhum_asist_jornada_nombre_unico');
            $table->index(['empresa', 'activa'], 'vhum_asist_jornada_empresa_activa_idx');
        });

        Schema::create('vhum_asistencia_jornada_dias', function (Blueprint $table) {
            $table->bigIncrements('id');
            $table->unsignedBigInteger('jornada_id');
            $table->unsignedTinyInteger('dia_semana');
            $table->time('hora_entrada');
            $table->time('hora_salida');
            $table->time('inicio_comida')->nullable();
            $table->time('fin_comida')->nullable();
            $table->timestamps();

            $table->foreign('jornada_id', 'vhum_asist_dias_jornada_fk')
                ->references('id')->on('vhum_asistencia_jornadas')->cascadeOnDelete();
            $table->unique(['jornada_id', 'dia_semana'], 'vhum_asist_dia_unico');
        });

        Schema::create('vhum_asistencia_asignaciones', function (Blueprint $table) {
            $table->bigIncrements('id');
            $table->unsignedBigInteger('empresa');
            $table->unsignedBigInteger('empleado_id');
            $table->unsignedBigInteger('jornada_id');
            $table->date('vigente_desde');
            $table->date('vigente_hasta')->nullable();
            $table->unsignedBigInteger('creado_por');
            $table->timestamps();

            $table->foreign('jornada_id', 'vhum_asist_asig_jornada_fk')
                ->references('id')->on('vhum_asistencia_jornadas')->restrictOnDelete();
            $table->index(['empresa', 'empleado_id', 'vigente_desde', 'vigente_hasta'], 'vhum_asist_asig_vigencia_idx');
            $table->index(['empresa', 'jornada_id'], 'vhum_asist_asig_jornada_idx');
        });

        Schema::create('vhum_asistencia_marcaciones', function (Blueprint $table) {
            $table->bigIncrements('id');
            $table->unsignedBigInteger('empresa');
            $table->unsignedBigInteger('empleado_id');
            $table->date('fecha_local');
            $table->string('tipo', 20);
            $table->dateTime('marcado_en');
            $table->uuid('request_token');
            $table->unsignedBigInteger('registrado_por');
            $table->timestamps();

            $table->unique(['empresa', 'request_token'], 'vhum_asist_marca_request_unico');
            $table->unique(['empresa', 'empleado_id', 'fecha_local', 'tipo'], 'vhum_asist_marca_tipo_unico');
            $table->index(['empresa', 'fecha_local', 'empleado_id'], 'vhum_asist_marca_reporte_idx');
        });

        Schema::create('vhum_asistencia_incidencias', function (Blueprint $table) {
            $table->bigIncrements('id');
            $table->unsignedBigInteger('empresa');
            $table->unsignedBigInteger('empleado_id');
            $table->date('fecha_local');
            $table->string('tipo', 30);
            $table->unsignedSmallInteger('minutos')->default(0);
            $table->string('estado', 20)->default('PENDIENTE');
            $table->text('justificacion')->nullable();
            $table->unsignedBigInteger('justificada_por')->nullable();
            $table->dateTime('justificada_en')->nullable();
            $table->text('resolucion')->nullable();
            $table->unsignedBigInteger('resuelta_por')->nullable();
            $table->dateTime('resuelta_en')->nullable();
            $table->unsignedBigInteger('creado_por');
            $table->timestamps();

            $table->unique(['empresa', 'empleado_id', 'fecha_local', 'tipo'], 'vhum_asist_incidencia_unica');
            $table->index(['empresa', 'fecha_local', 'estado'], 'vhum_asist_incidencia_estado_idx');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('vhum_asistencia_incidencias');
        Schema::dropIfExists('vhum_asistencia_marcaciones');
        Schema::dropIfExists('vhum_asistencia_asignaciones');
        Schema::dropIfExists('vhum_asistencia_jornada_dias');
        Schema::dropIfExists('vhum_asistencia_jornadas');
    }
};
