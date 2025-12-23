import {Component} from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NgbAlertModule, NgbDropdownModule, NgbNavModule } from '@ng-bootstrap/ng-bootstrap';
import {WaveformComponent} from "./components/waveform/waveform.component";
import {DashboardComponent} from "./components/dashboard/dashboard.component";
import {ConnectionComponent} from "./components/connection/connection.component";
import { FormsModule } from '@angular/forms';


@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, NgbAlertModule, NgbDropdownModule, NgbNavModule, FormsModule, WaveformComponent, ConnectionComponent, DashboardComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent {
  title = 'angular-ui';
  active = 1;
}
