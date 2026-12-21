<?php

namespace Tests\Feature;

use App\Helpers\JwtAuth;
use App\Services\RelojInvitaciones;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Schema;
use Mockery;
use Symfony\Component\HttpKernel\Exception\HttpException;
use Tests\TestCase;

class RelojInvitacionesTest extends TestCase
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
            'app.reloj_url' => 'https://reloj.example.test/activar_reloj_checador',
        ]);
        DB::setDefaultConnection('sqlite');
        DB::purge('sqlite');

        Schema::create('main_empresas', function ($table) {
            $table->bigIncrements('id');
            $table->string('empresa_token')->nullable();
            $table->boolean('status_empresa')->default(true);
            $table->unsignedBigInteger('persona')->nullable();
            $table->text('denominacion_rs')->nullable();
        });
        Schema::create('sos_personas', function ($table) {
            $table->bigIncrements('id');
            $table->text('nombre')->nullable();
            $table->text('paterno')->nullable();
            $table->text('materno')->nullable();
        });
        Schema::create('vhum_empleados_catalogo', function ($table) {
            $table->bigIncrements('id');
            $table->string('empleado_token');
            $table->unsignedBigInteger('empleado_empresa');
            $table->unsignedBigInteger('empleado_name');
            $table->text('correo')->nullable();
            $table->boolean('status')->default(true);
            $table->boolean('causa_baja')->default(false);
        });

        $migration = require base_path(
            'database/migrations/2026_12_18_000000_create_vhum_reloj_invitaciones_tables.php'
        );
        $migration->up();

        $this->crearDatosBase();
    }

    public function test_invitation_uses_stored_email_and_persists_only_token_hash(): void
    {
        $contenidoCorreo = '';
        Mail::shouldReceive('raw')
            ->once()
            ->withArgs(function (string $contenido, callable $configurarMensaje) use (&$contenidoCorreo): bool {
                $contenidoCorreo = $contenido;
                $mensaje = Mockery::mock();
                $mensaje->shouldReceive('to')->once()->with('empleado@example.test')->andReturnSelf();
                $mensaje->shouldReceive('subject')->once()->with('Invitación al reloj checador')->andReturnSelf();
                $configurarMensaje($mensaje);

                return true;
            });

        $this->app->make(RelojInvitaciones::class)->invitar(1, 7, 'empleado-token');

        $invitacion = DB::table('vhum_reloj_invitaciones')->first();
        $this->assertNotNull($invitacion);
        $this->assertNotNull($invitacion->sent_at);
        $this->assertSame('PENDIENTE', $invitacion->estado);
        $this->assertSame('EMAIL', $invitacion->canal);
        $this->assertSame(1, preg_match('/token=([a-f0-9]{64})/', $contenidoCorreo, $coincidencias));
        $this->assertSame(hash('sha256', $coincidencias[1]), $invitacion->token_hash);
        $this->assertStringNotContainsString($coincidencias[1], $invitacion->token_hash);
    }

    public function test_validation_returns_minimal_data_and_invitation_token_cannot_start_registration_twice(): void
    {
        $token = bin2hex(random_bytes(32));
        $invitacionId = DB::table('vhum_reloj_invitaciones')->insertGetId([
            'empresa' => 1,
            'empleado_id' => 1,
            'invitado_por' => 7,
            'token_hash' => hash('sha256', $token),
            'canal' => 'EMAIL',
            'estado' => 'PENDIENTE',
            'expires_at' => now()->addDay(),
            'sent_at' => now(),
            'created_at' => now(),
            'updated_at' => now(),
        ]);
        $servicio = $this->app->make(RelojInvitaciones::class);

        $this->assertSame([
            'employee_name' => 'Ada Lovelace',
            'company_name' => 'Empresa de prueba',
        ], $servicio->validarToken($token));

        $grant = $servicio->iniciarRegistro($token);
        $registro = DB::table('vhum_reloj_registro_grants')
            ->where('invitacion_id', $invitacionId)
            ->first();

        $this->assertSame(hash('sha256', $grant), $registro->grant_hash);
        $this->assertNotSame($grant, $registro->grant_hash);
        $this->assertSame('REGISTRO_INICIADO', DB::table('vhum_reloj_invitaciones')
            ->where('id', $invitacionId)
            ->value('estado'));

        try {
            $servicio->iniciarRegistro($token);
            $this->fail('Una invitación ya iniciada no debe emitir otro grant.');
        } catch (HttpException $exception) {
            $this->assertSame(422, $exception->getStatusCode());
        }
    }

    public function test_expired_invitation_is_rejected(): void
    {
        $token = bin2hex(random_bytes(32));
        DB::table('vhum_reloj_invitaciones')->insert([
            'empresa' => 1,
            'empleado_id' => 1,
            'invitado_por' => 7,
            'token_hash' => hash('sha256', $token),
            'canal' => 'EMAIL',
            'estado' => 'PENDIENTE',
            'expires_at' => now()->subMinute(),
            'sent_at' => now()->subDay(),
            'created_at' => now()->subDay(),
            'updated_at' => now()->subDay(),
        ]);

        try {
            $this->app->make(RelojInvitaciones::class)->validarToken($token);
            $this->fail('Una invitación vencida no debe validarse.');
        } catch (HttpException $exception) {
            $this->assertSame(422, $exception->getStatusCode());
        }
    }

    private function crearDatosBase(): void
    {
        DB::table('sos_personas')->insert([
            'id' => 1,
            'nombre' => JwtAuth::encriptar('Ada'),
            'paterno' => JwtAuth::encriptar('Lovelace'),
            'materno' => JwtAuth::encriptar(''),
        ]);
        DB::table('main_empresas')->insert([
            'id' => 1,
            'empresa_token' => 'empresa-token',
            'status_empresa' => true,
            'persona' => 1,
            'denominacion_rs' => JwtAuth::encriptar('Empresa de prueba'),
        ]);
        DB::table('vhum_empleados_catalogo')->insert([
            'id' => 1,
            'empleado_token' => 'empleado-token',
            'empleado_empresa' => 1,
            'empleado_name' => 1,
            'correo' => JwtAuth::encriptar('empleado@example.test'),
            'status' => true,
            'causa_baja' => false,
        ]);
    }
}
