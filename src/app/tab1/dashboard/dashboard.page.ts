import { AfterViewInit, Component, effect, inject, OnInit, signal, ViewEncapsulation } from '@angular/core';
import { CommonModule, NgFor, NgIf, TitleCasePipe } from '@angular/common';
import { addIcons } from 'ionicons';
import * as ionIcons from 'ionicons/icons';
import { IonicModule } from '@ionic/angular';
import Swiper from 'swiper';
import { DashboardService } from 'src/app/services/dashboard.service';
import { derivedAsync } from 'ngxtension/derived-async';
import { ConfirmationService, MessageService } from 'primeng/api';
import { AuthService } from 'src/app/services/auth.service';
import { ConfirmDialog } from 'primeng/confirmdialog';
import { ButtonModule } from 'primeng/button';
import { ToastModule } from 'primeng/toast';
import { Card } from 'primeng/card';
import { Data, Router } from '@angular/router';
import { ModalController } from '@ionic/angular';
import { TeamDetailsComponent } from '../team-details/team-details.component';
import { environment } from 'src/environments/environment';
import { HttpClient } from '@angular/common/http';
import { CarouselModule } from 'primeng/carousel';
import { Drawer } from 'primeng/drawer';
import { SkeletonLoaderComponent } from 'src/app/shared/skeleton-loader/skeleton-loader.component';
import { LoaderService } from 'src/app/services/loader.service';

interface Stat {
  label: string;
  iconName: string;
  tag?: string;
  value: string | number;
  modal_type?: string;
  type?: string;
}
interface EmployeeLeave {
  name: string;
  leaveType: string;
  date: string; // ISO date string
}
@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.page.html',
  styleUrls: ['./dashboard.page.scss'],
  standalone: true,
  imports: [IonicModule, NgFor, ToastModule, ButtonModule, ConfirmDialog, NgIf, TitleCasePipe, Card, CommonModule, Drawer, TeamDetailsComponent, SkeletonLoaderComponent, CarouselModule],
  encapsulation: ViewEncapsulation.Emulated,
  providers: [ConfirmationService, MessageService ],
})
export class DashboardPage implements OnInit {
  dashBoardType = signal<string>('');
  monthe= signal<number>(0);
  year = signal<number>(0);
  stats : any;
  leaveMonthCounts = signal<any>(null);
  leaveYearCounts = signal<any>(null);
  private http = inject(HttpClient);
  private dashboardService = inject(DashboardService);
  protected authService = inject(AuthService);  
  protected modalController = inject(ModalController);  
  protected confirmationService = inject(ConfirmationService);
  protected loaderService = inject(LoaderService);
  employees = signal<EmployeeLeave[]>([]);

  private router= inject(Router);
  protected position: string = 'center';
  protected empName : any
  leavesStats : any
  teamLeadData = signal<any>(null);
  employeeData =signal<any>(null);
  constructor() {
   addIcons(ionIcons);
   this.empName = JSON.parse(localStorage.getItem('employeeData') || '{}');
   // Current DATE MONTH AND YEARS
   const data = new Date(); 
   this.monthe.set(data.getMonth() + 1); 
   this.year.set(data.getFullYear());

   this.leavesStats = [
     {
       label: 'Monthly Leave Summary',
       modal_type: 'monthly',
       date: this.monthe() + '-' + this.year(),
     },
     {
       label: 'Yearly Leave Overview',
       modal_type: 'yearly',
       date: this.year(),
     },
     {
       label: 'All-Time Leave Stats',
       modal_type: 'alltime',
       date: this.year(),
     },
   ];
   effect(()=>{
    console.info(this.getEmployeeApplyLeaveAPI(),"this.getEmployeeApplyLeaveAPI()")
  })

   }

   ionViewWillEnter(){
    this.empName = JSON.parse(localStorage.getItem('employeeData') || '{}');
    this.getEmployeeApplyLeaveAPI();
    this.getTeamLeadsDataAPI();
    this.fetchColleaguesLeaves();
   }

  ngAfterViewInit(): void {
    new Swiper('.swiper-container', {
      slidesPerView: 1.3, 
      spaceBetween: 50,
      centeredSlides: false, 
      pagination: {
        el: '.swiper-pagination',
        clickable: true
      },
      navigation: {
        nextEl: '.swiper-button-next',
        prevEl: '.swiper-button-prev'
      },
      // autoplay: {
      //   delay: 3000, 
      //   disableOnInteraction: false
      // }ion
    }); 
  }

   ngOnInit() {
    const employeeDetails = this.getEmployeeDetails();
    this.dashBoardType.set(employeeDetails?.user_type === 1 ? "employeeDashbord" : "teamLeadDashbord");

    this.stats = this.getBaseStats();

    if (this.dashBoardType() === 'teamLeadDashbord') {
      this.stats = [...this.stats, ...this.getTeamLeadStats()];
    }
  }


  private getEmployeeDetails(): { user_type?: number } {
    return JSON.parse(localStorage.getItem('employeeData') || '{}');
  }

  private getBaseStats(): Stat[] {
    return [
      { label: 'Current Month Leave ', iconName: 'pi pi-calendar', tag: "month", value: this.leaveMonthCounts(), modal_type: "employee_month_dashboard" },
      { label: 'Current Year Leave', iconName: 'pi pi-calendar', tag: "year", value: this.leaveYearCounts(), modal_type: "employee_year_dashboard" }
    ];
  }

  private getTeamLeadStats(): Stat[] {
    return [
      { label: '✅ Team Member Leave Requests (Approve or Reject)', value: "8", iconName: '', type: "all_employees",  modal_type: "team_lead_approve_reject"},
    ];
  }


  colleagues:any = [];


  // ngAfterViewInit(): void {
    
