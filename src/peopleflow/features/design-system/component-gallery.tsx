"use client"

import { CircleCheck, FolderOpen, Info, TriangleAlert } from "lucide-react"
import { toast } from "sonner"

import { EmptyState, LoadingSkeleton, LoadingState, StatusBadge } from "@hr/components/shared"
import { Preview, ShowcaseSection } from "@hr/features/design-system/preview"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@hr/components/ui/accordion"
import { Alert, AlertDescription, AlertTitle } from "@hr/components/ui/alert"
import { Avatar, AvatarFallback, AvatarGroup } from "@hr/components/ui/avatar"
import { Badge } from "@hr/components/ui/badge"
import { Button } from "@hr/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@hr/components/ui/card"
import { Checkbox } from "@hr/components/ui/checkbox"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@hr/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@hr/components/ui/dropdown-menu"
import { Input } from "@hr/components/ui/input"
import { Kbd } from "@hr/components/ui/kbd"
import { Label } from "@hr/components/ui/label"
import { Progress } from "@hr/components/ui/progress"
import { RadioGroup, RadioGroupItem } from "@hr/components/ui/radio-group"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@hr/components/ui/select"
import { Skeleton } from "@hr/components/ui/skeleton"
import { Spinner } from "@hr/components/ui/spinner"
import { Switch } from "@hr/components/ui/switch"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@hr/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@hr/components/ui/tabs"
import { Textarea } from "@hr/components/ui/textarea"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@hr/components/ui/tooltip"
import {
  Modal,
  ModalClose,
  ModalContent,
  ModalDescription,
  ModalFooter,
  ModalHeader,
  ModalTitle,
  ModalTrigger,
} from "@hr/components/ui/modal"

const selectItems = [
  { value: "comfortable", label: "Comfortable" },
  { value: "compact", label: "Compact" },
  { value: "spacious", label: "Spacious" },
]

