import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { ENQUIRY_SERVICES } from "@/data/enquiryServices";
import { cn } from "@/lib/utils";

type Props = {
  selected: string[];
  onChange: (services: string[]) => void;
  required?: boolean;
  className?: string;
};

export function EnquiryServicesField({ selected, onChange, required, className }: Props) {
  const toggle = (service: string) => {
    if (selected.includes(service)) {
      onChange(selected.filter((s) => s !== service));
    } else {
      onChange([...selected, service]);
    }
  };

  return (
    <div className={cn("space-y-2", className)}>
      <Label>
        Service{selected.length > 1 ? "s" : ""} of interest
        {required ? <span className="text-destructive"> *</span> : null}
      </Label>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 rounded-xl border border-input bg-background shadow-sm p-3 max-h-52 overflow-y-auto">
        {ENQUIRY_SERVICES.map((service) => {
          const id = `svc-${service.replace(/\s+/g, "-").toLowerCase()}`;
          const checked = selected.includes(service);
          return (
            <label
              key={service}
              htmlFor={id}
              className="flex items-center gap-2 text-sm cursor-pointer rounded-md px-1 py-0.5 hover:bg-muted/60"
            >
              <Checkbox
                id={id}
                checked={checked}
                onCheckedChange={() => toggle(service)}
              />
              <span>{service}</span>
            </label>
          );
        })}
      </div>
      {required && selected.length === 0 ? (
        <p className="text-[11px] text-muted-foreground">Select at least one service so we can route your enquiry.</p>
      ) : null}
    </div>
  );
}