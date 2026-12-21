<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class CuentasContablesModelo extends Model
{
    use HasFactory;
    protected $table = 'cont_cuentas_contables_catalogo';
    protected $hidden = [
        'id',   
    ];
}
