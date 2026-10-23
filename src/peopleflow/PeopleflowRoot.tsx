import { Suspense } from "react";
import "./peopleflow.css";
import { Navigate, Outlet, Route, Routes, useParams, useSearchParams } from "react-router-dom";

import { AuthGuard } from "@hr/components/auth/auth-guard";
import { GuestGuard } from "@hr/components/auth/guest-guard";
import { PermissionGuard } from "@hr/components/auth/permission-guard";
import { AppShell } from "@hr/components/layout/app-shell";
import { PageContainer } from "@hr/components/layout/page-container";
import { PageHeader } from "@hr/components/layout/page-header";
import { LoadingState } from "@hr/components/shared/loading-state";
import { Logo } from "@hr/components/shared/logo";
import { paths } from "@hr/constants/paths";
import { ForgotPasswordForm } from "@hr/features/auth/forgot-password-form";
import { LoginForm } from "@hr/features/auth/login-form";
import { RegisterForm } from "@hr/features/auth/register-form";
import { ResetPasswordForm } from "@hr/features/auth/reset-password-form";
import { AuthShell } from "@hr/features/auth/auth-shell";
import { AnnouncementDetail } from "@hr/features/announcements/announcement-detail";
import { AnnouncementForm } from "@hr/features/announcements/announcement-form";
import { AnnouncementsFeed } from "@hr/features/announcements/announcements-feed";
import { AssetsPageView } from "@hr/features/assets/assets-view";
import { AttendanceView } from "@hr/features/attendance/attendance-view";
import { AiInterviewDetail } from "@hr/features/ai-interviews/ai-interview-detail";
import { AiInterviewList } from "@hr/features/ai-interviews/ai-interview-list";
import { AiInterviewSession } from "@hr/features/ai-interviews/ai-interview-session";
import { AuditLogList } from "@hr/features/audit/audit-log-list";
import { CareersPage } from "@hr/features/careers/careers-page";
import { CareerJobPage } from "@hr/features/careers/career-job-page";
import { JobApplicationList } from "@hr/features/careers/job-application-list";
import { CandidateForm } from "@hr/features/candidates/candidate-form";
import { CandidateList } from "@hr/features/candidates/candidate-list";
import { ClientForm } from "@hr/features/clients/client-form";
import { ClientList } from "@hr/features/clients/client-list";
import { ConsentForm } from "@hr/features/consents/consent-form";
import { ConsentList } from "@hr/features/consents/consent-list";
import { DashboardView } from "@hr/features/dashboard/dashboard-view";
import { RecruitmentDashboardView } from "@hr/features/dashboard/recruitment-dashboard-view";
import { ComponentGallery } from "@hr/features/design-system/component-gallery";
import { FoundationsGallery } from "@hr/features/design-system/foundations-gallery";
import { PatternGallery } from "@hr/features/design-system/pattern-gallery";
import { DocumentsPageView } from "@hr/features/documents/documents-view";
import { EmployeeDirectory } from "@hr/features/employees/employee-directory";
import { EmployeeForm } from "@hr/features/employees/employee-form";
import { EmployeeProfile } from "@hr/features/employees/employee-profile";
import { EvaluationForm } from "@hr/features/evaluations/evaluation-form";
import { EvaluationList } from "@hr/features/evaluations/evaluation-list";
import { FollowUpForm } from "@hr/features/follow-ups/follow-up-form";
import { FollowUpList } from "@hr/features/follow-ups/follow-up-list";
import { GuaranteeForm } from "@hr/features/guarantees/guarantee-form";
import { GuaranteeList } from "@hr/features/guarantees/guarantee-list";
import { InterviewForm } from "@hr/features/interviews/interview-form";
import { InterviewList } from "@hr/features/interviews/interview-list";
import { InvoiceForm } from "@hr/features/invoices/invoice-form";
import { InvoiceList } from "@hr/features/invoices/invoice-list";
import { JoiningForm } from "@hr/features/joinings/joining-form";
import { JoiningList } from "@hr/features/joinings/joining-list";
import { LeaveApplyPage } from "@hr/features/leave/leave-apply-page";
import { LeaveView } from "@hr/features/leave/leave-view";
import { MandateForm } from "@hr/features/mandates/mandate-form";
import { MandateList } from "@hr/features/mandates/mandate-list";
import { NotificationsPageView } from "@hr/features/notifications/notifications-page";
import { OfferForm } from "@hr/features/offers/offer-form";
import { OfferList } from "@hr/features/offers/offer-list";
import { DepartmentForm } from "@hr/features/organization/department-form";
import { DepartmentList } from "@hr/features/organization/department-list";
import { DesignationForm } from "@hr/features/organization/designation-form";
import { DesignationList } from "@hr/features/organization/designation-list";
import { OrganizationSettings } from "@hr/features/organization/organization-settings";
import { PaymentForm } from "@hr/features/payments/payment-form";
import { PaymentList } from "@hr/features/payments/payment-list";
import { PayrollPageView } from "@hr/features/payroll/payroll-view";
import { PerformanceIncrementView } from "@hr/features/performance/increment-view";
import { PerformancePageView } from "@hr/features/performance/performance-view";
import { PipelineView } from "@hr/features/pipeline/pipeline-view";
import { ChangePasswordPageView } from "@hr/features/profile/change-password-page";
import { ProfileEditForm } from "@hr/features/profile/profile-edit-form";
import { ProfileView } from "@hr/features/profile/profile-view";
import { RecruitmentView } from "@hr/features/recruitment/recruitment-view";
import { ReplacementForm } from "@hr/features/replacements/replacement-form";
import { ReplacementList } from "@hr/features/replacements/replacement-list";
import { ReportsPageView } from "@hr/features/reports/reports-view";
import { AccountSettings } from "@hr/features/settings/account-settings";
import { SubmissionForm } from "@hr/features/submissions/submission-form";
import { SubmissionList } from "@hr/features/submissions/submission-list";
import { AgreementForm } from "@hr/features/agreements/agreement-form";
import { AgreementList } from "@hr/features/agreements/agreement-list";
import { AppProviders } from "@hr/providers/app-providers";
import DesignSystemPage from "@hr/pages/DesignSystemPage";

