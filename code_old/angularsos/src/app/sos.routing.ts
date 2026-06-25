// importacion necesaria
import {ModuleWithProviders} from "@angular/core"; 
import {Routes, RouterModule} from '@angular/router';

// importacion de componentes
import { IndexComponent } from "./app.component";
import { ErrorComponent } from "./components/error/error.component";
//import {LoginComponentClientes} from './components/landing/clientes/login/login.component';
//import {RegistroComponentClientes} from './components/landing/clientes/registro/registro.component';
import { CatalogosIngresosComponent } from './components/interno/ingresos/catalogos/catalogos.component';

const sosRutas: Routes = [
    {path:'',component: IndexComponent},
    {path:'**',component: ErrorComponent},
    {path:'clientessos-ingresos-catalogos',component: CatalogosIngresosComponent},
]; 

//exportar rutas
export const appRoutingProviders: any[] = [];
export const routing: ModuleWithProviders<any> = RouterModule.forRoot(sosRutas);