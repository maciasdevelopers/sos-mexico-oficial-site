<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('vhum_reloj_passkeys', function (Blueprint $table) {
            $table->bigIncrements('id');
            $table->unsignedBigInteger('usuario_id');
            $table->unsignedBigInteger('empresa');
            $table->unsignedBigInteger('empleado_id');
            $credentialHash = $table->string('credential_id_hash', 64);
            if (DB::connection()->getDriverName() === 'mysql') {
                $credentialHash->charset('ascii')->collation('ascii_bin');
            }
            $table->longText('credential_record');
            $table->string('nombre', 100)->default('Passkey');
            $table->dateTime('last_used_at')->nullable();
            $table->dateTime('revoked_at')->nullable();
            $table->timestamps();

            $table->unique('credential_id_hash', 'vhum_reloj_passkey_cred_uq');
            $table->index(['usuario_id', 'revoked_at'], 'vhum_reloj_passkey_user_idx');
            $table->index(['empresa', 'empleado_id', 'revoked_at'], 'vhum_reloj_passkey_emp_idx');
        });

        Schema::create('vhum_reloj_webauthn_challenges', function (Blueprint $table) {
            $table->bigIncrements('id');
            $challengeHash = $table->string('challenge_hash', 64);
            if (DB::connection()->getDriverName() === 'mysql') {
                $challengeHash->charset('ascii')->collation('ascii_bin');
            }
            $table->string('tipo', 16);
            $table->unsignedBigInteger('registro_grant_id')->nullable();
            $table->unsignedBigInteger('usuario_id')->nullable();
            $table->unsignedBigInteger('empresa')->nullable();
            $table->unsignedBigInteger('empleado_id')->nullable();
            $table->binary('user_handle')->nullable();
            $table->longText('options_json');
            $table->dateTime('expires_at');
            $table->dateTime('consumed_at')->nullable();
            $table->timestamps();

            $table->unique('challenge_hash', 'vhum_reloj_webauthn_challenge_uq');
            $table->index(['tipo', 'expires_at', 'consumed_at'], 'vhum_reloj_webauthn_exp_idx');
            $table->index(['registro_grant_id', 'tipo', 'consumed_at'], 'vhum_reloj_webauthn_grant_idx');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('vhum_reloj_webauthn_challenges');
        Schema::dropIfExists('vhum_reloj_passkeys');
    }
};