function ShellFallback({ label, description }: { label: string; description: string }) {
  return (
    <div className="flex min-h-svh items-center justify-center bg-background px-4">
      <LoadingState label={label} description={description} className="w-full max-w-md border-0 shadow-none" />
    </div>
  );
}

function AuthLayout() {
  return (
    <Suspense fallback={<ShellFallback label="Loading" description="Preparing sign in." />}>
      <GuestGuard>
        <AuthShell>
          <Outlet />
        </AuthShell>
      </GuestGuard>
    </Suspense>
  );
}

function WorkspaceLayout() {
  return (
    <Suspense fallback={<ShellFallback label="Loading workspace" description="Checking your session." />}>
      <AuthGuard>
        <AppShell>
          <PermissionGuard>
            <Outlet />
          </PermissionGuard>
        </AppShell>
      </AuthGuard>
    </Suspense>
  );
}

function CareersLayout() {
  return (
    <div className="min-h-svh bg-background">
      <header className="border-b bg-card/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
          <a href={paths.careers} className="outline-none">
            <Logo />
          </a>
          <p className="text-sm font-medium text-muted-foreground">Careers</p>
        </div>
      </header>
      <main id="main-content" tabIndex={-1} className="outline-none">
        <Outlet />
      </main>
    </div>
  );
}

function useRouteParam(name: string) {
  const params = useParams();
  return String(params[name] || "");
}

function ResetPasswordPage() {
  const [search] = useSearchParams();
  return <ResetPasswordForm token={search.get("token") ?? ""} />;
}

function RecruitmentOverviewPage() {
  const [search] = useSearchParams();
  const jobId = search.get("jobId");
  if (jobId) {
    return <Navigate to={`${paths.jobs}?jobId=${encodeURIComponent(jobId)}`} replace />;
  }
  return <RecruitmentDashboardView />;
}

