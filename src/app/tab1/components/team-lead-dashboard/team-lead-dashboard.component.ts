import { Component, Input, signal, inject, OnInit } from '@angular/core';
import { CommonModule, NgIf, NgFor, TitleCasePipe } from '@angular/common';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { DashboardService } from 'src/app/services/dashboard.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-team-lead-dashboard',
  standalone: true,
  imports: [CommonModule, NgIf, NgFor, TitleCasePipe, CardModule, ButtonModule],
  templateUrl: './team-lead-dashboard.component.html',
  styleUrls: ['./team-lead-dashboard.component.scss'],
})
export class TeamLeadDashboardComponent implements OnInit {
  @Input() stats: any[] = [];
  @Input() empName: string = '';
  @Input() colleagues: any[] = [];
  

  private router = inject(Router);
  private dashboardService = inject(DashboardService);

  dashBoardType = signal('teamLeadDashbord');
  leaveMonthCounts = signal<any>(null);
  leaveYearCounts = signal<any>(null);

  ngOnInit(): void {}

  openModal(modalType: string, employeeData: any): void {
    console.log('Open modal for', modalType, employeeData);
  }

  navigateToTab3(): void {
    this.router.navigate(['/tabs/tab3']);
  }

  fullList(): void {
    console.log('Show full list of colleagues on leave');
  }
}
