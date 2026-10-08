
import { useEffect } from "react"
import { ThemeProvider as NextThemesProvider, useTheme } from "next-themes"

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="light"
      enableSystem
      storageKey="peopleflow-theme"
      disableTransitionOnChange
    >
      <ThemeClassScope>{children}</ThemeClassScope>
    </NextThemesProvider>
  )
}

function ThemeClassScope({ children }: { children: React.ReactNode }) {
  const { resolvedTheme } = useTheme()

  useEffect(() => {
    const shell = document.querySelector(".peopleflow-root")
    if (!shell) return
    shell.classList.toggle("dark", resolvedTheme === "dark")
  }, [resolvedTheme])

  useEffect(() => {
    return () => {
      document.documentElement.classList.remove("light", "dark")
      document.documentElement.style.colorScheme = ""
      document.querySelector(".peopleflow-root")?.classList.remove("dark")
    }
  }, [])

  return children
}