function EmployeeProfilePage() {
  return <EmployeeProfile employeeId={useRouteParam("employeeId")} />;
}
function EmployeeEditPage() {
  return <EmployeeForm employeeId={useRouteParam("employeeId")} />;
}
function DepartmentEditPage() {
  return <DepartmentForm departmentId={useRouteParam("departmentId")} />;
}
function DesignationEditPage() {
  return <DesignationForm designationId={useRouteParam("designationId")} />;
}
function AnnouncementDetailPage() {
  return <AnnouncementDetail announcementId={useRouteParam("announcementId")} />;
}
function AnnouncementEditPage() {
  return <AnnouncementForm announcementId={useRouteParam("announcementId")} />;
}
function ClientEditPage() {
  return <ClientForm clientId={useRouteParam("clientId")} />;
}
function AgreementEditPage() {
  return <AgreementForm agreementId={useRouteParam("agreementId")} />;
}
function MandateEditPage() {
  return <MandateForm mandateId={useRouteParam("mandateId")} />;
}
function CandidateEditPage() {
  return <CandidateForm candidateId={useRouteParam("candidateId")} />;
}
function ConsentEditPage() {
  return <ConsentForm consentId={useRouteParam("consentId")} />;
}
function EvaluationEditPage() {
  return <EvaluationForm evaluationId={useRouteParam("evaluationId")} />;
}
function SubmissionEditPage() {
  return <SubmissionForm submissionId={useRouteParam("submissionId")} />;
}
function InterviewEditPage() {
  return <InterviewForm interviewId={useRouteParam("interviewId")} />;
}
function OfferEditPage() {
  return <OfferForm offerId={useRouteParam("offerId")} />;
}
function FollowUpEditPage() {
  return <FollowUpForm followUpId={useRouteParam("followUpId")} />;
}
function JoiningEditPage() {
  return <JoiningForm joiningId={useRouteParam("joiningId")} />;
}
function InvoiceEditPage() {
  return <InvoiceForm invoiceId={useRouteParam("invoiceId")} />;
}
function PaymentEditPage() {
  return <PaymentForm paymentId={useRouteParam("paymentId")} />;
}
function GuaranteeEditPage() {
  return <GuaranteeForm guaranteeId={useRouteParam("guaranteeId")} />;
}
function ReplacementEditPage() {
  return <ReplacementForm replacementId={useRouteParam("replacementId")} />;
}
function ClientAliasEdit() {
  return <Navigate to={`/hr/recruitment/clients/${useRouteParam("clientId")}/edit`} replace />;
}
function AgreementAliasEdit() {
  return <Navigate to={`/hr/recruitment/agreements/${useRouteParam("agreementId")}/edit`} replace />;
}
function MandateAliasEdit() {
  return <Navigate to={`/hr/recruitment/mandates/${useRouteParam("mandateId")}/edit`} replace />;
}
function CandidateAliasEdit() {
  return <Navigate to={`/hr/recruitment/candidates/${useRouteParam("candidateId")}/edit`} replace />;
}
function ConsentAliasEdit() {
  return <Navigate to={`/hr/recruitment/consents/${useRouteParam("consentId")}/edit`} replace />;
}
function EvaluationAliasEdit() {
  return <Navigate to={`/hr/recruitment/evaluations/${useRouteParam("evaluationId")}/edit`} replace />;
}
function SubmissionAliasEdit() {
  return <Navigate to={`/hr/recruitment/submissions/${useRouteParam("submissionId")}/edit`} replace />;
}
function InterviewAliasEdit() {
  return <Navigate to={`/hr/recruitment/interviews/${useRouteParam("interviewId")}/edit`} replace />;
}
function OfferAliasEdit() {
  return <Navigate to={`/hr/recruitment/offers/${useRouteParam("offerId")}/edit`} replace />;
}
function FollowUpAliasEdit() {
  return <Navigate to={`/hr/recruitment/pre-joining/${useRouteParam("followUpId")}/edit`} replace />;
}
function JoiningAliasEdit() {
  return <Navigate to={`/hr/recruitment/joinings/${useRouteParam("joiningId")}/edit`} replace />;
}
function InvoiceAliasEdit() {
  return <Navigate to={`/hr/recruitment/invoices/${useRouteParam("invoiceId")}/edit`} replace />;
}
function PaymentAliasEdit() {
  return <Navigate to={`/hr/recruitment/payments/${useRouteParam("paymentId")}/edit`} replace />;
}
function GuaranteeAliasEdit() {
  return <Navigate to={`/hr/recruitment/guarantees/${useRouteParam("guaranteeId")}/edit`} replace />;
}
function ReplacementAliasEdit() {
  return <Navigate to={`/hr/recruitment/replacements/${useRouteParam("replacementId")}/edit`} replace />;
}
function AiInterviewDetailPage() {
  return <AiInterviewDetail interviewId={useRouteParam("interviewId")} />;
}
function CareerJobRoute() {
  return <CareerJobPage mandateId={useRouteParam("mandateId")} />;
}
function PublicAiInterviewPage() {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b px-6 py-4">
        <p className="text-sm text-muted-foreground">Zentroverse AI Assessment</p>
      </header>
      <main className="px-4">
        <AiInterviewSession token={useRouteParam("token")} />
      </main>
    </div>
  );
}

