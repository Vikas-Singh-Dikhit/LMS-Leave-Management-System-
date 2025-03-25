import { ChangeDetectorRef, Component, inject, OnInit, signal, ViewEncapsulation } from '@angular/core';
import { CommonModule, TitleCasePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonContent, IonInfiniteScrollContent } from '@ionic/angular/standalone';
import { CommonService } from 'src/app/services/common.service';
import { Card } from 'primeng/card';
import { CardModule } from 'primeng/card';
import { BadgeModule } from 'primeng/badge';
import { IonInfiniteScroll } from '@ionic/angular/standalone';
import { HeaderPage } from 'src/app/shared/header/header.page';
import { LoaderService } from 'src/app/services/loader.service';
import { ButtonModule } from 'primeng/button';
import { StepperModule } from 'primeng/stepper';
import { DropdownModule } from 'primeng/dropdown';
import { Tag } from 'primeng/tag';
import { TableModule } from 'primeng/table';
import { SkeletonLoaderComponent } from 'src/app/shared/skeleton-loader/skeleton-loader.component';
import { DialogModule } from 'primeng/dialog';
import { firstValueFrom } from 'rxjs';
import { SharedService } from 'src/app/services/shared.service';
@Component({
  selector: 'app-leave-status',
  templateUrl: './leave-status.page.html',
  styleUrls: ['./leave-status.page.scss'],
  standalone: true,
  imports: [
    IonInfiniteScrollContent,
    ButtonModule,
    DropdownModule,
    StepperModule,
    BadgeModule,
    CardModule,
    Card,
    TitleCasePipe,
    IonInfiniteScroll,
    HeaderPage,
    IonContent,
    CommonModule,
    FormsModule,
    Tag,
    SkeletonLoaderComponent,
    TableModule,
    DialogModule,
  ],
  // encapsulation: ViewEncapsulation.Emulated,
})
export class LeaveStatusPage implements OnInit {
  protected sharedService = inject(SharedService);
  displayEmployeeDialog: boolean = false;
  isLoading = true
  activeStep: number = 2; // Current step in the process
  filterOption: string = ''; // Stores selected filter option
  protected leaveStatusData = signal<any>([]); // Signal for leave status data
  private commonService = inject(CommonService); // Service for API calls
  protected loaderService = inject(LoaderService); // Service for loader state
  selectedEmployee: any = null;
  offset: number = 1; // Start offset for pagination
  limit: number = 5; // Items per API call
  private hasMoreData = true; // Flag to determine if more data is available
  filterType: string = 'all'; // Default filter type
  filterOptions: any = [
    { label: 'Last Week', value: 'lastWeek' },
    { label: 'Last Month', value: 'lastMonth' },
    { label: 'All', value: 'all' },
  ];

  constructor() {
    
  }

  ngOnInit() {
    console.info('Leave status page loaded');
  }

  ionViewWillEnter() {
    this.loadInitialData();
  }

  loadInitialData() {
    this.offset = 1; // Start offset for pagination
    this.limit = 5; // Items per API call
    this.leaveStatusData.set([]); // Clear existing data
    this.loaderService.showLoading();
    this.fetchLeaveStatus(this.offset, this.limit);
  }

  fetchLeaveStatus(offset :any, limit:any) {
    this.commonService.getLeaveStatus(offset, limit).subscribe({
      next: (res:any) => {
        this.leaveStatusData.set(res.data); // Set initial data
        this.loaderService.hideLoading();
        this.hasMoreData = res.data.length === this.limit; // Check if there's more data
      },
      error: (err) => {
        console.error('Error fetching initial data:', err);
      },
    });
  }

  async loadMoreData(event: any) {
    // If we already know there's no more data, stop here.
    if (!this.hasMoreData) {
      event.target.complete();
      event.target.disabled = true; // Disable infinite scroll
      return;
    }
  
    this.isLoading = true;
  
    try {
      // Convert the Observable to a Promise using firstValueFrom
      const response: any = await firstValueFrom(
        this.commonService.getLeaveStatus(this.offset, this.limit)
      );
  
      // Suppose your response shape is { data: [] }
      const newData = response?.data || [];
  
      if (newData.length > 0) {
        // Append to existing signal data
        this.leaveStatusData.update((prevData) => [...prevData, ...newData]);
  
        // If we received fewer items than `limit`, no more data
        if (newData.length < this.limit) {
          this.hasMoreData = false;
          event.target.disabled = true;
        } else {
          this.offset++; // Increase offset for next page
        }
      } else {
        // No data returned, so disable further calls
        this.hasMoreData = false;
        event.target.disabled = true;
      }
    } catch (error) {
      console.warn('Error loading more data:', error);
    } finally {
      this.isLoading = false;
      event.target.complete(); // End the infinite scroll
    }
  }
  
  

  getBadgeSeverity(status: string): string {
    return {
      Approved: 'success',
      Rejected: 'danger',
      Pending: 'warning',
    }[status] || 'info';
  }

  getActiveStep(leaveStatus: string): number {
    return {
      Pending: 1,
      Reviewed: 2,
      Approved: 3,
      Rejected: 3,
    }[leaveStatus] || 1;
  }

  getLeaveStatus(
    leaveStatusTeam: string | null,
    leaveStatusAdmin: string | null
  ): string {
    if (leaveStatusTeam === 'Rejected' || leaveStatusAdmin === 'Rejected')
      return 'Rejected';
    if (leaveStatusTeam === 'Pending' || leaveStatusAdmin === 'Pending')
      return 'Pending';
    if (leaveStatusTeam === 'Approved' && leaveStatusAdmin === 'Approved')
      return 'Approved';
    return 'Unknown';
  }

  private formatDate(date: string): string {
    const [day, month, year] = date.split('-');
    const dateObj = new Date(Number(year), Number(month) - 1, Number(day)); // Months are 0-indexed in JavaScript
    return `${dateObj.getDate()} ${dateObj.toLocaleString('default', {
      month: 'short',
    })} ${dateObj.getFullYear()}`;
  }

  openEmployeeDialog(employee: any) {
    console.log('Employee:', employee);
    this.selectedEmployee = employee;
    this.displayEmployeeDialog = true;
  }

  getBorderColor(
    leaveStatusTeam: string | null,
    leaveStatusAdmin: string | null
  ) {
    const status = this.getLeaveStatus(leaveStatusTeam, leaveStatusAdmin);
    const color = this.getBadgeSeverity(status);
    return {
      success: '#22c55e',
      danger: '#ef4444',
      warning: '#ffeb3b',
    }[color] || 'lightgray';
  }

  getBadgeSeveritys(leaveStatusTeam: string | null, leaveStatusAdmin: string | null): any {
    return this.getBadgeSeverity(this.getLeaveStatus(leaveStatusTeam, leaveStatusAdmin));
  }

  ionViewWillLeave() {
    this.loaderService.showLoading(); // Show loader when leaving the view
  }
  
  onDialogClose(): void {
    this.displayEmployeeDialog = false;
  }
  
}
