import { NgClass, NgFor, NgIf } from '@angular/common';
import { Component, EventEmitter, inject, Input, OnInit, Output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Data, Router } from '@angular/router';
import { IonicModule, NavParams } from '@ionic/angular';
import { ModalController } from '@ionic/angular';
import { Card } from 'primeng/card';
import { Button } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { Panel } from "primeng/panel";
import { Avatar } from "primeng/avatar";
import { Tag } from "primeng/tag";
import { JsonPipe, TitleCasePipe } from '@angular/common';
import { SkeletonLoaderComponent } from 'src/app/shared/skeleton-loader/skeleton-loader.component';
import { DashboardService } from 'src/app/services/dashboard.service';
@Component({
  selector: 'app-team-details',
  standalone: true,
  imports: [IonicModule,FormsModule,NgFor,NgIf,Card,Panel, TableModule ,Avatar, TitleCasePipe, Tag,NgClass,Button],
  templateUrl: './team-details.component.html',
  styleUrls: ['./team-details.component.scss'],
})
export class TeamDetailsComponent  implements OnInit {
  protected leaveStatusData = signal<any>([]); // Signal for leave status data
  @Output() closeDrawer = new EventEmitter<any>(); // Event to close drawer
  protected modalController = inject(ModalController);
  private router = inject(Router);
  private dashBoardService = inject(DashboardService)
  @Input() teamLeadData: any; // Data passed from the parent component
  employeesLeaveDataList = signal<any>([]);
  modalType: string = '';

  dataList = [
    {
      employeeName: 'Lalit Katheirya',
      leaveRequestDate: '01/01/2022, 02/01/2022, 03/01/2022',
      approvedLeaveDate: '01/01/2022, 02/01/2022',
      teamLeaveStatus: 'Approved',
      adminLeaveStatus: 'Not Approved',
      rejectorName: 'Gourave Sharma',
      rejectReason: 'This leave is already full, please apply next year',
    },
    // Add other employees as needed
  ];

  employees = [
    { name: 'Aarav Sharma', team: 'Team A', position: 'Full Stack Developer', monthly_leave: '2', yearly_leave: '10' },
    // Add other employee data as needed
  ];

  ngOnInit() {
    if (this.teamLeadData) {
      console.info('DATA FOR LEAVES =>', this.teamLeadData.data);
      this.employeesLeaveDataList.set(this.teamLeadData.data);
      this.modalType = this.teamLeadData.modal_type;
    }
    if (this.teamLeadData?.data?.employee_id == 2) {
      this.dashBoardService.fetchEmpLeaveApproval().subscribe((res : any)=>{
        this.leaveStatusData.set(res.data)
        console.info(res ,"res")
        console.info(this.employeesLeaveDataList() ,"this.employeesLeaveDataList()")
      })
    }
  }
  

  cancel() {
    this.modalController.dismiss(null, 'cancel');
  }

  approveRequest(employee: any): void {
    console.log('Approve button clicked for:', employee.employeeName);
    // Add your logic here
  }

  rejectRequest(employee: any): void {
    console.log('Reject button clicked for:', employee.employeeName);
    // Add your logic here
  }
  navigateToLeavePage() {
    const close = true;
    this.closeDrawer.emit(close); // Tell parent to close drawer
    setTimeout(()=>{
      this.router.navigate(['apply-leave/request']);
    })
  }
}
