"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import {
  useForm,
  type FieldValues,
  type Path,
  type UseFormProps,
  type UseFormSetError,
} from "react-hook-form"
import type { z } from "zod"

import { getFieldErrors, isApiError } from "@hr/services/http"

export function useAppForm<TValues extends FieldValues>(
  schema: z.ZodType<TValues>,
  options?: Omit<UseFormProps<TValues>, "resolver">
) {
  return useForm<TValues, unknown, TValues>({
    mode: "onSubmit",
    reValidateMode: "onChange",
    ...options,
    resolver: zodResolver(schema as never),
  })
}

export function applyApiFieldErrors<TValues extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<TValues>,
  fieldMap: Partial<Record<string, Path<TValues>>> = {}
) {
  if (!isApiError(error)) {
    return false
  }

  let applied = false
  for (const [key, messages] of Object.entries(getFieldErrors(error.errors))) {
    const message = messages[0]
    if (!message) {
      continue
    }

    setError((fieldMap[key] ?? key) as Path<TValues>, { type: "server", message })
    applied = true
  }

  return applied
}
