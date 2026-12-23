<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('vhum_asistencia_marcaciones')) {
            $hasAutomaticFlag = Schema::hasColumn('vhum_asistencia_marcaciones', 'es_automatico');
            Schema::table('vhum_asistencia_marcaciones', function (Blueprint $table) use ($hasAutomaticFlag) {
                $table->unsignedBigInteger('registrado_por')->nullable()->change();
                if (!$hasAutomaticFlag) {
                    $table->boolean('es_automatico')->default(false);
                }
            });
        }

        if (Schema::hasTable('vhum_asistencia_incidencias')) {
            $hasAutomaticFlag = Schema::hasColumn('vhum_asistencia_incidencias', 'es_automatico');
            Schema::table('vhum_asistencia_incidencias', function (Blueprint $table) use ($hasAutomaticFlag) {
                $table->unsignedBigInteger('creado_por')->nullable()->change();
                if (!$hasAutomaticFlag) {
                    $table->boolean('es_automatico')->default(false);
                }
            });
        }

        if (Schema::hasTable('vhum_asistencia_solicitudes')
            && Schema::hasColumn('vhum_asistencia_solicitudes', 'creado_por')) {
            Schema::table('vhum_asistencia_solicitudes', function (Blueprint $table) {
                $table->unsignedBigInteger('creado_por')->nullable()->change();
            });
        }

        if (Schema::hasTable('vhum_empleados_catalogo')) {
            $hasTokenColumn = Schema::hasColumn('vhum_empleados_catalogo', 'token_dispositivo_firebase');
            Schema::table('vhum_empleados_catalogo', function (Blueprint $table) use ($hasTokenColumn) {
                if ($hasTokenColumn) {
                    $table->text('token_dispositivo_firebase')->nullable()->change();
                } else {
                    $table->text('token_dispositivo_firebase')->nullable();
                }
            });
        }

        Schema::create('vhum_empleados_notificaciones_push', function (Blueprint $table) {
            $table->bigIncrements('id');
            $table->unsignedBigInteger('empresa');
            $table->unsignedBigInteger('empleado_id');
            $table->date('fecha_local');
            $table->string('tipo', 40);
            $table->dateTime('programada_para');
            $table->dateTime('vence_en');
            $table->string('estado', 20)->default('PENDIENTE');
            $table->unsignedTinyInteger('intentos')->default(0);
            $table->string('ultimo_error', 100)->nullable();
            $table->dateTime('enviada_en')->nullable();
            $table->timestamps();

            $table->unique(
                ['empresa', 'empleado_id', 'fecha_local', 'tipo'],
                'vhum_emp_push_evento_unico'
            );
            $table->index(
                ['estado', 'programada_para', 'vence_en'],
                'vhum_emp_push_pendientes_idx'
            );
        });
    }

    public function down(): void
    {
        if (Schema::hasTable('vhum_empleados_notificaciones_push')
            && DB::table('vhum_empleados_notificaciones_push')->exists()) {
            throw new \RuntimeException(
                'Cannot drop vhum_empleados_notificaciones_push while notification history exists.'
            );
        }

        foreach ([
            'vhum_asistencia_marcaciones',
            'vhum_asistencia_incidencias',
        ] as $tableName) {
            if (Schema::hasTable($tableName)
                && Schema::hasColumn($tableName, 'es_automatico')
                && DB::table($tableName)->where('es_automatico', true)->exists()) {
                throw new \RuntimeException(
                    "Cannot remove {$tableName}.es_automatico while automatic records exist."
                );
            }
        }

        Schema::dropIfExists('vhum_empleados_notificaciones_push');

        if (Schema::hasTable('vhum_asistencia_marcaciones')
            && Schema::hasColumn('vhum_asistencia_marcaciones', 'es_automatico')) {
            Schema::table('vhum_asistencia_marcaciones', function (Blueprint $table) {
                $table->dropColumn('es_automatico');
            });
        }

        if (Schema::hasTable('vhum_asistencia_incidencias')
            && Schema::hasColumn('vhum_asistencia_incidencias', 'es_automatico')) {
            Schema::table('vhum_asistencia_incidencias', function (Blueprint $table) {
                $table->dropColumn('es_automatico');
            });
        }

        // Conserva los campos ampliados y nullable: pueden contener datos de empleados.
    }
};
