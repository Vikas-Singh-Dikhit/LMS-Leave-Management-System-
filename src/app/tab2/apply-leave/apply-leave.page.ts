import {
  Component,
  computed,
  inject,
  OnInit,
  signal,
  ViewEncapsulation,
} from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { IonButton, IonSpinner } from '@ionic/angular/standalone';
import { CalendarModule } from 'primeng/calendar';
import { DropdownModule } from 'primeng/dropdown';
import { Card } from 'primeng/card';
import { CommonService } from 'src/app/services/common.service';
import { AuthService } from 'src/app/services/auth.service';
import { HeaderPage } from 'src/app/shared/header/header.page';
import { DatePicker } from 'primeng/datepicker';
import { Checkbox } from 'primeng/checkbox';
import { DialogModule } from 'primeng/dialog';
import { SelectButton } from 'primeng/selectbutton';
import { CarouselModule } from 'primeng/carousel';
import { ButtonModule } from 'primeng/button';
import { Message } from 'primeng/message';
import { TableModule } from 'primeng/table';
import { ToastService } from 'src/app/services/toast.service';
import { Router } from '@angular/router';
import {Listbox} from 'primeng/listbox';
import { Chip } from 'primeng/chip';
import { SharedService } from 'src/app/services/shared.service';
import { ProgressSpinner } from 'primeng/progressspinner';
@Component({
  selector: 'app-apply-leave',
  templateUrl: './apply-leave.page.html',
  styleUrls: ['./apply-leave.page.scss'],
  standalone: true,
  imports: [IonSpinner, 
    IonButton,
    CalendarModule,
    DropdownModule,
    ReactiveFormsModule,
    Card,
    CommonModule,
    HeaderPage,
    DatePicker,
    Checkbox,
    DialogModule,
    SelectButton,
    CarouselModule,
    ButtonModule,
    Message,
    TableModule,
    Listbox,
    Chip
  ],
  encapsulation: ViewEncapsulation.Emulated,
})
export class ApplyLeavePage implements OnInit {
  displayEmployeeDialogTl = false;
  isEmployeeSelected = signal<boolean>(false);
  protected userType: any; 
  employeesLeaveDataList = signal<any>(null);
  displayEmployeeDialog: boolean = false;
  // protected isTeamLead = signal<boolean>(false);
  employeesList = [];
  leaveForm!: FormGroup;
  displayHalfDayDialog: boolean = false;
  halfDayDates: any[] = [];
  today: Date = new Date();
  leaveOptions = [
    { label: 'Sick Leave', value: 'Sick' },
    { label: 'Vacation', value: 'Vacation' },
    { label: 'Emergency', value: 'Emergency' },
  ];
  stateOptions: any[] = [
    { label: 'First Half', value: 'First Half' },
    { label: 'Second Half', value: 'Second Half' }
  ];
  // private toasterService = inject(ToastService);
  // protected sharedService = inject(SharedService);
  private router = inject(Router);
  protected authService = inject(AuthService);
  constructor(private fb: FormBuilder, private commonService: CommonService, private toasterService: ToastService, private sharedService: SharedService) {
  this.initializeForm();
  this.userType =  this.sharedService.getUserType();
  console.info(this.userType,"userType")
  }
  // isTeamLead = computed(()=> this.commonService.getTeamDetails() === 'teamLead')
  ngOnInit(): void {
    console.info('Component initialized');
    this.commonService.getEmpUnderTL().subscribe({
      next: (res: any) => {
        console.info(res, 'Employee List');
        this.employeesList = res?.count_team_emp || [];
      },
      error: (err) => {
        console.error('Error fetching employee list:', err  );
    }
  })
    //  this.sharedService.getTeamDetails()
    //  console.info(this.isTeamLead,"isTeamLead")
  }

  private initializeForm(): void {
    this.leaveForm = this.fb.group({
      leave_category: ['', Validators.required],
      dateRange: [[], Validators.required],
      description: ['', [Validators.required, Validators.minLength(10)]],
      isChecked: [false],
      isHalfDayControls: new FormControl( {}),
      applyForTeam : [false],
      selectedEmployee: [null]
    });
  } 

  /**
   * Handles form submission. If the form is valid, builds the payload and sends the leave request.
   * Resets the form if the request is successful, otherwise logs form invalidity.
   */
  onSubmit(): void {
    if (this.leaveForm.valid) {
      const payload = this.buildPayload();
      this.openEmployeeDialog(payload)
      console.info(payload,"payload")
    } else {this.toasterService.showWarn('Warning', 'Form is invalid. Please check the fields.');
      console.warn('Form is invalid:', this.leaveForm.value);
    }
  }

