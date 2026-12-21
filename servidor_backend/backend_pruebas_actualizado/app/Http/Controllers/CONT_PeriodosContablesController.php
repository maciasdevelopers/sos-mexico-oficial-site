<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use App\Models\ImpuestosModelo;
use Carbon\Carbon;

class CONT_PeriodosContablesController extends Controller{
  public function inicializarPeriodosAnuales($empresaId, $ejercicio, $usuarioId){
    DB::transaction(function () use ($empresaId, $ejercicio, $usuarioId) {
        for ($mes = 1; $mes <= 13; $mes++) {
            
            // 1. Calcular fecha estimada de cierre para el módulo General
            $fechaInicioMes = Carbon::create($ejercicio, $mes <= 12 ? $mes : 12, 1);
            $cierreGeneral = $mes === 13 
                ? Carbon::create($ejercicio + 1, 3, 31) // 31 de marzo para el ajuste anual
                : $fechaInicioMes->copy()->addMonth()->addDays(6); // Día 7 del mes siguiente
    
            // Insertar Módulo General
            DB::table('periodos_contables_control')->insertOrIgnore([
                'token_periodo'          => \Illuminate\Support\Str::uuid(),
                'ejercicio'              => $ejercicio,
                'mes'                    => $mes,
                'modulo'                 => 'general',
                'estado'                 => 'abierto',
                'apertura_fecha'         => now(),
                'apertura_user_realiza'  => $usuarioId,
                'apertura_observaciones' => "Apertura automática del ejercicio {$ejercicio}",
                'cierre_fecha_estimada'  => $cierreGeneral->toDateString(),
                'empresa_periodo'        => $empresaId,
            ]);
    
            // Los módulos operativos solo aplican del mes 1 al 12
            if ($mes <= 12) {
                $modulosOperativos = [
                    'egresos'     => 3, // Día 3 del mes siguiente
                    'ingresos'    => 4, // Día 4 del mes siguiente
                    'inventarios' => 5  // Día 5 del mes siguiente
                ];
    
                foreach ($modulosOperativos as $modulo => $diasExtra) {
                    $cierreOperativo = $fechaInicioMes->copy()->addMonth()->addDays($diasExtra - 1);
    
                    DB::table('periodos_contables_control')->insertOrIgnore([
                        'token_periodo'          => \Illuminate\Support\Str::uuid(),
                        'ejercicio'              => $ejercicio,
                        'mes'                    => $mes,
                        'modulo'                 => $modulo,
                        'estado'                 => 'abierto',
                        'apertura_fecha'         => now(),
                        'apertura_user_realiza'  => $usuarioId,
                        'apertura_observaciones' => 'Apertura automática de periodo',
                        'cierre_fecha_estimada'  => $cierreOperativo->toDateString(),
                        'empresa_periodo'        => $empresaId,
                    ]);
                }
            }
        }
    });
  }
}