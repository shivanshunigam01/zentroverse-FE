"use client"

import { Monitor, Moon, Sun } from "lucide-react"
import { useTheme } from "next-themes"

import { Button } from "@hr/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@hr/components/ui/card"
import { useMounted } from "@hr/hooks/use-mounted"

export function ThemeSettingsCard() {
  const mounted = useMounted()
  const { setTheme, theme } = useTheme()

  return (
    <Card id="theme">
      <CardHeader>
        <CardTitle>Theme settings</CardTitle>
        <CardDescription>Choose light, dark, or match your device.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-wrap gap-2">
        {mounted ? (
          <>
            <Button
              type="button"
              variant={theme === "light" ? "default" : "outline"}
              onClick={() => setTheme("light")}
            >
              <Sun />
              Light
            </Button>
            <Button
              type="button"
              variant={theme === "dark" ? "default" : "outline"}
              onClick={() => setTheme("dark")}
            >
              <Moon />
              Dark
            </Button>
            <Button
              type="button"
              variant={theme === "system" ? "default" : "outline"}
              onClick={() => setTheme("system")}
            >
              <Monitor />
              System
            </Button>
          </>
        ) : (
          <Button variant="outline" disabled>
            <Sun />
            Theme
          </Button>
        )}
      </CardContent>
    </Card>
  )
}
