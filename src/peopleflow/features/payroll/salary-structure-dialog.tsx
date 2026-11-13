"use client"

import { forwardRef, useEffect, useMemo, useState, type ComponentProps } from "react"
import { useQuery } from "@tanstack/react-query"
import { AlertCircle } from "lucide-react"
import { toast } from "sonner"

import { Alert, AlertDescription } from "@hr/components/ui/alert"
import { Button } from "@hr/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@hr/components/ui/dialog"
import { Field, FieldError, FieldGroup, FieldLabel } from "@hr/components/ui/field"
import { Input } from "@hr/components/ui/input"
import { computePayroll, todayKey } from "@hr/constants/payroll"
import { NativeSelect } from "@hr/features/organization/native-select"
import { SalaryBreakdown } from "@hr/features/payroll/salary-breakdown"
import {
  moneyToNumber,
  salaryStructureFormSchema,
  type SalaryStructureFormValues,
} from "@hr/features/payroll/schemas"
import { useAppForm } from "@hr/lib/form"
import { employeeKeys, listEmployees } from "@hr/services/employees"
import { getErrorMessage } from "@hr/services/http"
import { createSalaryStructure, listSalaryStructures } from "@hr/services/payroll"
import type { SalaryStructure } from "@hr/types/payroll"

const emptyValues: SalaryStructureFormValues = {
  employeeId: "",
  basicSalary: "0",
  hra: "0",
  allowances: "0",
  bonus: "0",
  deductions: "0",
  effectiveFrom: todayKey(),
}

function asMoneyString(value: number) {
  return String(value)
}

