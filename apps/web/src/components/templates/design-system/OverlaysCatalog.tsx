"use client";

import {
  Bell,
  Check,
  ChevronDown,
  Command as CommandIcon,
  ExternalLink,
  FileText,
  MoreHorizontal,
  Settings,
  SlidersHorizontal,
} from "lucide-react";

import { Badge } from "@/components/atoms/Badge";
import { Button, IconButton } from "@/components/atoms/Button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/atoms/Card";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/molecules/Command";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from "@/components/molecules/ContextMenu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/molecules/Dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/molecules/DropdownMenu";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/molecules/HoverCard";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/molecules/Popover";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/molecules/Sheet";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/molecules/Tooltip";
import {
  ComponentExample,
  PropsTable,
  ShowcasePage,
} from "@/components/templates/design-system/Showcase";

const commandItems = [
  "Open dashboard",
  "Create record",
  "Review queue",
  "Open settings",
  "View audit trail",
];

export function OverlaysCatalog() {
  return (
    <TooltipProvider>
      <ShowcasePage
        description="Layered UI patterns for menus, sheets, command workflows, tooltips, popovers, and contextual actions."
        title="Overlays"
      >
        <section className="grid gap-4 xl:grid-cols-2">
          <ComponentExample
            code={`import { Sheet, SheetContent, SheetTrigger } from "@/components";`}
            description="Use sheets for side workflows where page context should remain visible."
            title="Sheet and side panel"
          >
            <Sheet>
              <SheetTrigger asChild>
                <Button>
                  <SlidersHorizontal aria-hidden className="h-4 w-4" />
                  Open details sheet
                </Button>
              </SheetTrigger>
              <SheetContent>
                <SheetHeader className="pr-10">
                  <SheetTitle className="text-lg font-semibold text-foreground">
                    Details sheet
                  </SheetTitle>
                  <SheetDescription className="text-sm leading-6 text-muted-foreground">
                    Use this panel for filters, quick edits, and record context
                    without leaving the current page.
                  </SheetDescription>
                </SheetHeader>
                <div className="mt-6 space-y-3">
                  {["Owner", "Status", "Priority"].map((item) => (
                    <div
                      className="flex items-center justify-between rounded-md border border-border bg-surface-muted px-3 py-2 text-sm"
                      key={item}
                    >
                      <span className="font-medium text-foreground">
                        {item}
                      </span>
                      <Badge tone="primary">Editable</Badge>
                    </div>
                  ))}
                </div>
                <SheetFooter>
                  <SheetClose asChild>
                    <Button variant="secondary">Close</Button>
                  </SheetClose>
                  <Button>Apply</Button>
                </SheetFooter>
              </SheetContent>
            </Sheet>
          </ComponentExample>

          <ComponentExample
            code={`import { Dialog, Command } from "@/components";`}
            description="Command menus support fast keyboard-oriented navigation and actions."
            title="Command menu"
          >
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="secondary">
                  <CommandIcon aria-hidden className="h-4 w-4" />
                  Open command menu
                </Button>
              </DialogTrigger>
              <DialogContent className="p-0" size="lg">
                <DialogHeader className="border-b border-border px-5 py-4">
                  <DialogTitle>Command menu</DialogTitle>
                  <DialogDescription>
                    Search commands and jump to common admin actions.
                  </DialogDescription>
                </DialogHeader>
                <Command>
                  <CommandInput placeholder="Search commands..." />
                  <CommandList>
                    <CommandEmpty>No command found.</CommandEmpty>
                    <CommandGroup heading="Actions">
                      {commandItems.map((item) => (
                        <CommandItem key={item}>
                          <FileText aria-hidden className="h-4 w-4" />
                          {item}
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  </CommandList>
                </Command>
              </DialogContent>
            </Dialog>
          </ComponentExample>

          <ComponentExample
            description="Dropdown menus collect secondary actions without crowding toolbars."
            title="Dropdown menu"
          >
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="secondary">
                  Actions
                  <ChevronDown aria-hidden className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuLabel>Record actions</DropdownMenuLabel>
                <DropdownMenuItem>
                  <ExternalLink aria-hidden className="h-4 w-4" />
                  Open
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <FileText aria-hidden className="h-4 w-4" />
                  Export
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Bell aria-hidden className="h-4 w-4" />
                  Subscribe
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </ComponentExample>

          <ComponentExample
            description="Popover content should be short, contextual, and dismissible."
            title="Popover"
          >
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="secondary">Open popover</Button>
              </PopoverTrigger>
              <PopoverContent className="w-80">
                <div className="space-y-2">
                  <p className="text-sm font-semibold text-foreground">
                    Quick settings
                  </p>
                  <p className="text-sm leading-6 text-muted-foreground">
                    Use popovers for compact options, not long forms or dense
                    tables.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <Badge tone="primary">Compact</Badge>
                    <Badge tone="neutral">Contextual</Badge>
                  </div>
                </div>
              </PopoverContent>
            </Popover>
          </ComponentExample>

          <ComponentExample
            description="Hover cards are good for lightweight previews without blocking the workflow."
            title="Hover card"
          >
            <HoverCard>
              <HoverCardTrigger asChild>
                <Button variant="secondary">Hover preview</Button>
              </HoverCardTrigger>
              <HoverCardContent>
                <div className="space-y-2">
                  <p className="text-sm font-semibold text-foreground">
                    Record preview
                  </p>
                  <p className="text-sm leading-6 text-muted-foreground">
                    Show identity, status, or ownership details before opening a
                    full detail page.
                  </p>
                </div>
              </HoverCardContent>
            </HoverCard>
          </ComponentExample>

          <ComponentExample
            description="Tooltips explain icon-only actions and compact controls."
            title="Tooltip and icon actions"
          >
            <div className="flex flex-wrap gap-2">
              <Tooltip>
                <TooltipTrigger asChild>
                  <IconButton
                    icon={<Settings aria-hidden className="h-4 w-4" />}
                    label="Configure"
                    variant="secondary"
                  />
                </TooltipTrigger>
                <TooltipContent>Configure</TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <IconButton
                    icon={<Bell aria-hidden className="h-4 w-4" />}
                    label="Notifications"
                    variant="secondary"
                  />
                </TooltipTrigger>
                <TooltipContent>Notifications</TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <IconButton
                    icon={<MoreHorizontal aria-hidden className="h-4 w-4" />}
                    label="More actions"
                    variant="secondary"
                  />
                </TooltipTrigger>
                <TooltipContent>More actions</TooltipContent>
              </Tooltip>
            </div>
          </ComponentExample>

          <ComponentExample
            description="Context menus are for dense power-user surfaces. Always provide a visible alternative action."
            title="Context menu"
          >
            <ContextMenu>
              <ContextMenuTrigger className="grid min-h-32 place-items-center rounded-lg border border-dashed border-border bg-surface text-sm text-muted-foreground">
                Right click this area
              </ContextMenuTrigger>
              <ContextMenuContent>
                <ContextMenuItem>
                  <Check aria-hidden className="h-4 w-4" />
                  Mark complete
                </ContextMenuItem>
                <ContextMenuItem>
                  <FileText aria-hidden className="h-4 w-4" />
                  Open detail
                </ContextMenuItem>
              </ContextMenuContent>
            </ContextMenu>
          </ComponentExample>

          <ComponentExample
            description="Overlay decision guide for choosing the correct layered pattern."
            title="Overlay decision card"
          >
            <Card>
              <CardHeader>
                <CardTitle>Choose the smallest overlay that fits</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid gap-3 text-sm md:grid-cols-2">
                  {[
                    ["Tooltip", "Label an icon or explain a compact control."],
                    [
                      "Popover",
                      "Show short contextual content or quick options.",
                    ],
                    ["Dropdown", "Collect secondary actions."],
                    ["Sheet", "Edit or filter while keeping page context."],
                    ["Dialog", "Interrupt for focused decisions."],
                    ["Command", "Jump quickly across actions or routes."],
                  ].map(([title, description]) => (
                    <div
                      className="rounded-md border border-border p-3"
                      key={title}
                    >
                      <p className="font-semibold text-foreground">{title}</p>
                      <p className="mt-1 leading-6 text-muted-foreground">
                        {description}
                      </p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </ComponentExample>
        </section>

        <PropsTable
          rows={[
            {
              prop: "Sheet",
              type: "side overlay",
              note: "Use for filters, quick edits, and detail context.",
            },
            {
              prop: "Dialog",
              type: "modal overlay",
              note: "Use when the user must focus on one task.",
            },
            {
              prop: "Command",
              type: "search overlay",
              note: "Use for keyboard-friendly actions and navigation.",
            },
            {
              prop: "Popover",
              type: "context overlay",
              note: "Use for short supporting content or compact controls.",
            },
            {
              prop: "Tooltip",
              type: "label overlay",
              note: "Use to explain icon-only actions.",
            },
          ]}
        />
      </ShowcasePage>
    </TooltipProvider>
  );
}
