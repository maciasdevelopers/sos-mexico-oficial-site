<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    private const NULLABLE_COLUMNS = [
        'vhum_reloj_passkeys' => ['usuario_id'],
        'vhum_asistencia_marcaciones' => ['registrado_por'],
        'vhum_asistencia_incidencias' => ['creado_por'],
        'vhum_asistencia_solicitudes' => ['creado_por'],
    ];

    public function up(): void
    {
        foreach (self::NULLABLE_COLUMNS as $tableName => $columns) {
            if (!Schema::hasTable($tableName)) {
                continue;
            }

            foreach ($columns as $columnName) {
                if (Schema::hasColumn($tableName, $columnName)) {
                    Schema::table($tableName, function (Blueprint $table) use ($columnName) {
                        $table->unsignedBigInteger($columnName)->nullable()->change();
                    });
                }
            }
        }
    }

    public function down(): void
    {
        foreach (self::NULLABLE_COLUMNS as $tableName => $columns) {
            if (!Schema::hasTable($tableName)) {
                continue;
            }

            foreach ($columns as $columnName) {
                if (!Schema::hasColumn($tableName, $columnName)) {
                    continue;
                }
                if (DB::table($tableName)->whereNull($columnName)->exists()) {
                    throw new RuntimeException(
                        "Cannot restore {$tableName}.{$columnName} as required while null values exist."
                    );
                }
            }
        }

        foreach (self::NULLABLE_COLUMNS as $tableName => $columns) {
            if (!Schema::hasTable($tableName)) {
                continue;
            }
            foreach ($columns as $columnName) {
                if (!Schema::hasColumn($tableName, $columnName)) {
                    continue;
                }
                Schema::table($tableName, function (Blueprint $table) use ($columnName) {
                    $table->unsignedBigInteger($columnName)->nullable(false)->change();
                });
            }
        }
    }
};
