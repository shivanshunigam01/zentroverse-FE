export type IncrementWorksheetRow = {
  employeeId: string
  employeeName: string
  employeeCode: string
  department: string | null
  reviewId: string | null
  reviewKind: string | null
  rating: number | null
  suggestedIncrementPercent: number
  recommendedIncrementPercent: number
  hasSalaryStructure: boolean
  currentGross: number
  projectedGross: number
}

export type IncrementWorksheet = {
  reviewPeriod: string
  ratingBands: { rating: number; incrementPercent: number }[]
  items: IncrementWorksheetRow[]
}

export type ApplyIncrementsPayload = {
  reviewPeriod: string
  effectiveFrom: string
  items: {
    employeeId: string
    incrementPercent: number
    note?: string
  }[]
}
