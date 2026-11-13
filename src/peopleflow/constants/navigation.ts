import {
  BarChart3,
  Bell,
  Briefcase,
  Building,
  Building2,
  CalendarCheck,
  CalendarClock,
  ClipboardCheck,
  ClipboardList,
  Contact,
  Component,
  FileText,
  Gauge,
  Handshake,
  PhoneCall,
  UserCheck,
  Banknote,
  Shield,
  History,
  IdCard,
  Inbox,
  Layers,
  LayoutDashboard,
  LayoutGrid,
  Megaphone,
  Package,
  Palette,
  Percent,
  Repeat,
  ScrollText,
  Send,
  Settings,
  ShieldCheck,
  Umbrella,
  UserPlus,
  Users,
  Wallet,
} from "lucide-react"

import { paths } from "@hr/constants/paths"
import { PERMISSIONS } from "@hr/constants/permissions"
import type { NavSection } from "@hr/types/navigation"

export const navigation: NavSection[] = [
  {
    title: "Main",
    items: [
      {
        title: "Dashboard",
        href: paths.dashboard,
        icon: LayoutDashboard,
        description: "Today at a glance",
        permissions: [PERMISSIONS.DASHBOARD_READ],
      },
      {
        title: "Employees",
        href: paths.employees,
        icon: Users,
        description: "People directory",
        permissions: [
          PERMISSIONS.EMPLOYEES_READ,
          PERMISSIONS.EMPLOYEES_READ_TEAM,
          PERMISSIONS.EMPLOYEES_READ_SELF,
        ],
      },
      {
        title: "Attendance",
        href: paths.attendance,
        icon: CalendarCheck,
        description: "Time and presence",
        permissions: [
          PERMISSIONS.ATTENDANCE_READ,
          PERMISSIONS.ATTENDANCE_READ_TEAM,
          PERMISSIONS.ATTENDANCE_READ_SELF,
        ],
      },
      {
        title: "Leave",
        href: paths.leave,
        icon: Umbrella,
        description: "Time away",
        permissions: [
          PERMISSIONS.LEAVE_READ,
          PERMISSIONS.LEAVE_READ_TEAM,
          PERMISSIONS.LEAVE_READ_SELF,
          PERMISSIONS.LEAVE_APPROVE_TEAM,
        ],
      },
    ],
  },
  {
    title: "Organization",
    collapsible: true,
    icon: Building2,
    groups: [{ title: "Manage", items: [
      {
        title: "Org profile",
        href: paths.organization,
        icon: Building,
        description: "Company profile and hours",
        permissions: [PERMISSIONS.SETTINGS_MANAGE],
      },
      {
        title: "Departments",
        href: paths.departments,
        icon: Building2,
        description: "Teams and structure",
        permissions: [PERMISSIONS.DEPARTMENTS_READ],
      },
      {
        title: "Designations",
        href: paths.designations,
        icon: IdCard,
        description: "Roles and titles",
        permissions: [PERMISSIONS.DESIGNATIONS_READ],
      },
    ] }],
  },
  {
    title: "Workspace",
    collapsible: true,
    icon: Package,
    groups: [{ title: "Manage", items: [
      {
        title: "Documents",
        href: paths.documents,
        icon: FileText,
        description: "Files and policies",
        permissions: [
          PERMISSIONS.DOCUMENTS_READ,
          PERMISSIONS.DOCUMENTS_READ_SELF,
          PERMISSIONS.DOCUMENTS_MANAGE,
        ],
      },
      {
        title: "Assets",
        href: paths.assets,
        icon: Package,
        description: "Equipment and inventory",
        permissions: [PERMISSIONS.ASSETS_READ, PERMISSIONS.ASSETS_READ_SELF, PERMISSIONS.ASSETS_MANAGE],
      },
      {
        title: "Announcements",
        href: paths.announcements,
        icon: Megaphone,
        description: "Company updates",
        permissions: [PERMISSIONS.ANNOUNCEMENTS_READ, PERMISSIONS.ANNOUNCEMENTS_MANAGE],
      },
    ] }],
  },
  {
    title: "Recruitment",
    collapsible: true,
    icon: Briefcase,
    groups: [
      {
        title: "",
        items: [
          {
            title: "Overview",
            href: paths.recruitment,
            icon: LayoutDashboard,
            permissions: [PERMISSIONS.RECRUITMENT_READ, PERMISSIONS.RECRUITMENT_MANAGE],
          },
          {
            title: "Hiring Flow",
            href: paths.pipeline,
            icon: Layers,
            permissions: [PERMISSIONS.RECRUITMENT_READ, PERMISSIONS.RECRUITMENT_MANAGE],
          },
        ],
      },
      {
        title: "Setup",
        items: [
          {
            title: "Clients",
            href: paths.clients,
            icon: Briefcase,
            permissions: [PERMISSIONS.RECRUITMENT_READ, PERMISSIONS.RECRUITMENT_MANAGE],
          },
          {
            title: "Agreements",
            href: paths.agreements,
            icon: ScrollText,
            permissions: [PERMISSIONS.RECRUITMENT_READ, PERMISSIONS.RECRUITMENT_MANAGE],
          },
          {
            title: "Mandates",
            href: paths.mandates,
            icon: ClipboardList,
            permissions: [PERMISSIONS.RECRUITMENT_READ, PERMISSIONS.RECRUITMENT_MANAGE],
          },
          {
            title: "Candidates",
            href: paths.candidates,
            icon: Contact,
            permissions: [PERMISSIONS.RECRUITMENT_READ, PERMISSIONS.RECRUITMENT_MANAGE],
          },
          {
            title: "Applications",
            href: paths.jobApplications,
            icon: Inbox,
            permissions: [PERMISSIONS.RECRUITMENT_READ, PERMISSIONS.RECRUITMENT_MANAGE],
          },
        ],
      },
      {
        title: "Process",
        items: [
          {
            title: "Consent",
            href: paths.consents,
            icon: ShieldCheck,
            permissions: [PERMISSIONS.RECRUITMENT_READ, PERMISSIONS.RECRUITMENT_MANAGE],
          },
          {
            title: "Evaluations",
            href: paths.evaluations,
            icon: Gauge,
            permissions: [PERMISSIONS.RECRUITMENT_READ, PERMISSIONS.RECRUITMENT_MANAGE],
          },
          {
            title: "Submissions",
            href: paths.submissions,
            icon: Send,
            permissions: [PERMISSIONS.RECRUITMENT_READ, PERMISSIONS.RECRUITMENT_MANAGE],
          },
          {
            title: "Interviews",
            href: paths.interviews,
            icon: CalendarClock,
            permissions: [PERMISSIONS.RECRUITMENT_READ, PERMISSIONS.RECRUITMENT_MANAGE],
          },
          {
            title: "AI Interviews",
            href: paths.aiInterviews,
            icon: Gauge,
            permissions: [PERMISSIONS.RECRUITMENT_READ, PERMISSIONS.RECRUITMENT_MANAGE],
          },
          {
            title: "Offers",
            href: paths.offers,
            icon: Handshake,
            permissions: [PERMISSIONS.RECRUITMENT_READ, PERMISSIONS.RECRUITMENT_MANAGE],
          },
          {
            title: "Pre-joining",
            href: paths.followUps,
            icon: PhoneCall,
            permissions: [PERMISSIONS.RECRUITMENT_READ, PERMISSIONS.RECRUITMENT_MANAGE],
          },
          {
            title: "Joinings",
            href: paths.joinings,
            icon: UserCheck,
            permissions: [PERMISSIONS.RECRUITMENT_READ, PERMISSIONS.RECRUITMENT_MANAGE],
          },
        ],
      },
      {
        title: "Commercial",
        items: [
          {
            title: "Invoices",
            href: paths.invoices,
            icon: FileText,
            permissions: [PERMISSIONS.RECRUITMENT_READ, PERMISSIONS.RECRUITMENT_MANAGE],
          },
          {
            title: "Payments",
            href: paths.payments,
            icon: Banknote,
            permissions: [PERMISSIONS.RECRUITMENT_READ, PERMISSIONS.RECRUITMENT_MANAGE],
          },
          {
            title: "Guarantees",
            href: paths.guarantees,
            icon: Shield,
            permissions: [PERMISSIONS.RECRUITMENT_READ, PERMISSIONS.RECRUITMENT_MANAGE],
          },
          {
            title: "Replacements",
            href: paths.replacements,
            icon: Repeat,
            permissions: [PERMISSIONS.RECRUITMENT_READ, PERMISSIONS.RECRUITMENT_MANAGE],
          },
          {
            title: "Reports",
            href: paths.recruitmentReports,
            icon: BarChart3,
            permissions: [PERMISSIONS.RECRUITMENT_READ, PERMISSIONS.RECRUITMENT_MANAGE],
          },
          {
            title: "Audit Log",
            href: paths.auditLogs,
            icon: History,
            permissions: [PERMISSIONS.RECRUITMENT_READ, PERMISSIONS.RECRUITMENT_MANAGE],
          },
        ],
      },
    ],
  },
  {
    title: "People",
    collapsible: true,
    icon: Users,
    groups: [{ title: "Manage", items: [
      {
        title: "Payslips",
        href: paths.payroll,
        icon: Wallet,
        description: "Your salary slips",
        permissions: [PERMISSIONS.PAYROLL_READ_SELF],
        excludePermissions: [PERMISSIONS.PAYROLL_READ, PERMISSIONS.PAYROLL_MANAGE],
      },
      {
        title: "Payroll",
        href: paths.payroll,
        icon: Wallet,
        permissions: [PERMISSIONS.PAYROLL_READ, PERMISSIONS.PAYROLL_MANAGE],
      },
      {
        title: "Performance",
        href: paths.performance,
        icon: ClipboardCheck,
        permissions: [
          PERMISSIONS.PERFORMANCE_READ,
          PERMISSIONS.PERFORMANCE_READ_TEAM,
          PERMISSIONS.PERFORMANCE_READ_SELF,
          PERMISSIONS.PERFORMANCE_MANAGE,
        ],
      },
      {
        title: "Increments",
        href: paths.performanceIncrements,
        icon: Percent,
        permissions: [
          PERMISSIONS.PAYROLL_READ,
          PERMISSIONS.PAYROLL_MANAGE,
          PERMISSIONS.PERFORMANCE_MANAGE,
        ],
      },
      {
        title: "Internal jobs",
        href: paths.jobs,
        icon: UserPlus,
        permissions: [PERMISSIONS.RECRUITMENT_READ, PERMISSIONS.RECRUITMENT_MANAGE],
      },
      {
        title: "Reports",
        href: paths.reports,
        icon: BarChart3,
        permissions: [PERMISSIONS.REPORTS_READ],
      },
    ] }],
  },
  {
    title: "System",
    collapsible: true,
    icon: Settings,
    groups: [{ title: "Manage", items: [
      {
        title: "Notifications",
        href: paths.notifications,
        icon: Bell,
        description: "Your inbox",
      },
      {
        title: "Settings",
        href: paths.settings,
        icon: Settings,
        description: "Workspace preferences",
        permissions: [PERMISSIONS.SETTINGS_READ],
      },
    ] }],
  },
]

export const designSystemNavigation: NavSection[] = [
  {
    title: "Design system",
    items: [
      {
        title: "Overview",
        href: paths.designSystem,
        icon: LayoutGrid,
        description: "Product identity and architecture",
        permissions: [PERMISSIONS.DESIGN_SYSTEM_READ],
      },
      {
        title: "Foundations",
        href: paths.foundations,
        icon: Palette,
        description: "Color, type, space, and elevation",
        permissions: [PERMISSIONS.DESIGN_SYSTEM_READ],
      },
      {
        title: "Components",
        href: paths.components,
        icon: Component,
        description: "Reusable UI primitives",
        permissions: [PERMISSIONS.DESIGN_SYSTEM_READ],
      },
      {
        title: "Patterns",
        href: paths.patterns,
        icon: Layers,
        description: "Forms, empty states, and layout recipes",
        permissions: [PERMISSIONS.DESIGN_SYSTEM_READ],
      },
    ],
  },
]
