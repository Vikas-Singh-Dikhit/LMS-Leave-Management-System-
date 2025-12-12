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
import { NotificationService } from 'src/app/services/notification.service';
import { ToastService } from 'src/app/services/toast.service';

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
  private toasterService = inject(ToastService);
  employees = signal<EmployeeLeave[]>([]);
  notificationCount: number = 0; 
  private router= inject(Router);
  protected position: string = 'center';
  protected empName : any
  leavesStats : any
  teamLeadData = signal<any>(null);
  employeeData =signal<any>(null);
  profileImage: string | null = null;
  userId: number | null = null;
  defaultImage = "../../../assets/images/Avatar.jpg";

  constructor(private notificationService: NotificationService) {
   addIcons(ionIcons);
   this.empName = JSON.parse(localStorage.getItem('employeeData') || '{}');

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

  //  ngOnInit() {
  //   const employeeDetails = this.getEmployeeDetails();
  //   this.dashBoardType.set(employeeDetails?.user_type === 1 ? "employeeDashbord" : "teamLeadDashbord");

  //   this.stats = this.getBaseStats();

  //   if (this.dashBoardType() === 'teamLeadDashbord') {
  //     this.stats = [...this.stats, ...this.getTeamLeadStats()];
  //   }
  //   if (this.dashBoardType() === 'adminDashbord') {
  //     this.stats = [...this.stats, ...this.getAdminStats()];
  //   }
    
  //   const employeeData = JSON.parse(localStorage.getItem('employeeData') || '{}');
  //   const userId = employeeData?.id;
  //   const backendBaseUrl = 'http://leave-management.ewayits.com/public/profile_images/';
  //   this.profileImage = employeeData?.profile_image
  //     ? (employeeData.profile_image.startsWith('http') 
  //         ? employeeData.profile_image 
  //         : `${backendBaseUrl}${employeeData.profile_image}`)
  //     : this.defaultImage;

  //   this.empName = employeeData?.empName || 'User';
  //   if (userId) {
  //     this.getNotifications(userId);
  //   } else {
  //     console.warn('User ID not found in localStorage!');
  //   }
  // }









  ngOnInit() {
    const employeeDetails = this.getEmployeeDetails();
    const userType = employeeDetails?.user_type;
  console.log('userType',userType);
    // Set dashboard type based on user_type
    switch (userType) {
      case 1:
        this.dashBoardType.set("employeeDashbord");
        break;
      case 2:
        this.dashBoardType.set("teamLeadDashbord");
        break;
      case 3:
        this.dashBoardType.set("adminDashbord");
        break;
      case 4:
        this.dashBoardType.set("projectManagerDashbord");
        break;
      case 5:
        this.dashBoardType.set("hrDashbord");
        break;
      default:
        this.dashBoardType.set("employeeDashbord");
    }
  
    this.stats = this.getBaseStats();
  
    // Append additional stats based on dashboard type
    if (this.dashBoardType() === 'teamLeadDashbord') {
      this.stats = [...this.stats, ...this.getTeamLeadStats()];
    }
    if (this.dashBoardType() === 'adminDashbord') {
      this.stats = [...this.stats, ...this.getAdminStats()];
    }
    if (this.dashBoardType() === 'projectManagerDashbord') {
      this.stats = [...this.getProjectManagerStats()];
    }
    if (this.dashBoardType() === 'hrDashbord') {
      this.stats = [...this.stats, ...this.getHRStats()];
    }
  
    const employeeData = JSON.parse(localStorage.getItem('employeeData') || '{}');
    const userId = employeeData?.id;
    const backendBaseUrl = 'http://leave-management.ewayits.com/public/profile_images/';
    this.profileImage = employeeData?.profile_image
      ? (employeeData.profile_image.startsWith('http') 
          ? employeeData.profile_image 
          : `${backendBaseUrl}${employeeData.profile_image}`)
      : this.defaultImage;
  
    this.empName = employeeData?.empName || 'User';
  
    if (userId) {
      this.getNotifications(userId);
    } else {
      console.warn('User ID not found in localStorage!');
    }
  }
  

  

  getNotifications(userId: number) {
    this.notificationService.getNotifications(userId).subscribe((res: any) => {
      if (res?.status && Array.isArray(res.response)) {
        this.notificationCount = res.unread_count || 0;
      } else {
        this.notificationCount = 0;
      }
    });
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

  private getAdminStats(): Stat[] {
    return [
      { label: '✅ Team Member Leave Requests (Approve or Reject)', value: "8", iconName: '', type: "all_employees",  modal_type: "team_lead_approve_reject"},
    ];
  }
  
  private getProjectManagerStats(): Stat[] {
    return [
      { label: '✅ Team Member Leave Requests (Approve or Reject)', value: "8", iconName: '', type: "all_employees",  modal_type: "team_lead_approve_reject"},
    ];
  }
  
  private getHRStats(): Stat[] {
    return [
      { label: '🧑‍🤝‍🧑 Employee Records', value: "-", iconName: 'pi pi-users', modal_type: 'hr_records_view' }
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
        const currentMonth = new Date().getMonth() + 1; 
        const filteredData = res.data
            ?.map((employee: any) => {
                const filteredApprovedLeaveData = employee?.approved_leave_data?.filter((leave: any) => {
                    const [day, month, year] = leave?.date?.split('-')?.map(Number) || [];
                    const leaveDate = new Date(year, month - 1, day);  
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
        this.colleagues = res.data
          .filter(
            (item: { leave_status_team?: string; leave_status_admin?: string }) =>
              item.leave_status_team === "Approved" && item.leave_status_admin === "Approved"
          )
      } else {
        this.colleagues = []; 
      }
      console.info(res, "res 123");
    });
  }
  

  notifications() {
    this.router.navigate(['/notifications']);
  }

  fullList(){
    this.router.navigate(['home/upcomming-leaves'])
  }

  onFileSelected(event: Event) {
    const inputElement = event.target as HTMLInputElement;
    if (!inputElement.files || inputElement.files.length === 0) {
      return;
    }
    const file = inputElement.files[0];
    const employeeData = JSON.parse(localStorage.getItem('employeeData') || '{}');
    const userId = employeeData?.id ?? null;
    if (!userId) {
      return;
    }
    const formData = new FormData();
    formData.append("profile_image", file);
    formData.append('user_id', userId);
    formData.forEach((value, key) => {
      console.log(key, value);
    });
  
    this.dashboardService.uploadProfileImage(formData).subscribe(
      (response: any) => {
        if (response && response.image) {
          this.profileImage = response.image;
          this.updateLocalStorage(response.image);
          this.toasterService.showSuccess('Added', 'The profile photo is added.');
        } else {
          console.warn('Upload response did not contain an image URL:', response);
        }
      },
      error => {
        console.error('Upload failed:', error);
      }
    );
  }

  // Update Local Storage with New Image
  updateLocalStorage(newImage: string) {
    const employeeData = JSON.parse(localStorage.getItem('employeeData') || '{}');
    employeeData.profile_image = newImage;
    localStorage.setItem('employeeData', JSON.stringify(employeeData));
  }
}
