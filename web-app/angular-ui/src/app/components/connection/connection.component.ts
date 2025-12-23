import { Component } from '@angular/core';
import {NgbAlert} from "@ng-bootstrap/ng-bootstrap";
import {ConnectionService} from "../../services/connection/connection.service";
import {DashboardService} from "../../services/dashboard/dashboard.service";

@Component({
  selector: 'app-connection',
  standalone: true,
  imports: [
    NgbAlert
  ],
  templateUrl: './connection.component.html',
  styleUrl: './connection.component.scss'
})
export class ConnectionComponent {
  connectionSettings = null;
  constructor(private connectionService: ConnectionService) { }

  ngOnInit(): void {
    this.getConnectionSettings();
  }
  getConnectionSettings(): void {
    this.connectionService.getConnectionSettings().subscribe(settings => {
      this.connectionSettings = settings;
      console.log('Connection settings:', this.connectionSettings);
    });
  }

  saveConnectionSettings(settings: any): void {
    this.connectionService.postConnectionSettings(settings).subscribe(response => {
      console.log('Connection settings saved:', response);
    });
  }

}
