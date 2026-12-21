<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('vhum_reloj_invitaciones', function (Blueprint $table) {
            $table->bigIncrements('id');
            $table->unsignedBigInteger('empresa');
            $table->unsignedBigInteger('empleado_id');
            $table->unsignedBigInteger('invitado_por');
            $table->unsignedBigInteger('usuario_id')->nullable();
            $tokenHash = $table->string('token_hash', 64);
            if (DB::connection()->getDriverName() === 'mysql') {
                $tokenHash->charset('ascii')->collation('ascii_bin');
            }
            $table->string('canal', 16)->default('EMAIL');
            $table->string('estado', 24)->default('PENDIENTE');
            $table->dateTime('expires_at');
            $table->dateTime('sent_at')->nullable();
            $table->dateTime('accepted_at')->nullable();
            $table->dateTime('revoked_at')->nullable();
            $table->timestamps();

            $table->unique('token_hash', 'vhum_reloj_inv_token_uq');
            $table->index(['empresa', 'empleado_id', 'estado'], 'vhum_reloj_inv_emp_trab_estado_idx');
            $table->index('usuario_id', 'vhum_reloj_inv_usuario_idx');
            $table->index(['estado', 'expires_at'], 'vhum_reloj_inv_expira_idx');
        });

        Schema::create('vhum_reloj_registro_grants', function (Blueprint $table) {
            $table->bigIncrements('id');
            $table->unsignedBigInteger('invitacion_id');
            $table->unsignedBigInteger('empresa');
            $table->unsignedBigInteger('empleado_id');
            $grantHash = $table->string('grant_hash', 64);
            if (DB::connection()->getDriverName() === 'mysql') {
                $grantHash->charset('ascii')->collation('ascii_bin');
            }
            $table->dateTime('expires_at');
            $table->dateTime('consumed_at')->nullable();
            $table->dateTime('revoked_at')->nullable();
            $table->timestamps();

            $table->foreign('invitacion_id', 'vhum_reloj_grant_inv_fk')
                ->references('id')
                ->on('vhum_reloj_invitaciones')
                ->cascadeOnDelete();
            $table->unique('grant_hash', 'vhum_reloj_grant_hash_uq');
            $table->index(['invitacion_id', 'expires_at'], 'vhum_reloj_grant_inv_exp_idx');
            $table->index(['empresa', 'empleado_id'], 'vhum_reloj_grant_emp_trab_idx');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('vhum_reloj_registro_grants');
        Schema::dropIfExists('vhum_reloj_invitaciones');
    }
};
