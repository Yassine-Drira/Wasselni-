import { Component, Output, EventEmitter } from '@angular/core';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterModule, CommonModule],
  templateUrl: './navbar.html',
})
export class NavbarComponent {
  @Output() toggleSidebar = new EventEmitter<void>();

  onMenuClick() {
    console.log('Navbar menu clicked!');
    this.toggleSidebar.emit();
    console.log('Toggle sidebar event emitted');
  }
}
