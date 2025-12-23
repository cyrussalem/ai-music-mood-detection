import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';  // Import CommonModule
import {NgbAlert} from "@ng-bootstrap/ng-bootstrap";
import {WaveformComponent} from "../waveform/waveform.component";
import {DashboardService} from "../../services/dashboard/dashboard.service";
import { Subscription, interval } from 'rxjs';
import { switchMap } from 'rxjs/operators';
import {FormsModule} from "@angular/forms";

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    NgbAlert,
    WaveformComponent,
    FormsModule,
    CommonModule
  ],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss'
})
export class DashboardComponent {
  dashboardSettings: any = {
    inputVolume: 23
  };
  pollingSubscription: any = null;
  intervalId: any = null;
  timeoutId: any = null;
  isSmokeMachineButtonRed: boolean = false;
  flashingSmokeMachineButton: boolean = false;
  constructor(private dashboardService: DashboardService) { }

  ngOnInit(): void {
    // this.getDashboardSettings();
    this.startPolling();
  }

  ngOnDestroy() {
    this.stopPolling();
  }

  startPolling() {
    this.pollingSubscription = interval(300) // Adjust the interval as needed (5000ms = 5 seconds)
      .pipe(
        switchMap(() => this.dashboardService.getDashboardSettings())
      )
      .subscribe(
        settings => {
          this.dashboardSettings = settings;
          console.log('Settings updated:', settings);
          if (settings.fastMoodChange === 'INTENSE_RISE') {
            this.startFlashingSmokeMachine();
          }
        },
        error => {
          console.error('Error fetching settings', error);
        }
      );
  }

  stopPolling() {
    if (this.pollingSubscription) {
      this.pollingSubscription.unsubscribe();
    }
  }

  getDashboardSettings(): void {
    this.dashboardService.getDashboardSettings().subscribe(settings => {
      this.dashboardSettings = settings;
      console.log('Dashboard settings:', this.dashboardSettings);
    });
  }

  saveDashboardSettings(settings: any): void {
    this.dashboardService.postDashboardSettings(settings).subscribe(response => {
      console.log('Dashboard settings saved:', response);
    });
  }

  async onDashboardDataChange(): Promise<any> {
    console.log('post dash settings 2');
    // await this.dashboardService.postDashboardSettings(this.dashboardSettings);
    this.dashboardService.postDashboardSettings(this.dashboardSettings).subscribe(
      response => {
        console.log('Settings updated successfully', response);
      },
      error => {
        console.error('Error updating settings', error);
      }
    );
  }

  startFlashingSmokeMachine() {
    if (this.flashingSmokeMachineButton) return;

    this.flashingSmokeMachineButton = true;
    clearInterval(this.intervalId);
    clearInterval(this.timeoutId);

    this.intervalId = setInterval(() => {
      this.isSmokeMachineButtonRed = !this.isSmokeMachineButtonRed;
    }, 100);

    this.timeoutId = setTimeout(() => {
      clearInterval(this.intervalId);
      this.isSmokeMachineButtonRed = false;
      this.flashingSmokeMachineButton = false;
    }, 3000);
  }
}
