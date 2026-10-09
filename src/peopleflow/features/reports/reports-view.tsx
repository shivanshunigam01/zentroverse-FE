
import { useState } from "react"
import { useQuery } from "@tanstack/react-query"

import { PageContainer } from "@hr/components/layout/page-container"
import { PageHeader } from "@hr/components/layout/page-header"
import { LoadingSkeleton } from "@hr/components/shared/loading-state"
import { StatCard } from "@hr/components/shared/stat-card"
import { Input } from "@hr/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@hr/components/ui/tabs"
import { REPORT_LABELS, REPORT_TITLES, REPORT_TYPES, defaultReportRange } from "@hr/constants/reports"
import { NativeSelect } from "@hr/features/organization/native-select"
import { QueryErrorState } from "@hr/features/organization/query-error-state"
import { ReportBarChart, ReportDonutChart, ReportLineChart } from "@hr/features/reports/report-charts"
import { ReportTable } from "@hr/features/reports/report-table"
import { getErrorMessage } from "@hr/services/http"
import { listDepartments, organizationKeys } from "@hr/services/organization"
import { getReport, reportKeys } from "@hr/services/reports"
import type { ReportType } from "@hr/types/reports"

export function ReportsPageView({
  initialTab = "employee-growth",
  title = "Reports",
  description = "Org-wide trends for people, time, hiring, and pay. One report at a time.",
  tabs,
}: {
  initialTab?: ReportType
  title?: string
  description?: string
  tabs?: readonly ReportType[]
}) {
  const defaults = defaultReportRange()
  const availableTabs = tabs ?? REPORT_TYPES
  const [tab, setTab] = useState<ReportType>(initialTab)
  const [from, setFrom] = useState(defaults.from)
  const [to, setTo] = useState(defaults.to)
  const [departmentId, setDepartmentId] = useState("all")

  const query = { from, to, departmentId: departmentId === "all" ? undefined : departmentId }

  const reportQuery = useQuery({
    queryKey: reportKeys.report(tab, query),
    queryFn: () => getReport(tab, query),
  })

  const departmentsQuery = useQuery({
    queryKey: organizationKeys.departments({ page: 1, limit: 50, isActive: "true" }),
    queryFn: () => listDepartments({ page: 1, limit: 50, isActive: "true" }),
  })

  const report = reportQuery.data
  const copy = REPORT_TITLES[tab]

  return (
    <PageContainer>
      <PageHeader title={title} description={description} />

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        <Input
          type="date"
          className="w-full min-w-0 sm:max-w-[12.5rem]"
          value={from}
          max={to}
          onChange={(event) => setFrom(event.target.value)}
          aria-label="From date"
        />
        <Input
          type="date"
          className="w-full min-w-0 sm:max-w-[12.5rem]"
          value={to}
          min={from}
          onChange={(event) => setTo(event.target.value)}
          aria-label="To date"
        />
        <NativeSelect
          className="w-full min-w-0 sm:max-w-xs"
          value={departmentId}
          onChange={(event) => setDepartmentId(event.target.value)}
          aria-label="Department"
        >
          <option value="all">All departments</option>
          {(departmentsQuery.data?.items ?? []).map((department) => (
            <option key={department.id} value={department.id}>
              {department.name}
            </option>
          ))}
        </NativeSelect>
      </div>

      <Tabs
        value={tab}
        onValueChange={(value) => {
          if (typeof value === "string") setTab(value as ReportType)
        }}
      >
        <TabsList variant="line" className="mb-4 h-auto w-full shrink-0 flex-wrap justify-start gap-x-4 border-b border-border pb-px">
          {availableTabs.map((type) => (
            <TabsTrigger key={type} value={type}>
              {REPORT_LABELS[type]}
            </TabsTrigger>
          ))}
        </TabsList>

        {availableTabs.map((type) => (
          <TabsContent key={type} value={type} className="space-y-4">
            {tab !== type ? null : (
              <>
                <p className="text-sm text-muted-foreground">{copy.description}</p>
                {reportQuery.isLoading ? <LoadingSkeleton rows={6} /> : null}
                {reportQuery.isError ? (
                  <QueryErrorState
                    title={`Could not load ${copy.title.toLowerCase()}`}
                    message={getErrorMessage(reportQuery.error, "Unable to load this report")}
                    onRetry={() => void reportQuery.refetch()}
                  />
                ) : null}
                {report ? (
                  <>
                    <div className="grid min-w-0 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                      {report.metrics.map((item) => (
                        <StatCard
                          key={item.label}
                          label={item.label}
                          value={item.value}
                          hint={item.hint}
                        />
                      ))}
                    </div>
                    <div className="grid min-w-0 gap-4 lg:grid-cols-5">
                      {report.line ? (
                        <div className={report.pie ? "lg:col-span-3" : "lg:col-span-5"}>
                          <ReportLineChart chart={report.line} />
                        </div>
                      ) : report.bar ? (
                        <div className={report.pie ? "lg:col-span-3" : "lg:col-span-5"}>
                          <ReportBarChart chart={report.bar} />
                        </div>
                      ) : null}
                      {report.pie ? (
                        <div className="lg:col-span-2">
                          <ReportDonutChart chart={report.pie} />
                        </div>
                      ) : null}
                    </div>
                    {report.line && report.bar ? <ReportBarChart chart={report.bar} /> : null}
                    <ReportTable
                      title={report.table.title}
                      columns={report.table.columns}
                      rows={report.table.rows}
                      filename={`${type}-${from}-to-${to}.csv`}
                    />
                  </>
                ) : null}
              </>
            )}
          </TabsContent>
        ))}
      </Tabs>
    </PageContainer>
  )
}
