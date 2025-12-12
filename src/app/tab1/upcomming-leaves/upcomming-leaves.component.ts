import { Component, inject, OnInit, signal, computed, effect } from '@angular/core';
import { HeaderPage } from 'src/app/shared/header/header.page';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { TableModule } from 'primeng/table';
import { DialogModule } from 'primeng/dialog';
import { TextareaModule } from 'primeng/textarea';
import { FormsModule } from '@angular/forms';
import { CommonModule, TitleCasePipe } from '@angular/common';
import { IonContent } from "@ionic/angular/standalone";
import { LoaderService } from 'src/app/services/loader.service';
import { ToastService } from 'src/app/services/toast.service';
import { DashboardService } from 'src/app/services/dashboard.service';
import { TagModule } from 'primeng/tag'; 
@Component({
  selector: 'app-upcomming-leaves',
  templateUrl: './upcomming-leaves.component.html',
  styleUrls: ['./upcomming-leaves.component.scss'],
  standalone: true,
  imports: [IonContent, 
    ButtonModule,
    CardModule,
    TableModule,
    DialogModule,
    TextareaModule,
    FormsModule,
    CommonModule,
    TitleCasePipe,
    HeaderPage,
    TagModule,
  ],
})
export class UpcommingLeavesComponent  implements OnInit {
  teamLeadId!: number;
  todaysLeaves: any[] = [];
  upcomingLeaves: any[] = [];
  filteredLeaves: any[] = [];
  selectedStatus: string = 'upcoming'; // Default to 'Upcoming Leaves'

  // ✅ Filter buttons
  filters = [
    { label: 'Today Leaves', value: 'today' },
    { label: 'Upcoming Leaves', value: 'upcoming' }
  ];

  constructor(private dashBoardService: DashboardService) {}

  ngOnInit() {
    console.log('Initializing UpcommingLeavesComponent...');
  
    const userData = JSON.parse(localStorage.getItem('employeeData') || '{}');
    console.log('User Data from Local Storage:', userData);
  
    if (userData && userData.team_lead_id) {
      this.teamLeadId = Number(userData.team_lead_id);
      console.log('Extracted Team Lead ID:', this.teamLeadId);
      this.getLeaves();
    } else {
      console.error('Team Lead ID not found in localStorage');
    }
  }
  

  getLeaves() {
    console.log('Calling API with Team Lead ID:', this.teamLeadId);
  
    this.dashBoardService.getUpcomingLeaves({ team_lead_id: this.teamLeadId }).subscribe(
      (res: any) => {
        console.log('API Response:', res);  // Debugging API Response
  
        if (res.status) {
          this.todaysLeaves = res.todays_leaves;
          this.upcomingLeaves = res.upcoming_leaves;
          this.setFilter(this.selectedStatus);
        } else {
          console.error('Failed to fetch leaves');
        }
      },
      (error) => console.error('API Error:', error)
    );
  }
  

  setFilter(status: string) {
    this.selectedStatus = status;
    this.filteredLeaves = status === 'today' ? [...this.todaysLeaves] : [...this.upcomingLeaves];
    console.log('Selected Status:', this.selectedStatus);
    console.log('Updated Leave Data:', this.filteredLeaves);
  }
  

}
