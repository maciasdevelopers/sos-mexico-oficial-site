import { Type } from '@angular/core';
import { SpermisosUserModules } from '../admin-usuarios-detalle/spermisos-user-modules/spermisos-user-modules';
import { SpermisosUserGerencia } from '../admin-usuarios-detalle/spermisos-user-gerencia/spermisos-user-gerencia';
import { SpermisosUserIngresos } from '../admin-usuarios-detalle/spermisos-user-ingresos/spermisos-user-ingresos';
import { SpermisosUserEgresos } from '../admin-usuarios-detalle/spermisos-user-egresos/spermisos-user-egresos';
import { SpermisosUserInventarios } from '../admin-usuarios-detalle/spermisos-user-inventarios/spermisos-user-inventarios';
import { SpermisosUserProdprocess } from '../admin-usuarios-detalle/spermisos-user-prodprocess/spermisos-user-prodprocess';
import { SpermisosUserFinanzas } from '../admin-usuarios-detalle/spermisos-user-finanzas/spermisos-user-finanzas';
import { SpermisosUserVhumano } from '../admin-usuarios-detalle/spermisos-user-vhumano/spermisos-user-vhumano';
import { SpermisosUserContabilidad } from '../admin-usuarios-detalle/spermisos-user-contabilidad/spermisos-user-contabilidad';
import { SpermisosUserTecInfo } from '../admin-usuarios-detalle/spermisos-user-tec-info/spermisos-user-tec-info';
import { SpermisosUserRequest } from '../admin-usuarios-detalle/spermisos-user-request/spermisos-user-request';

export interface MenuTabConfig {
  key: string;            // 'ssic_menu_ger', 'ssic_menu_ing', etc.
  labelTranslateKey: string;
  component: Type<any>;   // Referencia a la clase del componente Angular
}

export const SSIC_MENU_REGISTRY: MenuTabConfig[] = [
  { key: 'solicitudes_permisos', labelTranslateKey: 'solicitudes_permisos', component: SpermisosUserRequest },
  { key: 'modules_permisos', labelTranslateKey: 'modules_permisos', component: SpermisosUserModules },
  { key: 'ssic_menu_ger', labelTranslateKey: 'ssic_menu_ger', component: SpermisosUserGerencia },
  { key: 'ssic_menu_ing', labelTranslateKey: 'ssic_menu_ing', component: SpermisosUserIngresos },
  { key: 'ssic_menu_egr', labelTranslateKey: 'ssic_menu_egr', component: SpermisosUserEgresos },
  { key: 'ssic_menu_inven', labelTranslateKey: 'ssic_menu_inven', component: SpermisosUserInventarios },
  { key: 'ssic_menu_prod', labelTranslateKey: 'ssic_menu_prod', component: SpermisosUserProdprocess },
  { key: 'ssic_menu_fnzs', labelTranslateKey: 'ssic_menu_fnzs', component: SpermisosUserFinanzas },
  { key: 'ssic_menu_vhn', labelTranslateKey: 'ssic_menu_vhn', component: SpermisosUserVhumano },
  { key: 'ssic_menu_con', labelTranslateKey: 'ssic_menu_con', component: SpermisosUserContabilidad },
  { key: 'ssic_menu_tec', labelTranslateKey: 'ssic_menu_tec', component: SpermisosUserTecInfo },
  // ... Completa con los 10 componentes restantes
];