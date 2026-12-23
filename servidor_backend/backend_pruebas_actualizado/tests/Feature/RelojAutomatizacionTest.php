<?php

namespace Tests\Feature;

use App\Http\Controllers\VHUM_RelojChecadorController;
use App\Services\RelojAutomatizacionService;
use App\Services\FirebaseService;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

class RelojAutomatizacionTest extends TestCase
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

        Schema::create('main_empresas', function ($table) {
            $table->bigIncrements('id');
            $table->boolean('status_empresa')->default(true);
            $table->string('zona_horaria')->nullable();
        });
        Schema::create('vhum_empleados_catalogo', function ($table) {
            $table->bigIncrements('id');
            $table->unsignedBigInteger('empleado_empresa');
            $table->boolean('status')->default(true);
            $table->boolean('causa_baja')->default(false);
            $table->text('token_dispositivo_firebase')->nullable();
            $table->timestamps();
        });
        Schema::create('vhum_asistencia_jornadas', function ($table) {
            $table->bigIncrements('id');
            $table->string('nombre');
            $table->boolean('activa')->default(true);
            $table->unsignedSmallInteger('tolerancia_minutos')->default(0);
        });
        Schema::create('vhum_asistencia_asignaciones', function ($table) {
            $table->bigIncrements('id');
            $table->unsignedBigInteger('empresa');
            $table->unsignedBigInteger('empleado_id');
            $table->unsignedBigInteger('jornada_id');
            $table->date('vigente_desde');
            $table->date('vigente_hasta')->nullable();
        });
        Schema::create('vhum_asistencia_jornada_dias', function ($table) {
            $table->bigIncrements('id');
            $table->unsignedBigInteger('jornada_id');
            $table->unsignedTinyInteger('dia_semana');
            $table->time('hora_entrada');
            $table->time('hora_salida');
        });
        Schema::create('vhum_asistencia_marcaciones', function ($table) {
            $table->bigIncrements('id');
            $table->unsignedBigInteger('empresa');
            $table->unsignedBigInteger('empleado_id');
            $table->date('fecha_local');
            $table->string('tipo', 20);
            $table->dateTime('marcado_en');
            $table->uuid('request_token');
            $table->unsignedBigInteger('registrado_por')->nullable();
            $table->boolean('es_automatico')->default(false);
            $table->timestamps();
            $table->unique(['empresa', 'empleado_id', 'fecha_local', 'tipo']);
        });
        Schema::create('vhum_asistencia_incidencias', function ($table) {
            $table->bigIncrements('id');
            $table->unsignedBigInteger('empresa');
            $table->unsignedBigInteger('empleado_id');
            $table->date('fecha_local');
            $table->string('tipo', 30);
            $table->unsignedSmallInteger('minutos')->default(0);
            $table->string('estado', 20)->default('PENDIENTE');
            $table->unsignedBigInteger('creado_por')->nullable();
            $table->boolean('es_automatico')->default(false);
            $table->timestamps();
            $table->unique(['empresa', 'empleado_id', 'fecha_local', 'tipo']);
        });
        Schema::create('vhum_asistencia_solicitudes', function ($table) {
            $table->bigIncrements('id');
            $table->unsignedBigInteger('empresa');
            $table->unsignedBigInteger('empleado_id');
            $table->string('tipo', 20);
            $table->date('fecha_desde');
            $table->date('fecha_hasta');
            $table->time('hora_inicio')->nullable();
            $table->time('hora_fin')->nullable();
            $table->string('estado', 20);
        });
        Schema::create('vhum_empleados_notificaciones_push', function ($table) {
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
            $table->unique(['empresa', 'empleado_id', 'fecha_local', 'tipo']);
        });

        DB::table('main_empresas')->insert([
            'id' => 22,
            'status_empresa' => true,
            'zona_horaria' => 'America/Mexico_City',
        ]);
        DB::table('vhum_empleados_catalogo')->insert([
            'id' => 33,
            'empleado_empresa' => 22,
            'status' => true,
            'causa_baja' => false,
        ]);
        DB::table('vhum_asistencia_jornadas')->insert([
            'id' => 44,
            'nombre' => 'Jornada diurna',
            'activa' => true,
        ]);
        DB::table('vhum_asistencia_asignaciones')->insert([
            'empresa' => 22,
            'empleado_id' => 33,
            'jornada_id' => 44,
            'vigente_desde' => '2026-12-01',
            'vigente_hasta' => null,
        ]);
        DB::table('vhum_asistencia_jornada_dias')->insert([
            'jornada_id' => 44,
            'dia_semana' => 2,
            'hora_entrada' => '08:00:00',
            'hora_salida' => '17:00:00',
        ]);

        Carbon::setTestNow(Carbon::parse('2026-12-22 08:26:00', 'America/Mexico_City'));
    }

    protected function tearDown(): void
    {
        Carbon::setTestNow();
        parent::tearDown();
    }

    public function test_missed_entry_is_created_only_once_after_the_grace_and_late_window(): void
    {
        $automatizacion = app(RelojAutomatizacionService::class);

        $primeraEjecucion = $automatizacion->procesar();
        $segundaEjecucion = $automatizacion->procesar();

        $this->assertSame(1, $primeraEjecucion['faltas']);
        $this->assertSame(0, $segundaEjecucion['faltas']);
        $this->assertSame(1, DB::table('vhum_asistencia_incidencias')
            ->where('tipo', 'FALTA')
            ->count());
    }

    public function test_missing_checkout_creates_one_automatic_checkout_and_incidence(): void
    {
        Carbon::setTestNow(Carbon::parse('2026-12-22 17:15:00', 'America/Mexico_City'));
        DB::table('vhum_asistencia_marcaciones')->insert([
            'empresa' => 22,
            'empleado_id' => 33,
            'fecha_local' => '2026-12-22',
            'tipo' => 'ENTRADA',
            'marcado_en' => Carbon::parse('2026-12-22 08:00:00', 'America/Mexico_City')
                ->utc()
                ->format('Y-m-d H:i:s'),
            'request_token' => '7f371433-4026-43f3-a931-594196c34a4e',
            'registrado_por' => null,
            'es_automatico' => false,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $automatizacion = app(RelojAutomatizacionService::class);
        $primeraEjecucion = $automatizacion->procesar();
        $segundaEjecucion = $automatizacion->procesar();

        $salida = DB::table('vhum_asistencia_marcaciones')->where('tipo', 'SALIDA')->first();
        $this->assertSame(1, $primeraEjecucion['salidas_automaticas']);
        $this->assertSame(0, $segundaEjecucion['salidas_automaticas']);
        $this->assertNotNull($salida);
        $this->assertTrue((bool) $salida->es_automatico);
        $this->assertSame(1, DB::table('vhum_asistencia_incidencias')
            ->where('tipo', 'OLVIDO_SALIDA')
            ->count());
    }

    public function test_push_token_is_saved_only_for_the_authenticated_employee(): void
    {
        $rutaToken = collect(app('router')->getRoutes())->first(
            fn($ruta) => str_ends_with(
                $ruta->uri(),
                'vhum_reloj_checador_trabajador/notificaciones/token'
            )
        );
        $this->assertNotNull($rutaToken);
        $this->assertContains('reloj.empleado', $rutaToken->gatherMiddleware());

        $request = Request::create('/api/vhum_reloj_checador_trabajador/notificaciones/token', 'POST', [
            'token_dispositivo_firebase' => str_repeat('f', 32),
        ]);
        $request->attributes->set('reloj_empleado', (object) [
            'empresa_id' => 22,
            'id' => 33,
        ]);

        $response = app(VHUM_RelojChecadorController::class)
            ->registrarTokenNotificacion($request);

        $this->assertSame('success', $response->getData()->status);
        $this->assertSame(
            str_repeat('f', 32),
            DB::table('vhum_empleados_catalogo')->where('id', 33)->value('token_dispositivo_firebase')
        );
    }

    public function test_exit_reminder_is_sent_once_fifteen_minutes_before_shift_end(): void
    {
        Carbon::setTestNow(Carbon::parse('2026-12-22 16:45:00', 'America/Mexico_City'));
        DB::table('vhum_empleados_catalogo')
            ->where('id', 33)
            ->update(['token_dispositivo_firebase' => str_repeat('f', 32)]);
        DB::table('vhum_asistencia_marcaciones')->insert([
            'empresa' => 22,
            'empleado_id' => 33,
            'fecha_local' => '2026-12-22',
            'tipo' => 'ENTRADA',
            'marcado_en' => Carbon::parse('2026-12-22 08:00:00', 'America/Mexico_City')
                ->utc()
                ->format('Y-m-d H:i:s'),
            'request_token' => 'a267cf77-ea72-4664-9c0e-af9560f64036',
            'registrado_por' => null,
            'es_automatico' => false,
            'created_at' => now(),
            'updated_at' => now(),
        ]);
        $firebase = \Mockery::mock(FirebaseService::class);
        $firebase->shouldReceive('sendNotification')
            ->once()
            ->with(
                str_repeat('f', 32),
                'Recuerda registrar tu salida',
                'Tu jornada termina pronto. Recuerda registrar tu salida en el reloj checador.'
            );
        $this->app->instance(FirebaseService::class, $firebase);

        $automatizacion = app(RelojAutomatizacionService::class);
        $primeraEjecucion = $automatizacion->procesar();
        $segundaEjecucion = $automatizacion->procesar();

        $this->assertSame(1, $primeraEjecucion['recordatorios_enviados']);
        $this->assertSame(0, $segundaEjecucion['recordatorios_enviados']);
        $this->assertSame('ENVIADA', DB::table('vhum_empleados_notificaciones_push')
            ->value('estado'));
    }
}
