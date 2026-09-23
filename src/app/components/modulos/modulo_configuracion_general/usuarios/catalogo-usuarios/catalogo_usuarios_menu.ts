import { Type } from '@angular/core';
import { UserPermisosModules } from '../detalle-usuario/user-permisos-modules/user-permisos-modules';
import { UserPermisosGerencia } from '../detalle-usuario/user-permisos-gerencia/user-permisos-gerencia';
import { UserPermisosIngresos } from '../detalle-usuario/user-permisos-ingresos/user-permisos-ingresos';
import { UserPermisosEgresos } from '../detalle-usuario/user-permisos-egresos/user-permisos-egresos';
import { UserPermisosInventarios } from '../detalle-usuario/user-permisos-inventarios/user-permisos-inventarios';
import { UserPermisosProdprocess } from '../detalle-usuario/user-permisos-prodprocess/user-permisos-prodprocess';
import { UserPermisosFinanzas } from '../detalle-usuario/user-permisos-finanzas/user-permisos-finanzas';
import { UserPermisosVhumano } from '../detalle-usuario/user-permisos-vhumano/user-permisos-vhumano';
import { UserPermisosContabilidad } from '../detalle-usuario/user-permisos-contabilidad/user-permisos-contabilidad';
import { UserPermisosTecInfo } from '../detalle-usuario/user-permisos-tec-info/user-permisos-tec-info';
import { UserPermisosRequest } from '../detalle-usuario/user-permisos-request/user-permisos-request';

export interface MenuTabConfig {
  key: string;            // 'ssic_menu_ger', 'ssic_menu_ing', etc.
  labelTranslateKey: string;
  component: Type<any>;   // Referencia a la clase del componente Angular
}

export const SSIC_MENU_REGISTRY: MenuTabConfig[] = [
  { key: 'solicitudes_permisos', labelTranslateKey: 'solicitudes_permisos', component: UserPermisosRequest },
  { key: 'modules_permisos', labelTranslateKey: 'modules_permisos', component: UserPermisosModules },
  { key: 'ssic_menu_ger', labelTranslateKey: 'ssic_menu_ger', component: UserPermisosGerencia },
  { key: 'ssic_menu_ing', labelTranslateKey: 'ssic_menu_ing', component: UserPermisosIngresos },
  { key: 'ssic_menu_egr', labelTranslateKey: 'ssic_menu_egr', component: UserPermisosEgresos },
  { key: 'ssic_menu_inven', labelTranslateKey: 'ssic_menu_inven', component: UserPermisosInventarios },
  { key: 'ssic_menu_prod', labelTranslateKey: 'ssic_menu_prod', component: UserPermisosProdprocess },
  { key: 'ssic_menu_fnzs', labelTranslateKey: 'ssic_menu_fnzs', component: UserPermisosFinanzas },
  { key: 'ssic_menu_vhn', labelTranslateKey: 'ssic_menu_vhn', component: UserPermisosVhumano },
  { key: 'ssic_menu_con', labelTranslateKey: 'ssic_menu_con', component: UserPermisosContabilidad },
  { key: 'ssic_menu_tec', labelTranslateKey: 'ssic_menu_tec', component: UserPermisosTecInfo },
  // ... Completa con los 10 componentes restantes
];