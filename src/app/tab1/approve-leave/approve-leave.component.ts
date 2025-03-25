import { Component, inject, OnInit, signal, computed, effect } from '@angular/core';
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

  leaveStatusData = signal<any[]>([]);
  selectedStatus = signal<string>('Pending');
  displayEmployeeDialog = false;
  selectedEmployee = signal<any | null>(null);
  showRejectInput = signal(false);
  rejectReason = signal('');
  filters = [
    { label: 'Pending', value: 'Pending' },
    { label: 'Approved', value: 'Approved' },
    { label: 'Rejected', value: 'Rejected' } // Fixed the typo from 'Recected' to 'Rejected'
  ];
  // Computed property to filter data based on `leave_status_team`
  filteredLeaveStatusData = computed(() =>
    this.leaveStatusData().filter((item) => {
      console.info(item, "item 123456")
      console.info(this.selectedStatus(),"this.selectedStatus()")
      return item.leave_status_team === this.selectedStatus()})
  );
  constructor(){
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
    const payload = { id: employee?.id, employee_id: employee?.employee_id };
    this.dashBoardService.approveLeave(payload).subscribe((response :any) => {
      if (response?.code === 200 && response?.status) {
        this.loadInitialData()
      }
      console.log('Leave approved:', response);
      this.displayEmployeeDialog=false;
    });
  }

  rejectLeave(employee: any) {
    
    if (!this.rejectReason()) {
      alert('Please enter a rejection reason.');
      return;
    }

    const payload = { id: employee?.id, reason: this.rejectReason(), employee_id: employee?.employee_id };
    console.info(payload,"payload")
    this.dashBoardService.rejectLeave(payload).subscribe((response) => {
      console.log('Leave rejected:', response);
      this.displayEmployeeDialog = false;
      this.showRejectInput.set(false);
      this.rejectReason.set('');
    });
  }

}