function DashboardPage() {
  return (
    <PageContainer width="wide" breadcrumbs={false}>
      <DashboardView />
    </PageContainer>
  );
}

function FoundationsPage() {
  return (
    <PageContainer>
      <PageHeader
        eyebrow="Foundations"
        title="The visual language"
        description="A restrained palette, two typefaces, and spacing that does the heavy lifting."
      />
      <FoundationsGallery />
    </PageContainer>
  );
}

function ComponentsPage() {
  return (
    <PageContainer>
      <PageHeader
        eyebrow="Components"
        title="Reusable building blocks"
        description="Primitives from shadcn/ui, tuned to Zentroverse."
      />
      <ComponentGallery />
    </PageContainer>
  );
}

function PatternsPage() {
  return (
    <PageContainer>
      <PageHeader
        eyebrow="Patterns"
        title="How screens come together"
        description="Recipes for forms, empty states, metrics, and confirmation."
      />
      <PatternGallery />
    </PageContainer>
  );
}

function RecruitmentReportsPage() {
  return (
    <ReportsPageView
      initialTab="recruitment"
      title="Recruitment reports"
      description="Pipeline, applications, and hires by job."
      tabs={["recruitment"] as const}
    />
  );
}

export default function PeopleflowRoot() {
  return (
    <div className="peopleflow-root h-svh overflow-hidden">
      <AppProviders>
        <Routes>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route element={<AuthLayout />}>
            <Route path="login" element={<LoginForm />} />
            <Route path="register" element={<RegisterForm />} />
            <Route path="forgot-password" element={<ForgotPasswordForm />} />
            <Route path="reset-password" element={<ResetPasswordPage />} />
          </Route>

          <Route path="careers" element={<CareersLayout />}>
            <Route index element={<CareersPage />} />
            <Route path=":mandateId" element={<CareerJobRoute />} />
          </Route>

          <Route path="ai-interview/:token" element={<PublicAiInterviewPage />} />

          <Route element={<WorkspaceLayout />}>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="recruitment-dashboard" element={<Navigate to="/hr/recruitment" replace />} />
            <Route path="audit-logs" element={<Navigate to="/hr/recruitment/audit-logs" replace />} />
            <Route path="clients" element={<Navigate to="/hr/recruitment/clients" replace />} />
            <Route path="clients/new" element={<Navigate to="/hr/recruitment/clients/new" replace />} />
            <Route path="clients/:clientId/edit" element={<ClientAliasEdit />} />
            <Route path="agreements" element={<Navigate to="/hr/recruitment/agreements" replace />} />
            <Route path="agreements/new" element={<Navigate to="/hr/recruitment/agreements/new" replace />} />
            <Route path="agreements/:agreementId/edit" element={<AgreementAliasEdit />} />
            <Route path="mandates" element={<Navigate to="/hr/recruitment/mandates" replace />} />
            <Route path="mandates/new" element={<Navigate to="/hr/recruitment/mandates/new" replace />} />
            <Route path="mandates/:mandateId/edit" element={<MandateAliasEdit />} />
            <Route path="candidates" element={<Navigate to="/hr/recruitment/candidates" replace />} />
            <Route path="candidates/new" element={<Navigate to="/hr/recruitment/candidates/new" replace />} />
            <Route path="candidates/:candidateId/edit" element={<CandidateAliasEdit />} />
            <Route path="consents" element={<Navigate to="/hr/recruitment/consents" replace />} />
            <Route path="consents/new" element={<Navigate to="/hr/recruitment/consents/new" replace />} />
            <Route path="consents/:consentId/edit" element={<ConsentAliasEdit />} />
            <Route path="evaluations" element={<Navigate to="/hr/recruitment/evaluations" replace />} />
            <Route path="evaluations/new" element={<Navigate to="/hr/recruitment/evaluations/new" replace />} />
            <Route path="evaluations/:evaluationId/edit" element={<EvaluationAliasEdit />} />
            <Route path="submissions" element={<Navigate to="/hr/recruitment/submissions" replace />} />
            <Route path="submissions/new" element={<Navigate to="/hr/recruitment/submissions/new" replace />} />
            <Route path="submissions/:submissionId/edit" element={<SubmissionAliasEdit />} />
            <Route path="interviews" element={<Navigate to="/hr/recruitment/interviews" replace />} />
            <Route path="interviews/new" element={<Navigate to="/hr/recruitment/interviews/new" replace />} />
            <Route path="interviews/:interviewId/edit" element={<InterviewAliasEdit />} />
            <Route path="offers" element={<Navigate to="/hr/recruitment/offers" replace />} />
            <Route path="offers/new" element={<Navigate to="/hr/recruitment/offers/new" replace />} />
            <Route path="offers/:offerId/edit" element={<OfferAliasEdit />} />
            <Route path="follow-ups" element={<Navigate to="/hr/recruitment/pre-joining" replace />} />
            <Route path="follow-ups/new" element={<Navigate to="/hr/recruitment/pre-joining/new" replace />} />
            <Route path="follow-ups/:followUpId/edit" element={<FollowUpAliasEdit />} />
            <Route path="joinings" element={<Navigate to="/hr/recruitment/joinings" replace />} />
            <Route path="joinings/new" element={<Navigate to="/hr/recruitment/joinings/new" replace />} />
            <Route path="joinings/:joiningId/edit" element={<JoiningAliasEdit />} />
            <Route path="invoices" element={<Navigate to="/hr/recruitment/invoices" replace />} />
            <Route path="invoices/new" element={<Navigate to="/hr/recruitment/invoices/new" replace />} />
            <Route path="invoices/:invoiceId/edit" element={<InvoiceAliasEdit />} />
            <Route path="payments" element={<Navigate to="/hr/recruitment/payments" replace />} />
            <Route path="payments/new" element={<Navigate to="/hr/recruitment/payments/new" replace />} />
            <Route path="payments/:paymentId/edit" element={<PaymentAliasEdit />} />
            <Route path="guarantees" element={<Navigate to="/hr/recruitment/guarantees" replace />} />
            <Route path="guarantees/new" element={<Navigate to="/hr/recruitment/guarantees/new" replace />} />
            <Route path="guarantees/:guaranteeId/edit" element={<GuaranteeAliasEdit />} />
            <Route path="replacements" element={<Navigate to="/hr/recruitment/replacements" replace />} />
            <Route path="replacements/new" element={<Navigate to="/hr/recruitment/replacements/new" replace />} />
            <Route path="replacements/:replacementId/edit" element={<ReplacementAliasEdit />} />
            <Route path="dashboard" element={<DashboardPage />} />
            <Route path="employees" element={<EmployeeDirectory />} />
            <Route path="employees/new" element={<EmployeeForm />} />
            <Route path="employees/:employeeId" element={<EmployeeProfilePage />} />
            <Route path="employees/:employeeId/edit" element={<EmployeeEditPage />} />
            <Route path="attendance" element={<AttendanceView />} />
            <Route path="leave" element={<LeaveView />} />
            <Route path="leave/new" element={<LeaveApplyPage />} />
            <Route path="organization" element={<OrganizationSettings />} />
            <Route path="departments" element={<DepartmentList />} />
            <Route path="departments/new" element={<DepartmentForm />} />
            <Route path="departments/:departmentId/edit" element={<DepartmentEditPage />} />
            <Route path="designations" element={<DesignationList />} />
            <Route path="designations/new" element={<DesignationForm />} />
            <Route path="designations/:designationId/edit" element={<DesignationEditPage />} />
            <Route path="documents" element={<DocumentsPageView />} />
            <Route path="assets" element={<AssetsPageView />} />
            <Route path="announcements" element={<AnnouncementsFeed />} />
            <Route path="announcements/new" element={<AnnouncementForm />} />
            <Route path="announcements/:announcementId" element={<AnnouncementDetailPage />} />
            <Route path="announcements/:announcementId/edit" element={<AnnouncementEditPage />} />
            <Route path="notifications" element={<NotificationsPageView />} />
            <Route path="payroll" element={<PayrollPageView />} />
            <Route path="performance" element={<PerformancePageView />} />
            <Route path="performance/increments" element={<PerformanceIncrementView />} />
            <Route path="jobs" element={<RecruitmentView />} />
            <Route path="reports" element={<ReportsPageView />} />
            <Route path="settings" element={<AccountSettings />} />
            <Route path="profile" element={<ProfileView />} />
            <Route path="profile/edit" element={<ProfileEditForm />} />
            <Route path="profile/change-password" element={<ChangePasswordPageView />} />
            <Route path="design-system" element={<DesignSystemPage />} />
            <Route path="foundations" element={<FoundationsPage />} />
            <Route path="components" element={<ComponentsPage />} />
            <Route path="patterns" element={<PatternsPage />} />
            <Route path="recruitment" element={<RecruitmentOverviewPage />} />
            <Route path="recruitment/pipeline" element={<PipelineView />} />
            <Route path="recruitment/clients" element={<ClientList />} />
            <Route path="recruitment/clients/new" element={<ClientForm />} />
            <Route path="recruitment/clients/:clientId/edit" element={<ClientEditPage />} />
            <Route path="recruitment/agreements" element={<AgreementList />} />
            <Route path="recruitment/agreements/new" element={<AgreementForm />} />
            <Route path="recruitment/agreements/:agreementId/edit" element={<AgreementEditPage />} />
            <Route path="recruitment/mandates" element={<MandateList />} />
            <Route path="recruitment/mandates/new" element={<MandateForm />} />
            <Route path="recruitment/mandates/:mandateId/edit" element={<MandateEditPage />} />
            <Route path="recruitment/candidates" element={<CandidateList />} />
            <Route path="recruitment/candidates/new" element={<CandidateForm />} />
            <Route path="recruitment/candidates/:candidateId/edit" element={<CandidateEditPage />} />
            <Route path="recruitment/applications" element={<JobApplicationList />} />
            <Route path="recruitment/consents" element={<ConsentList />} />
            <Route path="recruitment/consents/new" element={<ConsentForm />} />
            <Route path="recruitment/consents/:consentId/edit" element={<ConsentEditPage />} />
            <Route path="recruitment/evaluations" element={<EvaluationList />} />
            <Route path="recruitment/evaluations/new" element={<EvaluationForm />} />
            <Route path="recruitment/evaluations/:evaluationId/edit" element={<EvaluationEditPage />} />
            <Route path="recruitment/submissions" element={<SubmissionList />} />
            <Route path="recruitment/submissions/new" element={<SubmissionForm />} />
            <Route path="recruitment/submissions/:submissionId/edit" element={<SubmissionEditPage />} />
            <Route path="recruitment/interviews" element={<InterviewList />} />
            <Route path="recruitment/interviews/new" element={<InterviewForm />} />
            <Route path="recruitment/interviews/:interviewId/edit" element={<InterviewEditPage />} />
            <Route path="recruitment/ai-interviews" element={<AiInterviewList />} />
            <Route path="recruitment/ai-interviews/:interviewId" element={<AiInterviewDetailPage />} />
            <Route path="recruitment/offers" element={<OfferList />} />
            <Route path="recruitment/offers/new" element={<OfferForm />} />
            <Route path="recruitment/offers/:offerId/edit" element={<OfferEditPage />} />
            <Route path="recruitment/pre-joining" element={<FollowUpList />} />
            <Route path="recruitment/pre-joining/new" element={<FollowUpForm />} />
            <Route path="recruitment/pre-joining/:followUpId/edit" element={<FollowUpEditPage />} />
            <Route path="recruitment/joinings" element={<JoiningList />} />
            <Route path="recruitment/joinings/new" element={<JoiningForm />} />
            <Route path="recruitment/joinings/:joiningId/edit" element={<JoiningEditPage />} />
            <Route path="recruitment/invoices" element={<InvoiceList />} />
            <Route path="recruitment/invoices/new" element={<InvoiceForm />} />
            <Route path="recruitment/invoices/:invoiceId/edit" element={<InvoiceEditPage />} />
            <Route path="recruitment/payments" element={<PaymentList />} />
            <Route path="recruitment/payments/new" element={<PaymentForm />} />
            <Route path="recruitment/payments/:paymentId/edit" element={<PaymentEditPage />} />
            <Route path="recruitment/guarantees" element={<GuaranteeList />} />
            <Route path="recruitment/guarantees/new" element={<GuaranteeForm />} />
            <Route path="recruitment/guarantees/:guaranteeId/edit" element={<GuaranteeEditPage />} />
            <Route path="recruitment/replacements" element={<ReplacementList />} />
            <Route path="recruitment/replacements/new" element={<ReplacementForm />} />
            <Route path="recruitment/replacements/:replacementId/edit" element={<ReplacementEditPage />} />
            <Route path="recruitment/reports" element={<RecruitmentReportsPage />} />
            <Route path="recruitment/audit-logs" element={<AuditLogList />} />
          </Route>
        </Routes>
      </AppProviders>
    </div>
  );
}

