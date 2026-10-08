import {
  colorTokens,
  darkColorTokens,
  fontTokens,
  radiusTokens,
  shadowTokens,
  spaceTokens,
  typeScale,
} from "@hr/constants/tokens"
import { Heading, NumberValue, Text } from "@hr/components/shared/typography"
import { Preview, ShowcaseSection } from "@hr/features/design-system/preview"

const lightSwatches = [
  { name: "Navy / Primary", value: colorTokens.navy },
  { name: "Primary Dark", value: colorTokens.navyDark },
  { name: "Coral / Accent", value: colorTokens.coral },
  { name: "Mint / Success", value: colorTokens.success },
  { name: "Gold / Warning", value: colorTokens.warning },
  { name: "Danger", value: colorTokens.danger },
  { name: "Background", value: colorTokens.background },
  { name: "Card", value: colorTokens.card },
  { name: "Primary text", value: colorTokens.text },
  { name: "Secondary text", value: colorTokens.muted },
  { name: "Border", value: colorTokens.border },
]

const darkSwatches = [
  { name: "Background", value: darkColorTokens.background },
  { name: "Card", value: darkColorTokens.card },
  { name: "Text", value: darkColorTokens.text },
  { name: "Muted", value: darkColorTokens.muted },
  { name: "Border", value: darkColorTokens.border },
]

function Swatch({ name, value }: { name: string; value: string }) {
  return (
    <div className="space-y-2">
      <div
        className="h-16 rounded-lg border shadow-[var(--shadow-xs)]"
        style={{ background: value }}
      />
      <div>
        <p className="text-sm font-medium">{name}</p>
        <p className="font-mono text-xs text-muted-foreground">{value}</p>
      </div>
    </div>
  )
}

export function FoundationsGallery() {
  return (
    <div className="space-y-12">
      <ShowcaseSection
        title="Color"
        description="Navy carries the product. Coral is emphasis only. Mint, gold, and danger stay semantic."
      >
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {lightSwatches.map((token) => (
            <Swatch key={token.name} {...token} />
          ))}
        </div>
      </ShowcaseSection>

      <ShowcaseSection
        title="Dark surfaces"
        description="Dark mode uses Primary Dark. Coral stays the accent. No extra hues."
      >
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {darkSwatches.map((token) => (
            <Swatch key={token.name} {...token} />
          ))}
        </div>
      </ShowcaseSection>

      <ShowcaseSection
        title="Typography"
        description={`${fontTokens.heading} for headings and numbers. ${fontTokens.body} for body and UI.`}
      >
        <Preview className="space-y-6">
          <div className="space-y-2">
            <p className="text-xs tracking-[0.16em] text-muted-foreground uppercase">
              Display · Sora
            </p>
            <Heading size="display">People, made simple.</Heading>
            <Text tone="muted">
              Calm hierarchy, generous line-height, and numbers that stay aligned.
            </Text>
          </div>
          <div className="flex items-baseline gap-3">
            <NumberValue>1,248</NumberValue>
            <Text size="small" tone="muted">
              Tabular figures for metrics
            </Text>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {Object.entries(typeScale).map(([name, scale]) => (
              <div key={name} className="space-y-1">
                <p className="text-xs text-muted-foreground uppercase">{name}</p>
                <p
                  className={scale.family === "heading" ? "font-heading font-semibold" : ""}
                  style={{
                    fontSize: scale.size,
                    lineHeight: scale.lineHeight,
                    fontWeight: scale.weight,
                  }}
                >
                  The quick brown fox
                </p>
              </div>
            ))}
          </div>
        </Preview>
      </ShowcaseSection>

      <ShowcaseSection title="Spacing" description="An 8px-based scale. Prefer space over decoration.">
        <Preview>
          <div className="flex flex-wrap items-end gap-4">
            {Object.entries(spaceTokens).map(([name, value]) => (
              <div key={name} className="space-y-2">
                <div className="bg-primary/80" style={{ width: value, height: value }} />
                <p className="text-xs text-muted-foreground">
                  {name} · {value}
                </p>
              </div>
            ))}
          </div>
        </Preview>
      </ShowcaseSection>

      <ShowcaseSection
        title="Radius & elevation"
        description="10px is the default radius. Shadows lift a surface quietly — they never float it."
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Preview>
            <p className="mb-4 text-sm font-medium">Radius</p>
            <div className="flex flex-wrap gap-4">
              {Object.entries(radiusTokens).map(([name, value]) => (
                <div key={name} className="space-y-2 text-center">
                  <div
                    className="size-14 border bg-muted"
                    style={{ borderRadius: value }}
                  />
                  <p className="text-xs text-muted-foreground">
                    {name} {value}
                  </p>
                </div>
              ))}
            </div>
          </Preview>
          <Preview>
            <p className="mb-4 text-sm font-medium">Elevation</p>
            <div className="grid gap-3">
              {(
                [
                  ["xs", shadowTokens.xs],
                  ["sm", shadowTokens.sm],
                  ["card", shadowTokens.card],
                  ["overlay", shadowTokens.overlay],
                ] as const
              ).map(([name, value]) => (
                <div
                  key={name}
                  className="rounded-lg bg-card p-4 text-sm"
                  style={{ boxShadow: value }}
                >
                  {name}
                </div>
              ))}
            </div>
          </Preview>
        </div>
      </ShowcaseSection>
    </div>
  )
}
