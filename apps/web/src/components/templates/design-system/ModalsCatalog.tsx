"use client";

import { useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  FileText,
  Info,
  Maximize2,
  Pencil,
  Save,
  ShieldAlert,
  Trash2,
  UserPlus,
} from "lucide-react";

import { Badge } from "@/components/atoms/Badge";
import { Button } from "@/components/atoms/Button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/atoms/Card";
import { Input } from "@/components/atoms/Input";
import { Textarea } from "@/components/atoms/Textarea";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/molecules/Alert";
import {
  ConfirmDialog,
  ConfirmDialogAction,
  ConfirmDialogCancel,
  ConfirmDialogContent,
  ConfirmDialogDescription,
  ConfirmDialogFooter,
  ConfirmDialogHeader,
  ConfirmDialogTitle,
  ConfirmDialogTrigger,
} from "@/components/molecules/ConfirmDialog";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/molecules/Dialog";
import { FormField } from "@/components/molecules/FormField";
import {
  ComponentExample,
  PropsTable,
  ShowcasePage,
} from "@/components/templates/design-system/Showcase";

const longContentSections = [
  "Show summary content first so users can understand the decision before scrolling.",
  "Keep secondary metadata grouped in compact rows and avoid turning a modal into a full page.",
  "Use the scrollable prop when the content can exceed the viewport, especially on laptops and mobile devices.",
  "Place critical actions in the footer and keep destructive actions visually distinct from neutral actions.",
  "For longer operational workflows, consider a page, wizard, or side sheet instead of a modal.",
  "Validate form fields inline and keep the submit state visible while the request is processing.",
];

const modalSizes = [
  {
    label: "Small modal",
    size: "sm" as const,
    description: "Short acknowledgement or single field input.",
  },
  {
    label: "Default modal",
    size: "md" as const,
    description: "General confirmation, short form, or focused content.",
  },
  {
    label: "Large modal",
    size: "lg" as const,
    description: "Multi-column forms and compact previews.",
  },
  {
    label: "Extra large modal",
    size: "xl" as const,
    description: "Dense admin preview with tables, steps, or details.",
  },
];

const modalPositions = [
  {
    label: "Top modal",
    position: "top" as const,
    icon: ArrowUp,
    description:
      "Useful for short notices that should appear near the page header.",
  },
  {
    label: "Centered modal",
    position: "center" as const,
    icon: Info,
    description: "Default for focused decisions and forms.",
  },
  {
    label: "Bottom modal",
    position: "bottom" as const,
    icon: ArrowDown,
    description:
      "Useful for compact mobile-style decisions or contextual prompts.",
  },
];

const modalRules = [
  "Use Dialog for focused, interruptive tasks that must be completed or dismissed.",
  "Use ConfirmDialog for destructive, irreversible, or high-risk decisions.",
  "Use Sheet for side workflows where users need page context while editing.",
  "Do not stack multiple modals; toggle between controlled dialogs if a sequence is required.",
  "Keep the primary action in the footer and keep close/cancel options available.",
  "Use scrollable content only when the modal can exceed the viewport.",
];

