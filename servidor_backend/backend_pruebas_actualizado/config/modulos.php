<?php

return [
  /*
  |--------------------------------------------------------------------------
  | Tokens de Módulos y Menús
  |--------------------------------------------------------------------------
  |
  | Identificadores UUID utilizados para la gestión de permisos y accesos
  | a los diferentes módulos del sistema.
  |
  */

  'tokens' => [
    'gerencia'           => env('TOKEN_MENU_GERENCIA', 'dc7c1520-acd1-438b-bb97-653dcc2e5bde'),
    'ingresos'           => env('TOKEN_MENU_INGRESOS', 'a4801f91-c952-461c-9e7d-24a13bdd8cf4'),
    'egresos'            => env('TOKEN_MENU_EGRESOS', '2f6ff5d3-373e-4e2a-a761-f54007d34501'),
    'inventarios'        => env('TOKEN_MENU_INVENTARIOS', '568a72a0-9402-4f6c-b91f-41a3ddc98a23'),
    'produccion'         => env('TOKEN_MENU_PRODUCCION', '14e73fce-7181-47cf-babf-fa3845cb5a39'),
    'finanzas'           => env('TOKEN_MENU_FINANZAS', '4e477a77-8ac2-4012-9a26-c0a97740cad7'),
    'valor_humano'       => env('TOKEN_MENU_VALOR_HUMANO', '38f2ba8d-9f33-4504-bf3b-61a6eb7dffc5'),
    'contabilidad'       => env('TOKEN_MENU_CONTABILIDAD', 'd1ea4174-8a83-414d-87b3-17a57bd66d96'),
    'tec_info'           => env('TOKEN_MENU_TEC_INFO', 'c5b5f474-b01e-45d9-965e-a0d2e5d32e3e'),
    'ssic'               => env('TOKEN_MENU_SSIC', '2193074e-0003-49ec-aace-ea04559813e6'),
    'descarga_xml'       => env('TOKEN_MENU_DESCARGA_XML', 'a56c5926-abfe-460e-97fa-f963291eda05'),
    'logistica'          => env('TOKEN_MENU_LOGISTICA', '8d5d43fb-e45f-4d74-be91-be25af48d025'),
    'cotizaciones'       => env('TOKEN_MENU_COTIZACIONES', '2a4b31af-127b-43a3-ba24-f6ce1b3c8ae3'),
    'gestion_proyectos'  => env('TOKEN_MENU_GESTION_PROYECTOS', '3a0aa841-efcb-4df0-9b84-10ce8abdbb60'),
    'ter_asoc'           => env('TOKEN_MENU_TER_ASOC', '95051287-eccd-4e80-a497-a3c9acfb2a3f'),
    'ter_cli'            => env('TOKEN_MENU_TER_CLI', 'd0b75276-a09b-42fb-94e9-81c11c99e13b'),
    'ter_prv'            => env('TOKEN_MENU_TER_PRV', '17ad3266-bd0e-42be-a265-870e6315bd5c'),
    'ter_emp'            => env('TOKEN_MENU_TER_EMP', 'fbd7d26a-77e9-4e01-b6ad-ef6afafcb658'),
  ],
];