export function SalaryStructureDialog({
  open,
  onOpenChange,
  employeeId,
  structure,
  onSaved,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  employeeId?: string
  structure?: SalaryStructure | null
  onSaved: () => Promise<void>
}) {
  const [formError, setFormError] = useState<string | null>(null)
  const lockedEmployeeId = employeeId || structure?.employeeId || ""
  const form = useAppForm(salaryStructureFormSchema, { defaultValues: emptyValues })

  const employeesQuery = useQuery({
    queryKey: employeeKeys.list({ page: 1, limit: 50, employmentStatus: "active" }),
    queryFn: () => listEmployees({ page: 1, limit: 50, employmentStatus: "active" }),
    enabled: open && !lockedEmployeeId,
  })

  const currentQuery = useQuery({
    queryKey: ["payroll", "structures", "prefill", lockedEmployeeId],
    queryFn: () => listSalaryStructures({ employeeId: lockedEmployeeId, page: 1, limit: 1 }),
    enabled: open && Boolean(lockedEmployeeId) && !structure,
  })

  useEffect(() => {
    if (!open) return
    setFormError(null)
    const source = structure ?? currentQuery.data?.items[0]
    form.reset({
      employeeId: lockedEmployeeId || source?.employeeId || "",
      basicSalary: asMoneyString(source?.basicSalary ?? 0),
      hra: asMoneyString(source?.hra ?? 0),
      allowances: asMoneyString(source?.allowances ?? 0),
      bonus: asMoneyString(source?.bonus ?? 0),
      deductions: asMoneyString(source?.deductions ?? 0),
      effectiveFrom: todayKey(),
    })
  }, [currentQuery.data, form, lockedEmployeeId, open, structure])

  const submitting = form.formState.isSubmitting
  const watched = form.watch()
  const breakdown = useMemo(
    () =>
      computePayroll({
        basicSalary: Number(watched.basicSalary) || 0,
        hra: Number(watched.hra) || 0,
        allowances: Number(watched.allowances) || 0,
        bonus: Number(watched.bonus) || 0,
        deductions: Number(watched.deductions) || 0,
      }),
    [watched.allowances, watched.basicSalary, watched.bonus, watched.deductions, watched.hra]
  )

  async function onSubmit(values: SalaryStructureFormValues) {
    setFormError(null)
    try {
      await createSalaryStructure({
        employeeId: values.employeeId,
        basicSalary: moneyToNumber(values.basicSalary),
        hra: moneyToNumber(values.hra),
        allowances: moneyToNumber(values.allowances),
        bonus: moneyToNumber(values.bonus),
        deductions: moneyToNumber(values.deductions),
        effectiveFrom: values.effectiveFrom,
      })
      toast.success("Salary structure saved")
      await onSaved()
      onOpenChange(false)
    } catch (error) {
      setFormError(getErrorMessage(error, "Unable to save this salary structure"))
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent size="lg" className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Salary structure</DialogTitle>
          <DialogDescription>
            Amounts apply from the effective date. Existing payslips keep the snapshot from when they
            were generated.
          </DialogDescription>
        </DialogHeader>
        <form className="space-y-5" onSubmit={form.handleSubmit(onSubmit)} noValidate>
          {formError ? (
            <Alert variant="destructive">
              <AlertCircle />
              <AlertDescription>{formError}</AlertDescription>
            </Alert>
          ) : null}
          <FieldGroup>
            <Field data-invalid={!!form.formState.errors.employeeId || undefined}>
              <FieldLabel htmlFor="structure-employee" required>
                Employee
              </FieldLabel>
              <NativeSelect
                id="structure-employee"
                className="w-full min-w-0"
                disabled={Boolean(lockedEmployeeId) || employeesQuery.isLoading}
                {...form.register("employeeId")}
              >
                <option value="">Select employee</option>
                {lockedEmployeeId ? (
                  <option value={lockedEmployeeId}>
                    {structure?.employee?.name ??
                      currentQuery.data?.items[0]?.employee?.name ??
                      "This employee"}
                  </option>
                ) : null}
                {employeesQuery.data?.items.map((employee) => (
                  <option key={employee.id} value={employee.id}>
                    {employee.fullName} · {employee.employeeCode}
                  </option>
                ))}
              </NativeSelect>
              <FieldError>{form.formState.errors.employeeId?.message}</FieldError>
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <MoneyField
                id="basicSalary"
                label="Basic salary"
                error={form.formState.errors.basicSalary?.message}
                {...form.register("basicSalary")}
              />
              <MoneyField
                id="hra"
                label="HRA"
                error={form.formState.errors.hra?.message}
                {...form.register("hra")}
              />
              <MoneyField
                id="allowances"
                label="Allowances"
                error={form.formState.errors.allowances?.message}
                {...form.register("allowances")}
              />
              <MoneyField
                id="bonus"
                label="Bonus"
                error={form.formState.errors.bonus?.message}
                {...form.register("bonus")}
              />
              <MoneyField
                id="deductions"
                label="Deductions"
                error={form.formState.errors.deductions?.message}
                {...form.register("deductions")}
              />
              <Field data-invalid={!!form.formState.errors.effectiveFrom || undefined}>
                <FieldLabel htmlFor="effectiveFrom" required>
                  Effective from
                </FieldLabel>
                <Input id="effectiveFrom" type="date" {...form.register("effectiveFrom")} />
                <FieldError>{form.formState.errors.effectiveFrom?.message}</FieldError>
              </Field>
            </div>
          </FieldGroup>
          <SalaryBreakdown
            earnings={breakdown.earnings}
            deductions={breakdown.deductions}
            grossSalary={breakdown.grossSalary}
            totalDeductions={breakdown.totalDeductions}
            netSalary={breakdown.netSalary}
          />
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? "Saving" : "Save structure"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

const MoneyField = forwardRef<HTMLInputElement, {
  id: string
  label: string
  error?: string
} & ComponentProps<typeof Input>>(function MoneyField({
  id,
  label,
  error,
  ...inputProps
}, ref) {
  return (
    <Field data-invalid={error ? true : undefined}>
      <FieldLabel htmlFor={id} required>
        {label}
      </FieldLabel>
      <Input ref={ref} id={id} type="number" min={0} step="0.01" inputMode="decimal" {...inputProps} />
      <FieldError>{error}</FieldError>
    </Field>
  )
})

MoneyField.displayName = "MoneyField"
