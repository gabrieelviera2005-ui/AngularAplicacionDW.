import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Menu } from '../../component/menu/menu';

@Component({
  imports: [Menu, RouterLink],
  selector: 'app-inicio',
  styleUrl: './inicio.css',
  templateUrl: './inicio.html',
})
export class Inicio {}