export function ComponentGallery() {
  return (
    <div className="space-y-12">
      <ShowcaseSection
        title="Buttons"
        description="Navy for primary work. Coral for emphasis. Quiet variants for everything else."
      >
        <Preview className="flex flex-wrap items-center gap-2">
          <Button>Primary</Button>
          <Button variant="brand">Accent</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="success">Success</Button>
          <Button variant="destructive">Destructive</Button>
          <Button variant="link">Link</Button>
          <Button disabled>Disabled</Button>
        </Preview>
      </ShowcaseSection>

      <ShowcaseSection title="Inputs" description="36px controls, a quiet hover border, and a navy focus ring.">
        <Preview className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="name">Full name</Label>
            <Input id="name" placeholder="Alex Rivera" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" placeholder="alex@peopleflow.app" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="disabled-field">Disabled</Label>
            <Input id="disabled-field" disabled placeholder="Read only" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="invalid-field">Invalid</Label>
            <Input id="invalid-field" aria-invalid placeholder="Needs attention" />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="notes">Notes</Label>
            <Textarea id="notes" placeholder="Keep this short and useful." />
          </div>
        </Preview>
      </ShowcaseSection>

      <ShowcaseSection title="Selection">
        <div className="grid gap-4 lg:grid-cols-2">
          <Preview className="space-y-4">
            <div className="flex flex-wrap items-center gap-6">
              <label className="flex items-center gap-2 text-sm">
                <Checkbox defaultChecked />
                Benefits enrolled
              </label>
              <label className="flex items-center gap-2 text-sm">
                <Switch defaultChecked />
                Notifications
              </label>
              <label className="flex items-center gap-2 text-sm text-muted-foreground">
                <Checkbox disabled />
                Disabled
              </label>
              <label className="flex items-center gap-2 text-sm text-muted-foreground">
                <Switch disabled />
                Off
              </label>
            </div>
            <RadioGroup defaultValue="full" className="gap-3">
              <label className="flex items-center gap-2 text-sm">
                <RadioGroupItem value="full" />
                Full-time
              </label>
              <label className="flex items-center gap-2 text-sm">
                <RadioGroupItem value="part" />
                Part-time
              </label>
            </RadioGroup>
          </Preview>
          <Preview className="space-y-3">
            <Label>Density</Label>
            <Select defaultValue="comfortable" items={selectItems}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {selectItems.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Preview>
        </div>
      </ShowcaseSection>

      <ShowcaseSection title="Badges & status">
        <Preview className="flex flex-wrap gap-2">
          <Badge>Navy</Badge>
          <Badge variant="brand">Coral</Badge>
          <Badge variant="success">Active</Badge>
          <Badge variant="warning">Pending</Badge>
          <Badge variant="destructive">Blocked</Badge>
          <Badge variant="secondary">Muted</Badge>
          <Badge variant="outline">Outline</Badge>
          <StatusBadge label="Draft" tone="muted" />
          <StatusBadge label="Live" tone="success" />
          <StatusBadge label="In review" tone="warning" />
        </Preview>
      </ShowcaseSection>

      <ShowcaseSection title="Card" description="A white surface, a 10px radius, and a quiet shadow. Not a floating glass panel.">
        <Preview className="grid gap-4 sm:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Workspace</CardTitle>
              <CardDescription>Group related content without extra decoration.</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Use cards for summaries, settings groups, and empty placeholders.
              </p>
            </CardContent>
            <CardFooter>
              <Button size="sm" variant="outline">
                Secondary
              </Button>
              <Button size="sm" className="ml-auto">
                Continue
              </Button>
            </CardFooter>
          </Card>
          <EmptyState
            icon={FolderOpen}
            title="No records yet"
            description="EmptyState is a reusable pattern, not a page. Offer one clear next step."
            action={
              <Button variant="outline" size="sm">
                Add sample
              </Button>
            }
          />
        </Preview>
      </ShowcaseSection>

      <ShowcaseSection title="Feedback">
        <div className="space-y-3">
          <Alert>
            <Info />
            <AlertTitle>Calm by default</AlertTitle>
            <AlertDescription>
              Use alerts for system messages, not decoration.
            </AlertDescription>
          </Alert>
          <Alert variant="success">
            <CircleCheck />
            <AlertTitle>Saved</AlertTitle>
            <AlertDescription>Changes are stored locally in this demo.</AlertDescription>
          </Alert>
          <Alert variant="warning">
            <TriangleAlert />
            <AlertTitle>Check this later</AlertTitle>
            <AlertDescription>Warning stays warm, never loud.</AlertDescription>
          </Alert>
        </div>
      </ShowcaseSection>

      <ShowcaseSection title="Overlays">
        <Preview className="flex flex-wrap gap-2">
          <Dialog>
            <DialogTrigger render={<Button variant="outline" />}>
              Open dialog
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>A quiet dialog</DialogTitle>
                <DialogDescription>
                  Dialogs should ask one thing and get out of the way.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <DialogClose render={<Button variant="outline" />}>
                  Close
                </DialogClose>
              <Button variant="brand">Continue</Button>
            </DialogFooter>
          </DialogContent>
          </Dialog>
          <Modal>
            <ModalTrigger render={<Button variant="outline" />}>
              Open modal
            </ModalTrigger>
            <ModalContent>
              <ModalHeader>
                <ModalTitle>A roomier modal</ModalTitle>
                <ModalDescription>
                  Use Modal for longer content. Dialog stays compact.
                </ModalDescription>
              </ModalHeader>
              <ModalFooter>
                <ModalClose render={<Button variant="outline" />}>
                  Close
                </ModalClose>
                <Button>Done</Button>
              </ModalFooter>
            </ModalContent>
          </Modal>
          <DropdownMenu>
            <DropdownMenuTrigger render={<Button variant="outline" />}>
              Open menu
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuLabel>Workspace</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem>Profile</DropdownMenuItem>
              <DropdownMenuItem>Preferences</DropdownMenuItem>
              <DropdownMenuItem variant="destructive">Sign out</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Tooltip>
            <TooltipTrigger render={<Button variant="outline" />}>
              Hover me
            </TooltipTrigger>
            <TooltipContent>Short, useful, and immediate.</TooltipContent>
          </Tooltip>
          <Button
            variant="secondary"
            onClick={() => toast.success("Toast sent", { description: "Use these for completed actions." })}
          >
            Toast
          </Button>
        </Preview>
      </ShowcaseSection>

      <ShowcaseSection title="Navigation">
        <Preview>
          <Tabs defaultValue="overview">
            <TabsList>
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="activity">Activity</TabsTrigger>
              <TabsTrigger value="settings">Settings</TabsTrigger>
            </TabsList>
            <TabsContent value="overview" className="pt-4 text-muted-foreground">
              Tabs keep related views in place without extra routes.
            </TabsContent>
            <TabsContent value="activity" className="pt-4 text-muted-foreground">
              Activity would live here once modules are added.
            </TabsContent>
            <TabsContent value="settings" className="pt-4 text-muted-foreground">
              Settings stay close to the work.
            </TabsContent>
          </Tabs>
        </Preview>
      </ShowcaseSection>

      <ShowcaseSection title="Data">
        <Preview className="space-y-5 p-0 sm:p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow>
                <TableCell className="font-medium">Maya Chen</TableCell>
                <TableCell>Design lead</TableCell>
                <TableCell>
                  <Badge variant="success">Active</Badge>
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell className="font-medium">Jordan Blake</TableCell>
                <TableCell>Engineer</TableCell>
                <TableCell>
                  <Badge variant="warning">Pending</Badge>
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell className="font-medium">Priya Shah</TableCell>
                <TableCell>People partner</TableCell>
                <TableCell>
                  <Badge variant="secondary">Away</Badge>
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </Preview>
      </ShowcaseSection>

      <ShowcaseSection title="Progress, avatars, and loading">
        <div className="grid gap-4 lg:grid-cols-2">
          <Preview className="space-y-4">
            <Progress value={64}>
              <div className="flex w-full items-center">
                <span className="text-sm font-medium">Onboarding</span>
              </div>
            </Progress>
            <div className="flex items-center gap-3">
              <Spinner />
              <Skeleton className="h-4 w-40" />
            </div>
            <p className="text-sm text-muted-foreground">
              Shortcut <Kbd>/</Kbd> is reserved for search.
            </p>
          </Preview>
          <Preview className="flex items-center gap-3">
            <AvatarGroup>
              <Avatar>
                <AvatarFallback>MC</AvatarFallback>
              </Avatar>
              <Avatar>
                <AvatarFallback>JB</AvatarFallback>
              </Avatar>
              <Avatar>
                <AvatarFallback>PS</AvatarFallback>
              </Avatar>
            </AvatarGroup>
          </Preview>
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          <LoadingState
            label="Fetching records"
            description="This placeholder is ready before any API exists."
          />
          <Preview>
            <LoadingSkeleton rows={4} />
          </Preview>
        </div>
      </ShowcaseSection>

      <ShowcaseSection title="Accordion">
        <Preview>
          <Accordion defaultValue={["one"]}>
            <AccordionItem value="one">
              <AccordionTrigger>Why a design system first?</AccordionTrigger>
              <AccordionContent>
                Shared tokens and primitives keep later HR modules consistent
                instead of each one inventing its own look.
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="two">
              <AccordionTrigger>When do business modules land?</AccordionTrigger>
              <AccordionContent>
                After this foundation is stable: people, time, leave, and talent
                can grow on the same shell.
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </Preview>
      </ShowcaseSection>
    </div>
  )
}
