<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ApiBancosModelo extends Model{
  use HasFactory;
  protected $table = 'api_bancos';
  protected $connection = 'apis_externas';
  protected $hidden = ['id',];
}