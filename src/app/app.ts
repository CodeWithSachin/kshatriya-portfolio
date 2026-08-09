import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

/**
 * Root shell. Nothing but the outlet — the portfolio moved to `PortfolioPage`,
 * so the preloader, Lenis init and scroll lock live with it rather than wrapping
 * every route.
 */
@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {}