  /**
   * Builds the payload for leave application submission.
   * 
   * @returns {Record<string, any>} The payload object containing employee ID, leave days, 
   * leave category, leave request data, and description.
   */
  private buildPayload(): Record<string, any> {
    const employeeData = JSON.parse(localStorage.getItem('employeeData') || '{}');
    const leaveRequestData =  this.halfDayDates?.length > 0 ? this.halfDayDates :  this.leavePayload(this.leaveForm.get('dateRange')?.value || []);
    const empId = this.leaveForm.get('applyForTeam')?.value?.id ? this.leaveForm.get('selectedEmployee')?.value : employeeData?.id;
    console.info(this.leaveForm.get('applyForTeam')?.value,"applyForTeam")
    console.info(this.leaveForm.get('selectedEmployee')?.value,"selectedEmployee")
    const payload : Record<string,any> = {
      employee_id: empId || null,
      leave_days: this.calculateLeaveDays(leaveRequestData),
      leave_category: this.leaveForm.get('leave_category')?.value,
      leave_request_data: leaveRequestData,
      description: this.leaveForm.get('description')?.value,
    };
    if (this.leaveForm.get('applyForTeam')?.value && this.leaveForm.get('selectedEmployee')?.value) {
      payload['appliedByTL'] = true;
      payload['teamLeadId'] = employeeData?.team_lead_id;
      payload['selectedEmployee'] = this.leaveForm.get('selectedEmployee')?.value;
    }
    console.info(payload,"payload")
    return payload;
  }

  /**
   * Calculates the total number of leave days based on the provided leave request data.
   * 
   * @param leave_request_data - An array of leave request objects, each containing a `day` property.
   * @returns The total number of leave days as a number.
   */
  private calculateLeaveDays(leave_request_data: { day: number }[]): number {
    return leave_request_data.reduce((totalDays, leave) => totalDays + leave.day, 0);
  }

  /**
   * Generates a leave payload array by formatting the given date array.
   * Each object in the returned array includes the formatted date, leave type, and day value.
   *
   * @param dateArray - Array of date strings to process.
   * @returns An array of leave objects with formatted date, leave type, and day value.
   */
  private leavePayload(dateArray: string[]): any {
    if (!dateArray?.length) {
      console.warn('Date array is empty or undefined.');
      return [];
    }

    return dateArray.map((dateString) => {
      const date = new Date(dateString);
      const formattedDate = `${String(date.getDate()).padStart(2, '0')}-${String(date.getMonth() + 1).padStart(2, '0')}-${date.getFullYear()}`;
      const leaveType = Object.keys(this.leaveForm.get('isHalfDayControls')?.value || {}).length === 0 
      ? 'Full Day' 
      : 'Half Day';
      const dates = `${String(date.getDate()).padStart(2, '0')} ${date.toLocaleString('default', { month: 'short' })} ${date.getFullYear()}`;
      const halfDayType = this.leaveForm.get('isHalfDayControls')?.value ?? null;
      console.info(this.leaveForm.get('isHalfDayControls')?.value,"halfDayType");
      // const dayType =  halfDayType !== '{}' ? 'HalfDay' : 'Full Day';
      // console.log('Half day type:', halfDayType);
      return {
        dates,
        date: formattedDate,
        leaveType,
        day:  leaveType === 'Full Day' ? 1 : 0.5,
        halfDayType : leaveType === 'Full Day' ? null : halfDayType.value
      };
    });
  }
 
  /**
   * Hides the Half Day dialog if no dates are marked as 'Half Day'.
   * If no 'Half Day' leave exists in `halfDayDates`, the `isChecked` form control is reset to `false`.
   */
  hideHalfDayDialog(): void {
    const isHalfDayLeave = Object.keys(this.leaveForm.get('isHalfDayControls')?.value || {}).length === 0 ? true : false;
    // const isHalfDay = isHalfDayLeave === '{}' ? true : false;
    if (isHalfDayLeave) {
      this.leaveForm.get('isChecked')?.setValue(false);
    }
  }
    
  /**
   * Handles the checkbox change event to toggle the half-day leave dialog visibility 
   * and update the half-day leave dates based on the selected date range.
   *
   * @param event - The checkbox change event object.
   */
  onCheckboxChange(event: any): void {
    const isChecked = this.leaveForm.get('isChecked')?.value;
    this.displayHalfDayDialog = isChecked;
    if (isChecked) {
      this.halfDayDates = this.leavePayload(this.leaveForm.get('dateRange')?.value);
    } else {
      this.halfDayDates = [];
      this.leaveForm.get('isHalfDayControls')?.setValue({});
    }
  }

