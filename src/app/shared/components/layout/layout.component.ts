import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SidebarComponent } from '../sidebar/sidebar.component';
import { NavbarComponent } from '../navbar/navbar.component';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [RouterOutlet, SidebarComponent, NavbarComponent],
  template: `
    <div class="d-flex" style="min-height:100vh;">
      <app-sidebar></app-sidebar>
      <div class="main-content d-flex flex-column">
        <app-navbar></app-navbar>
        <div class="flex-grow-1 px-4 pb-4">
          <router-outlet></router-outlet>
        </div>
      </div>
    </div>
  `
})
export class LayoutComponent {}
