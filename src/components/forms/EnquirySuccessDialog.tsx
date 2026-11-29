import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
  description?: string;
  confirmLabel?: string;
};

export function EnquirySuccessDialog({
  open,
  onOpenChange,
  title = "Thank you!",
  description = "We've received your enquiry. Our team will get back to you shortly.",
  confirmLabel = "Got it",
}: Props) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md text-center sm:text-center">
        <DialogHeader className="items-center space-y-4">
          <div
            className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary"
            aria-hidden
          >
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <DialogTitle className="text-xl font-extrabold">{title}</DialogTitle>
          <DialogDescription className="text-base leading-relaxed">{description}</DialogDescription>
        </DialogHeader>
        <DialogFooter className="sm:justify-center">
          <Button type="button" variant="hero" className="w-full sm:w-auto min-w-[8rem]" onClick={() => onOpenChange(false)}>
            {confirmLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}