export function ModalsCatalog() {
  const [linkedModal, setLinkedModal] = useState<"first" | "second" | null>(
    null,
  );

  return (
    <ShowcasePage
      description="Dialog, confirmation, form, size, position, fullscreen, and alert modal patterns for admin workflows."
      title="Modals"
    >
      <section className="grid gap-4 xl:grid-cols-2">
        <ComponentExample
          code={`import { Dialog, DialogContent, DialogTrigger } from "@/components";`}
          description="Default modal with header, body, footer, and close behavior."
          title="Basic modal"
        >
          <Dialog>
            <DialogTrigger asChild>
              <Button>
                <FileText aria-hidden className="h-4 w-4" />
                Open basic modal
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Basic modal</DialogTitle>
                <DialogDescription>
                  Use this pattern for short admin decisions or compact
                  previews.
                </DialogDescription>
              </DialogHeader>
              <div className="rounded-md border border-border bg-surface p-4 text-sm leading-6 text-muted-foreground">
                Keep modal content concise. If the task needs navigation,
                filters, or a large table, move it to a page or side sheet.
              </div>
              <DialogFooter>
                <DialogClose asChild>
                  <Button variant="secondary">Cancel</Button>
                </DialogClose>
                <Button>
                  <Save aria-hidden className="h-4 w-4" />
                  Save changes
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </ComponentExample>

        <ComponentExample
          description="Prevent outside click and escape dismissal when the decision must be explicit."
          title="Static backdrop modal"
        >
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="secondary">
                <ShieldAlert aria-hidden className="h-4 w-4" />
                Open static backdrop modal
              </Button>
            </DialogTrigger>
            <DialogContent
              onEscapeKeyDown={(event) => event.preventDefault()}
              onInteractOutside={(event) => event.preventDefault()}
            >
              <DialogHeader>
                <DialogTitle>Required acknowledgement</DialogTitle>
                <DialogDescription>
                  Outside click and escape are disabled for this example. Use
                  this only when accidental dismissal would create risk.
                </DialogDescription>
              </DialogHeader>
              <Alert tone="warning">
                <AlertTitle>Manual action required</AlertTitle>
                <AlertDescription>
                  The user must choose an action in the footer before
                  continuing.
                </AlertDescription>
              </Alert>
              <DialogFooter>
                <DialogClose asChild>
                  <Button variant="secondary">Close</Button>
                </DialogClose>
                <DialogClose asChild>
                  <Button>I understand</Button>
                </DialogClose>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </ComponentExample>

        <ComponentExample
          description="Long content can scroll inside the modal while keeping the page stable."
          title="Scrolling long content"
        >
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="secondary">Open scrollable modal</Button>
            </DialogTrigger>
            <DialogContent scrollable size="lg">
              <DialogHeader>
                <DialogTitle>Scrollable content</DialogTitle>
                <DialogDescription>
                  Use the scrollable option when modal content can exceed the
                  viewport.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-3">
                {longContentSections.map((section, index) => (
                  <div
                    className="rounded-md border border-border bg-surface-muted p-4"
                    key={section}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <h3 className="text-sm font-semibold text-foreground">
                        Section {index + 1}
                      </h3>
                      <Badge tone="primary">Guideline</Badge>
                    </div>
                    <p className="mt-2 text-sm leading-6 text-muted-foreground">
                      {section}
                    </p>
                  </div>
                ))}
              </div>
              <DialogFooter>
                <DialogClose asChild>
                  <Button variant="secondary">Close</Button>
                </DialogClose>
                <Button>Apply review</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </ComponentExample>

        <ComponentExample
          description="Top, centered, and bottom placement for short contextual modals."
          title="Modal positions"
        >
          <div className="flex flex-wrap gap-2">
            {modalPositions.map((option) => {
              const Icon = option.icon;

              return (
                <Dialog key={option.label}>
                  <DialogTrigger asChild>
                    <Button variant="secondary">
                      <Icon aria-hidden className="h-4 w-4" />
                      {option.label}
                    </Button>
                  </DialogTrigger>
                  <DialogContent position={option.position} size="sm">
                    <DialogHeader>
                      <DialogTitle>{option.label}</DialogTitle>
                      <DialogDescription>
                        {option.description}
                      </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                      <DialogClose asChild>
                        <Button>Done</Button>
                      </DialogClose>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              );
            })}
          </div>
        </ComponentExample>

        <ComponentExample
          description="Use controlled state to move between modals without stacking overlays."
          title="Toggle between modals"
        >
          <Button onClick={() => setLinkedModal("first")} variant="secondary">
            Open first modal
          </Button>
          <Dialog
            onOpenChange={(open) => setLinkedModal(open ? "first" : null)}
            open={linkedModal === "first"}
          >
            <DialogContent>
              <DialogHeader>
                <DialogTitle>First step</DialogTitle>
                <DialogDescription>
                  This modal closes before the second modal opens.
                </DialogDescription>
              </DialogHeader>
              <div className="rounded-md border border-border bg-surface-muted p-4 text-sm leading-6 text-muted-foreground">
                Use this pattern for short decision flows. Prefer a wizard when
                the flow has more than two steps.
              </div>
              <DialogFooter>
                <DialogClose asChild>
                  <Button variant="secondary">Close</Button>
                </DialogClose>
                <Button onClick={() => setLinkedModal("second")}>
                  Open second modal
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
          <Dialog
            onOpenChange={(open) => setLinkedModal(open ? "second" : null)}
            open={linkedModal === "second"}
          >
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Second step</DialogTitle>
                <DialogDescription>
                  Return to the first modal or finish the flow.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <Button
                  onClick={() => setLinkedModal("first")}
                  variant="secondary"
                >
                  Back to first
                </Button>
                <DialogClose asChild>
                  <Button>Done</Button>
                </DialogClose>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </ComponentExample>

        <ComponentExample
          description="Standard size options plus a fullscreen pattern for dense previews."
          title="Optional sizes and fullscreen"
        >
          <div className="flex flex-wrap gap-2">
            {modalSizes.map((option) => (
              <Dialog key={option.label}>
                <DialogTrigger asChild>
                  <Button variant="secondary">{option.label}</Button>
                </DialogTrigger>
                <DialogContent size={option.size}>
                  <DialogHeader>
                    <DialogTitle>{option.label}</DialogTitle>
                    <DialogDescription>{option.description}</DialogDescription>
                  </DialogHeader>
                  <div className="rounded-md border border-border bg-surface-muted p-4 text-sm leading-6 text-muted-foreground">
                    Select the smallest modal size that keeps the content
                    readable without creating cramped actions.
                  </div>
                  <DialogFooter>
                    <DialogClose asChild>
                      <Button>Close</Button>
                    </DialogClose>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            ))}
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="secondary">
                  <Maximize2 aria-hidden className="h-4 w-4" />
                  Fullscreen modal
                </Button>
              </DialogTrigger>
              <DialogContent
                className="grid-rows-[auto_minmax(0,1fr)_auto]"
                size="fullscreen"
              >
                <DialogHeader>
                  <DialogTitle>Fullscreen modal</DialogTitle>
                  <DialogDescription>
                    Use this when a compact preview needs more room but should
                    still behave as an interruptive dialog.
                  </DialogDescription>
                </DialogHeader>
                <div className="grid min-h-0 gap-3 overflow-y-auto rounded-md border border-border bg-surface-muted p-4 md:grid-cols-3">
                  {Array.from({ length: 9 }, (_, index) => (
                    <Card key={index}>
                      <CardHeader>
                        <CardTitle>Preview {index + 1}</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm leading-6 text-muted-foreground">
                          Dense preview area for records, metrics, or supporting
                          details.
                        </p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
                <DialogFooter>
                  <DialogClose asChild>
                    <Button variant="secondary">Close</Button>
                  </DialogClose>
                  <Button>Use selection</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </ComponentExample>

        <ComponentExample
          description="Ready-to-use form composition with fields, validation area, and actions."
          title="Form modal"
        >
          <Dialog>
            <DialogTrigger asChild>
              <Button>
                <UserPlus aria-hidden className="h-4 w-4" />
                Open form modal
              </Button>
            </DialogTrigger>
            <DialogContent size="lg">
              <DialogHeader>
                <DialogTitle>Create user</DialogTitle>
                <DialogDescription>
                  Keep form modals short. Move complex forms to a dedicated
                  page.
                </DialogDescription>
              </DialogHeader>
              <form className="grid gap-4 sm:grid-cols-2">
                <FormField htmlFor="modal-name" label="Name">
                  <Input id="modal-name" placeholder="Name" />
                </FormField>
                <FormField htmlFor="modal-email" label="Email">
                  <Input
                    id="modal-email"
                    placeholder="name@example.com"
                    type="email"
                  />
                </FormField>
                <FormField htmlFor="modal-role" label="Role">
                  <Input id="modal-role" placeholder="Administrator" />
                </FormField>
                <FormField htmlFor="modal-status" label="Status">
                  <Input id="modal-status" placeholder="Active" />
                </FormField>
                <div className="sm:col-span-2">
                  <FormField
                    hint="Use notes for internal context. Do not place secrets here."
                    htmlFor="modal-notes"
                    label="Notes"
                  >
                    <Textarea id="modal-notes" placeholder="Add a short note" />
                  </FormField>
                </div>
              </form>
              <DialogFooter>
                <DialogClose asChild>
                  <Button variant="secondary">Cancel</Button>
                </DialogClose>
                <Button>
                  <Pencil aria-hidden className="h-4 w-4" />
                  Create user
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </ComponentExample>

        <ComponentExample
          description="Use alert dialogs for destructive decisions and status modals for high-signal feedback."
          title="Confirmation and alert modals"
        >
          <div className="flex flex-wrap gap-2">
            <ConfirmDialog>
              <ConfirmDialogTrigger asChild>
                <Button variant="danger">
                  <Trash2 aria-hidden className="h-4 w-4" />
                  Delete record
                </Button>
              </ConfirmDialogTrigger>
              <ConfirmDialogContent>
                <ConfirmDialogHeader>
                  <ConfirmDialogTitle>Delete record?</ConfirmDialogTitle>
                  <ConfirmDialogDescription>
                    This action cannot be undone. Confirm only after the user
                    understands the impact.
                  </ConfirmDialogDescription>
                </ConfirmDialogHeader>
                <ConfirmDialogFooter>
                  <ConfirmDialogCancel>Cancel</ConfirmDialogCancel>
                  <ConfirmDialogAction>Delete</ConfirmDialogAction>
                </ConfirmDialogFooter>
              </ConfirmDialogContent>
            </ConfirmDialog>
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="secondary">
                  <CheckCircle2 aria-hidden className="h-4 w-4" />
                  Open status alert
                </Button>
              </DialogTrigger>
              <DialogContent className="text-center" size="sm">
                <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-success/10 text-success">
                  <CheckCircle2 aria-hidden className="h-6 w-6" />
                </div>
                <DialogHeader className="items-center pr-0 text-center">
                  <DialogTitle>Status updated</DialogTitle>
                  <DialogDescription>
                    Use status modals sparingly when the feedback needs explicit
                    acknowledgement.
                  </DialogDescription>
                </DialogHeader>
                <DialogFooter className="justify-center sm:justify-center">
                  <DialogClose asChild>
                    <Button>Continue</Button>
                  </DialogClose>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </ComponentExample>
      </section>

      <section className="grid gap-4 xl:grid-cols-[1.15fr_0.85fr]">
        <div className="space-y-4">
          <PropsTable
            rows={[
              {
                prop: "size",
                type: "sm | md | lg | xl | fullscreen",
                note: "Controls modal width and fullscreen behavior.",
              },
              {
                prop: "position",
                type: "center | top | bottom",
                note: "Use center by default. Top and bottom are for short contextual prompts.",
              },
              {
                prop: "scrollable",
                type: "boolean",
                note: "Adds internal scrolling when content can exceed the viewport.",
              },
              {
                prop: "onInteractOutside",
                type: "handler",
                note: "Prevent default only for required decisions.",
              },
              {
                prop: "onEscapeKeyDown",
                type: "handler",
                note: "Prevent default only when accidental dismissal creates risk.",
              },
              {
                prop: "className",
                type: "string",
                note: "Use for layout adjustment, not one-off visual variants.",
              },
            ]}
          />
          <PropsTable
            rows={[
              {
                prop: "ConfirmDialogContent.size",
                type: "sm | md | lg",
                note: "Use md by default and lg only for additional decision context.",
              },
              {
                prop: "ConfirmDialogAction",
                type: "component",
                note: "Defaults to danger styling for destructive confirmations.",
              },
              {
                prop: "ConfirmDialogCancel",
                type: "component",
                note: "Always provide a neutral escape path.",
              },
            ]}
          />
        </div>
        <Card>
          <CardHeader>
            <CardTitle>Usage rules</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3 text-sm leading-6 text-muted-foreground">
              {modalRules.map((rule) => (
                <li className="flex gap-3" key={rule}>
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                  <span>{rule}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </section>
    </ShowcasePage>
  );
}
