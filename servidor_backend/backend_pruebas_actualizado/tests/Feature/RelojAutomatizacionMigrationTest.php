<?php

namespace Tests\Feature;

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

class RelojAutomatizacionMigrationTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        config([
            'database.default' => 'sqlite',
            'database.connections.sqlite.driver' => 'sqlite',
            'database.connections.sqlite.database' => ':memory:',
            'database.connections.sqlite.prefix' => '',
            'database.connections.sqlite.foreign_key_constraints' => true,
        ]);
        DB::setDefaultConnection('sqlite');
        DB::purge('sqlite');

        Schema::create('vhum_asistencia_marcaciones', function ($table) {
            $table->bigIncrements('id');
            $table->unsignedBigInteger('registrado_por');
        });
        Schema::create('vhum_asistencia_incidencias', function ($table) {
            $table->bigIncrements('id');
            $table->unsignedBigInteger('creado_por');
        });
        Schema::create('vhum_asistencia_solicitudes', function ($table) {
            $table->bigIncrements('id');
            $table->unsignedBigInteger('creado_por');
        });
        Schema::create('vhum_empleados_catalogo', function ($table) {
            $table->bigIncrements('id');
            $table->string('token_dispositivo_firebase')->nullable();
        });
    }

    public function test_migration_allows_system_records_and_creates_push_outbox(): void
    {
        $migration = require base_path(
            'database/migrations/2026_12_22_100000_add_reloj_automatic_attendance_and_push.php'
        );
        $migration->up();

        DB::table('vhum_asistencia_marcaciones')->insert([
            'registrado_por' => null,
            'es_automatico' => true,
        ]);
        DB::table('vhum_asistencia_incidencias')->insert([
            'creado_por' => null,
            'es_automatico' => true,
        ]);
        DB::table('vhum_asistencia_solicitudes')->insert(['creado_por' => null]);

        $this->assertTrue(Schema::hasTable('vhum_empleados_notificaciones_push'));
        $this->assertSame(
            'text',
            Schema::getColumnType('vhum_empleados_catalogo', 'token_dispositivo_firebase')
        );
        $this->assertTrue((bool) DB::table('vhum_asistencia_marcaciones')->value('es_automatico'));
        $this->assertTrue((bool) DB::table('vhum_asistencia_incidencias')->value('es_automatico'));
    }
}