  /**
   * Updates the leave type and day duration for a specific date in `halfDayDates`.
   *
   * @param event - The selected leave type (`Full Day` or `Half Day`).
   * @param halfDayDatesInd - The index of the date to update in the `halfDayDates` array.
   */
  onHalfDayChange(event: any, halfDayDatesInd: number): void {
    const leaveType = event.value?.value;
    if (this.halfDayDates[halfDayDatesInd]) {
      this.halfDayDates[halfDayDatesInd].leaveType = 'Half Day';
      this.halfDayDates[halfDayDatesInd].day = leaveType === 'First Half' || leaveType === 'Second Half' ? 0.5 : 1;
      this.halfDayDates[halfDayDatesInd].halfDayType = leaveType === 'First Half' ? 'First Half':'Second Half'
      // const halfDayDatesss = this.leaveForm.get('')
      console.info(this.halfDayDates,"onHalfDayChange")
    }
  }

  openEmployeeDialog(payload:any): void {
    this.employeesLeaveDataList.set(payload)
    this.displayEmployeeDialog = true;
  }

  onDialogClose(): void {
    this.displayEmployeeDialog = false;
  }

  // Cancel action
cancelDialog() {
  this.displayEmployeeDialog = false;
}

// Confirm action
confirmDialog() {
  if (this.employeesLeaveDataList()) {
    const payload = this.employeesLeaveDataList()
    this.authService.isLoading.set(true);
    if (this.leaveForm.get('applyForTeam')?.value) {
      this.commonService.applyLeaveForMember(payload).subscribe({
        next: (res: any) => {
          this.authService.isLoading.set(false);
          if (res?.status) {
            this.toasterService.showSuccess('Success', 'Leave applied successfully.');
            this.leaveForm.reset();
            this.displayEmployeeDialog = false;
            setTimeout(() => {
              this.redirectTo('/leave-status/status');
            }, 2000);
          }
        },
        error: (err) => {
          this.authService.isLoading.set(false);
          this.toasterService.showError('Error', 'Failed to apply leave. Please try again.');
          console.error('Error applying leave:', err);
        }
      });
    } else {
      this.commonService.applyLeave(payload).subscribe({
        next: (res: any) => {
          this.authService.isLoading.set(false);
          if (res?.status) {
            this.toasterService.showSuccess('Success', 'Leave applied successfully.');
            this.leaveForm.reset();
            this.displayEmployeeDialog = false;
            setTimeout(() => {
              this.redirectTo('/leave-status/status');
            }, 2000);
          }
        },
        error: (err) => {
          this.authService.isLoading.set(false);
          this.toasterService.showError('Error', 'Failed to apply leave. Please try again.');
          console.error('Error applying leave:', err);
        }
      });
    }
  }
}
redirectTo(url: string) {
  this.router.navigateByUrl(url);
}
  // Open the employee selection dialog when checkbox is checked
  onApplyForTeamChange(event: any): void {
    if (event.checked) {
      this.displayEmployeeDialogTl = true;
      console.info(this.leaveForm.get('selectedEmployee')?.value,"selectedEmployee 1")
    } else {
      this.leaveForm.patchValue({ selectedEmployee: null });
      console.info(this.leaveForm.get('selectedEmployee')?.value,"selectedEmployee 2")
    }
  }
  // Confirm selected employee
  confirmEmployeeSelection(): void {
    this.displayEmployeeDialogTl = false;
    console.info(this.leaveForm.get('selectedEmployee')?.value,"selectedEmployee 3")
  }
  
  // Close the dialog and reset selection if needed
  onDialogCloseTl(): void {
    if (this.leaveForm.get('selectedEmployee')?.value) {
      this.isEmployeeSelected.set(true);      
    }
    console.info(this.leaveForm.get('selectedEmployee')?.value,"selectedEmployee 4")
    if (!this.leaveForm.get('selectedEmployee')?.value) {
      this.leaveForm.patchValue({ applyForTeam: false });
      console.info(this.leaveForm.get('selectedEmployee')?.value,"selectedEmployee 5")
      }
    }
    clear() {
      this.isEmployeeSelected.set(false);
      this.leaveForm.get('selectedEmployee')?.setValue(null);
      this.leaveForm.get('applyForTeam')?.setValue(null);
    }
}
