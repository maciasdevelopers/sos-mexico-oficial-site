<?php

namespace App\Http\Controllers;

use App\Services\RelojPasskeys;
use Illuminate\Http\Request;

class VHUM_RelojPasskeysController extends Controller
{
    public function __construct(private RelojPasskeys $relojPasskeys)
    {
    }

    public function opcionesRegistro(Request $request)
    {
        $datos = $request->validate([
            'registration_grant' => ['required', 'string', 'size:64', 'regex:/\A[a-f0-9]{64}\z/'],
        ]);

        return response()->json([
            'status' => 'success',
            'options' => $this->relojPasskeys->opcionesRegistro($datos['registration_grant']),
        ])->header('Cache-Control', 'no-store');
    }

    public function verificarRegistro(Request $request)
    {
        $datos = $request->validate([
            'registration_grant' => ['required', 'string', 'size:64', 'regex:/\A[a-f0-9]{64}\z/'],
            'attestation' => ['required', 'array'],
            'attestation.id' => ['required', 'string', 'max:2048'],
            'attestation.rawId' => ['required', 'string', 'max:2048'],
            'attestation.type' => ['required', 'in:public-key'],
            'attestation.response' => ['required', 'array'],
            'attestation.response.clientDataJSON' => ['required', 'string', 'max:8192'],
            'attestation.response.attestationObject' => ['required', 'string', 'max:65536'],
        ]);

        return response()->json($this->relojPasskeys->verificarRegistro(
            $datos['registration_grant'],
            $datos['attestation'],
            $request->getHost()
        ))->header('Cache-Control', 'no-store');
    }

    public function opcionesLogin()
    {
        return response()->json([
            'status' => 'success',
            'options' => $this->relojPasskeys->opcionesLogin(),
        ])->header('Cache-Control', 'no-store');
    }

    public function verificarLogin(Request $request)
    {
        $datos = $request->validate([
            'assertion' => ['required', 'array'],
            'assertion.id' => ['required', 'string', 'max:2048'],
            'assertion.rawId' => ['required', 'string', 'max:2048'],
            'assertion.type' => ['required', 'in:public-key'],
            'assertion.response' => ['required', 'array'],
            'assertion.response.clientDataJSON' => ['required', 'string', 'max:8192'],
            'assertion.response.authenticatorData' => ['required', 'string', 'max:8192'],
            'assertion.response.signature' => ['required', 'string', 'max:8192'],
            'assertion.response.userHandle' => ['required', 'string', 'max:128'],
        ]);

        return response()->json($this->relojPasskeys->verificarLogin(
            $datos['assertion'],
            $request->getHost()
        ))->header('Cache-Control', 'no-store');
    }
}
