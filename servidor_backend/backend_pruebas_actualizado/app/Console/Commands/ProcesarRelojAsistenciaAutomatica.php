<?php

namespace App\Console\Commands;

use App\Services\RelojAutomatizacionService;
use Illuminate\Console\Command;

class ProcesarRelojAsistenciaAutomatica extends Command
{
    protected $signature = 'reloj:procesar-asistencia-automatica';

    protected $description = 'Registra faltas y salidas olvidadas, y envía recordatorios del reloj checador.';

    public function handle(RelojAutomatizacionService $automatizacion): int
    {
        $resultado = $automatizacion->procesar();
        $this->info(sprintf(
            'Faltas: %d; salidas automáticas: %d; recordatorios enviados: %d.',
            $resultado['faltas'],
            $resultado['salidas_automaticas'],
            $resultado['recordatorios_enviados']
        ));

        return self::SUCCESS;
    }
}
