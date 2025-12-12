import { Component, inject, OnInit, signal, computed, effect, Input } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { DashboardService } from 'src/app/services/dashboard.service';
import { LoaderService } from 'src/app/services/loader.service';
import { CardModule } from 'primeng/card';
import { TableModule } from 'primeng/table';
import { DialogModule } from 'primeng/dialog';
import { TextareaModule } from 'primeng/textarea';
import { Tag } from 'primeng/tag';
import { FormsModule } from '@angular/forms';
import { CommonModule, TitleCasePipe } from '@angular/common';
import { IonContent } from "@ionic/angular/standalone";
import { SkeletonLoaderComponent } from 'src/app/shared/skeleton-loader/skeleton-loader.component';
import { HeaderPage } from 'src/app/shared/header/header.page';
import { ToastService } from 'src/app/services/toast.service';


@Component({
  selector: 'app-approve-leave',
  templateUrl: './approve-leave.component.html',
  styleUrls: ['./approve-leave.component.scss'],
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
    SkeletonLoaderComponent,
    HeaderPage,
    Tag
  ],
})
export class ApproveLeaveComponent implements OnInit {
  private dashBoardService = inject(DashboardService);
  protected loaderService = inject(LoaderService);
  private toasterService = inject(ToastService);
  leaveStatusData = signal<any[]>([]);
  selectedStatus = signal<string>('Pending');
  displayEmployeeDialog = false;
  selectedEmployee = signal<any | null>(null);
  showRejectInput = signal(false);
  rejectReason = signal('');
  filters = [
    { label: 'Pending', value: 'Pending' },
    { label: 'Approved', value: 'Approved' },
    { label: 'Rejected', value: 'Rejected' } 
  ];
  userData = JSON.parse(localStorage.getItem('employeeData') || '{}');
  mode: 'team' | 'admin' | 'pm' = this.userData?.mode;
  filteredLeaveStatusData = computed(() =>
    this.leaveStatusData().filter((item) => {
      //console.info("item 123456", item)
      const statusField = this.mode === 'admin' ? 'leave_status_admin' : 'leave_status_team';
      return item[statusField] === this.selectedStatus();
      
    })
  );
  
  constructor(){
    console.log(this.mode);
    console.log(this.userData);
    effect(()=>{
      console.info(this.filteredLeaveStatusData(),"filteredLeaveStatusData")
    })
  }
  ngOnInit() {
    this.loadInitialData()
  }
  loadInitialData (){
    this.dashBoardService.fetchEmpLeaveApproval().subscribe((res: any) => {
      console.info('Fetched Data:', res?.data);
      this.leaveStatusData.set(res?.data || []);
    });
  }
  setFilter(status: string) {
    this.selectedStatus.set(status);
  }

  openEmployeeDialog(employee: any) {
    this.selectedEmployee.set(employee);
    this.displayEmployeeDialog = true;
  }

  onDialogClose() {
    this.displayEmployeeDialog= false;
    this.showRejectInput.set(false);
  }

  approveLeave(employee: any) {
    const loggedInUser = JSON.parse(localStorage.getItem('employeeData') || '{}');
  
    const payload: any = {
      id: employee?.id,
      employee_id: employee?.employee_id
    };
  
    if (this.mode === 'admin') {
      payload.approved_admin_id = loggedInUser?.id; 
      this.dashBoardService.approveLeaveByAdmin(payload).subscribe((response: any) => {
        if (response?.code === 200 && response?.status) {
          this.loadInitialData();
          this.toasterService.showSuccess('Leave Approved', 'The leave request has been approved by Admin.');
        }
        this.displayEmployeeDialog = false;
      });
    } else {
      this.dashBoardService.approveLeave(payload).subscribe((response: any) => {
        if (response?.code === 200 && response?.status) {
          this.loadInitialData();
          this.toasterService.showSuccess('Leave Approved', 'The leave request has been approved by Team Lead.');
        }
        this.displayEmployeeDialog = false;
      });
    }
  }
  
  
  rejectLeave(employee: any) {
    const loggedInUser = JSON.parse(localStorage.getItem('employeeData') || '{}');
  
    if (!this.rejectReason()) {
      alert('Please enter a rejection reason.');
      return;
    }
  
    const payload: any = {
      id: employee?.id,
      employee_id: employee?.employee_id,
      rejected_reason: this.rejectReason()
    };
  
    if (this.mode === 'admin') {
      payload.rejected_admin_id = loggedInUser?.id; 
      this.dashBoardService.rejectLeaveByAdmin(payload).subscribe((response: any) => {
        if (response?.code === 200 && response?.status) {
          this.toasterService.showSuccess('Leave Rejected', 'The leave request has been rejected by Admin.');
          this.loadInitialData();
        }
        this.displayEmployeeDialog = false;
        this.showRejectInput.set(false);
        this.rejectReason.set('');
      });
    } else {
      this.dashBoardService.rejectLeave(payload).subscribe((response: any) => {
        if (response?.code === 200 && response?.status) {
          this.toasterService.showSuccess('Leave Rejected', 'The leave request has been rejected by Team Lead.');
          this.loadInitialData();
        }
        this.displayEmployeeDialog = false;
        this.showRejectInput.set(false);
        this.rejectReason.set('');
      });
    }
  }
  

  
}