  // }

  confirmPosition(position: string) {
    this.position = position;
    this.confirmationService.confirm({
        message: 'Are you sure you want to log out?',
        header: 'Log Out Confirmation',
        icon: 'pi pi-sign-out',
        rejectButtonStyleClass: 'p-button-text',
        rejectButtonProps: {
            label: 'Cancel',
            severity: 'secondary',
            text: true,
        },
        acceptButtonProps: {
            label: 'Log Out',
            text: true,
            styleClass: 'p-button-danger log-out'
        },
        accept: () => {
          this.performLogout();
        },
        reject: () => {
        },
        key: 'positionDialog',
    });
  }
  // Logout
  performLogout() {
    this.authService.logout(); 
  }
  logout() {
    this.confirmPosition('right')
  }

  // Redirect to 
  navigateToTab3(): void {
    this.router.navigate(['/leave-status/status']);
  }
  drawerVisible = false; // Controls the visibility of the drawer
  modalTitle = ''; // Title for the drawer
  drawerContent :any; // Content for the drawer
  // Open Modal  
  openModal(modalType: any, userData?: any) {
    if (modalType === 'team_lead_approve_reject') {
       this.navigateToApprove()
      return ;
    }
    if (userData.length <= 0) {
      userData = this.getEmployeeDetails()
    }
    // Prepare the data to pass to the sidebar
    const teamLeadData = {
      team_lead: 'Arpit Rajput',
      modal_type: modalType,
      data: userData,
    };
    console.info(modalType,"modalType")
    // Set sidebar visibility and content
    this.drawerVisible = true;
    this.modalTitle = modalType === 'employee_month_dashboard'
    ? 'Monthly Leave Details'
    : modalType === 'employee_year_dashboard'
    ? 'Yearly Leave Details'
    : modalType; 
    console.info(modalType,"modalType 123")
    this.drawerContent = teamLeadData;
  }
  

  getTeamLeadsDataAPI() {
    const BASE_URL = environment.baseUrl;
   this.http.post(`${BASE_URL}getTeamLeader`, {}).subscribe((res)=>{
    this.teamLeadData.set(res);
  })
  }

  getEmployeeApplyLeaveAPI() {
    const BASE_URL = environment.baseUrl;
    const employeeData = JSON.parse(localStorage.getItem('employeeData') || '{}');
    this.http.post(`${BASE_URL}employeeDashboardData`, { employee_id: employeeData?.id }).subscribe((res: any) => {
      if (res) {
        this.loaderService.hideLoading();
      }
        const currentYear = new Date().getFullYear();
        const currentMonth = new Date().getMonth() + 1; // Months are zero-indexed

        // Filter, transform, and calculate leave data
        const filteredData = res.data
            ?.map((employee: any) => {
                const filteredApprovedLeaveData = employee?.approved_leave_data?.filter((leave: any) => {
                    // console.info(leave, "leave 214");
                    
                    // Parse the date correctly (dd-MM-yyyy format)
                    const [day, month, year] = leave?.date?.split('-')?.map(Number) || [];
                    const leaveDate = new Date(year, month - 1, day); // Month is zero-indexed in JS
                    
                    return (
                        employee.leave_status_admin === "Approved" &&
                        leaveDate instanceof Date &&
                        !isNaN(leaveDate.getTime()) &&
                        leaveDate.getFullYear() === currentYear &&
                        leaveDate.getMonth() + 1 === currentMonth
                    );
                }) || [];
                
                const totalApprovedLeaveDays = filteredApprovedLeaveData.reduce(
                    (sum: number, leave: any) => sum + (leave?.day || 0),
                    0
                );

                return {
                    ...employee,
                    approved_leave_data: filteredApprovedLeaveData,
                    total_approved_leave_days: totalApprovedLeaveDays,
                };
            })
            .filter((employee: any) => employee?.approved_leave_data?.length > 0);

        const totalLeaveRequestCount = filteredData.reduce(
            (sum: number, employee: any) => sum + (employee.total_approved_leave_days || 0),
            0
        );

        // Year-wise leave counts
        const yearWiseLeaveCounts = res.data?.reduce((sum: number, employee: any) => {
            const yearCount = employee?.approved_leave_data?.filter((leave: any) => {
                const [day, month, year] = leave?.date?.split('-')?.map(Number) || [];
                const leaveDate = new Date(year, month - 1, day);
                const leaveYear = leaveDate instanceof Date && !isNaN(leaveDate.getTime()) 
                                  ? leaveDate.getFullYear() 
                                  : null;
                return (
                    employee.leave_status_admin === "Approved" &&
                    leaveYear === currentYear
                );
            }).length || 0;
            return sum + yearCount;
        }, 0);

        // console.info(totalLeaveRequestCount, "totalLeaveRequestCount");
        // Update reactive properties
        this.leaveMonthCounts.set(totalLeaveRequestCount);
        this.leaveYearCounts.set(yearWiseLeaveCounts);
        this.employeeData.set(filteredData);
    });
}

  test(event:any) {
    console.info(event,"event123456")
    this.drawerContent = !event;
    this.drawerVisible = !event;
  }
  navigateToApprove () {
    this.router.navigateByUrl('home/approve-rej')
  }

  fetchColleaguesLeaves() {
    this.dashboardService.fetchEmpLeaveApproval().subscribe((res: any) => {
      if (res?.data?.length) {
        this.colleagues = res.data.filter(
          (item: { leave_status_team?: string }) => item.leave_status_team === "Approved"
        );
        console.info(this.colleagues, "this.colleagues 123");
      } else {
        this.colleagues = []; // Ensure it's always an array
      }
      console.info(res, "res 123");
      // this.employees.set(res.data);
    });
  }
}
