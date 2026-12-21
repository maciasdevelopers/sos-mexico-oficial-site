<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ApiPaisesModelo extends Model{
    use HasFactory;
    protected $table = 'api_paises';
    protected $connection = 'apis_externas';
    protected $hidden = ['id',];
}