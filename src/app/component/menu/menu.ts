import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  imports: [RouterLink],
  selector: 'app-menu',
  templateUrl: './menu.html',
})
export class Menu {
  activo = input<number>(0);
}
