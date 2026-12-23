<?php

namespace Tests\Unit;

use App\Services\RelojChecadorService;
use Carbon\Carbon;
use Tests\TestCase;

class RelojChecadorServiceTest extends TestCase
{
    public function test_entry_inside_fifteen_minute_grace_has_no_incidence(): void
    {
        $horaEntrada = Carbon::parse('2026-12-22 08:00:00', 'America/Mexico_City');

        $this->assertNull(
            (new RelojChecadorService())->clasificarEntrada(
                $horaEntrada,
                $horaEntrada->copy()->addMinutes(15)
            )
        );
    }

    public function test_entry_during_the_next_ten_minutes_is_late(): void
    {
        $horaEntrada = Carbon::parse('2026-12-22 08:00:00', 'America/Mexico_City');
        $clasificacion = (new RelojChecadorService())->clasificarEntrada(
            $horaEntrada,
            $horaEntrada->copy()->addMinutes(15)->addSecond()
        );

        $this->assertSame(['tipo' => 'RETARDO', 'minutos' => 1], $clasificacion);
    }

    public function test_entry_at_the_end_of_the_ten_minute_late_window_is_still_late(): void
    {
        $horaEntrada = Carbon::parse('2026-12-22 08:00:00', 'America/Mexico_City');
        $clasificacion = (new RelojChecadorService())->clasificarEntrada(
            $horaEntrada,
            $horaEntrada->copy()->addMinutes(25)
        );

        $this->assertSame(['tipo' => 'RETARDO', 'minutos' => 10], $clasificacion);
    }

    public function test_entry_after_twenty_five_minutes_is_a_missed_entry(): void
    {
        $horaEntrada = Carbon::parse('2026-12-22 08:00:00', 'America/Mexico_City');
        $clasificacion = (new RelojChecadorService())->clasificarEntrada(
            $horaEntrada,
            $horaEntrada->copy()->addMinutes(25)->addSecond()
        );

        $this->assertSame(['tipo' => 'FALTA', 'minutos' => 0], $clasificacion);
    }
}
