import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

const routes: Routes = [
  {
    path: '',
    title: 'Bastián Clavijo Llanten — Desarrollador Full Stack',
    loadChildren: () =>
      import('@features/home/home.module').then((module) => module.HomeModule),
  },
  {
    path: 'scramble-demo',
    title: 'Demo Scramble Text · Bastián Clavijo Llanten',
    loadChildren: () =>
      import('@features/scramble-demo/scramble-demo.module').then(
        (module) => module.ScrambleDemoModule,
      ),
  },
  {
    path: '**',
    redirectTo: '',
  },
];

@NgModule({
  imports: [
    RouterModule.forRoot(routes, {
      anchorScrolling: 'enabled',
      scrollPositionRestoration: 'enabled',
    }),
  ],
  exports: [RouterModule],
})
export class AppRoutingModule {}
