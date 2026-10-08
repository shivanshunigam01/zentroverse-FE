import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ExternalLink } from "lucide-react";
import { paths } from "@hr/constants/paths";

const GROUPS: { title: string; items: { to: string; label: string }[] }[] = [
  {
    title: "Workspace",
    items: [
      { to: paths.login, label: "Sign in" },
      { to: paths.dashboard, label: "Dashboard" },
      { to: paths.employees, label: "Employees" },
      { to: paths.attendance, label: "Attendance" },
      { to: paths.leave, label: "Leave" },
      { to: paths.documents, label: "Documents" },
      { to: paths.assets, label: "Assets" },
      { to: paths.announcements, label: "Announcements" },
      { to: paths.notifications, label: "Notifications" },
      { to: paths.profile, label: "Profile" },
      { to: paths.settings, label: "Settings" },
    ],
  },
  {
    title: "Organization",
    items: [
      { to: paths.organization, label: "Organization" },
      { to: paths.departments, label: "Departments" },
      { to: paths.designations, label: "Designations" },
    ],
  },
  {
    title: "Payroll and performance",
    items: [
      { to: paths.payroll, label: "Payroll" },
      { to: paths.performance, label: "Performance" },
      { to: paths.performanceIncrements, label: "Increments" },
      { to: paths.reports, label: "Reports" },
      { to: paths.jobs, label: "Internal jobs" },
    ],
  },
  {
    title: "Recruitment",
    items: [
      { to: paths.recruitment, label: "Overview" },
      { to: paths.pipeline, label: "Hiring flow" },
      { to: paths.clients, label: "Clients" },
      { to: paths.agreements, label: "Agreements" },
      { to: paths.mandates, label: "Mandates" },
      { to: paths.candidates, label: "Candidates" },
      { to: paths.jobApplications, label: "Applications" },
      { to: paths.consents, label: "Consent" },
      { to: paths.evaluations, label: "Evaluations" },
      { to: paths.submissions, label: "Submissions" },
      { to: paths.interviews, label: "Interviews" },
      { to: paths.aiInterviews, label: "AI interviews" },
      { to: paths.offers, label: "Offers" },
      { to: paths.followUps, label: "Pre-joining" },
      { to: paths.joinings, label: "Joinings" },
      { to: paths.invoices, label: "Invoices" },
      { to: paths.payments, label: "Payments" },
      { to: paths.guarantees, label: "Guarantees" },
      { to: paths.replacements, label: "Replacements" },
      { to: paths.recruitmentReports, label: "Recruitment reports" },
      { to: paths.auditLogs, label: "Audit log" },
    ],
  },
  {
    title: "Public",
    items: [{ to: paths.careers, label: "Careers" }],
  },
];

export default function AdminHr() {
  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold">HR Module</h1>
          <p className="text-sm text-muted-foreground">
            Zentroverse employees and management. Sign in to open the tools your role allows.
          </p>
        </div>
        <Button variant="outline" size="sm" asChild>
          <Link to={paths.login}>
            <ExternalLink className="h-4 w-4" /> Open portal
          </Link>
        </Button>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {GROUPS.map((group) => (
          <Card key={group.title}>
            <CardHeader>
              <CardTitle className="text-base">{group.title}</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2">
              {group.items.map((item) => (
                <Button key={item.to} variant="outline" size="sm" asChild>
                  <Link to={item.to}>{item.label}</Link>
                </Button>
              ))}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
