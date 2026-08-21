"use client";

import { ChevronDown, Filter, RotateCcw, X } from "lucide-react";
import { useEffect, useId, useState, type ReactNode } from "react";

import { Badge } from "@/components/atoms/Badge";
import { SearchInput } from "@/components/molecules/SearchInput";
import { Button, IconButton } from "@/components/atoms/Button";
import {
  Collapsible,
  CollapsibleContent,
} from "@/components/molecules/Collapsible";
import {
  Sheet,
  SheetBody,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/molecules/Sheet";
import { cn } from "@/lib/utils";

export type ActiveFilterItem = {
  key: string;
  label: string;
  onRemove: () => void;
};

type FilterToolbarProps = {
  search?: string;
  searchPlaceholder?: string;
  onSearchChange?: (value: string) => void;
  filters?: ReactNode;
  actions?: ReactNode;
  activeFilters?: string[];
  activeFilterItems?: ActiveFilterItem[];
  advancedFilters?: ReactNode;
  advancedTitle?: string;
  advancedDescription?: string;
  advancedDirty?: boolean;
  applying?: boolean;
  onApply?: () => void;
  onCancel?: () => void;
  onResetAdvanced?: () => void;
  onResetAll?: () => void;
};

export function FilterToolbar({
  search = "",
  searchPlaceholder = "Search records",
  onSearchChange,
  filters,
  actions,
  activeFilters = [],
  activeFilterItems = [],
  advancedFilters,
  advancedTitle = "Advanced filters",
  advancedDescription = "Narrow this list using additional criteria.",
  advancedDirty,
  applying,
  onApply,
  onCancel,
  onResetAdvanced,
  onResetAll,
}: FilterToolbarProps) {
  const [open, setOpen] = useState(false);
  const [mobile, setMobile] = useState(false);
  const contentId = useId();
  const count = activeFilterItems.length || activeFilters.length;
  useEffect(() => {
    const query = window.matchMedia("(max-width: 767px)");
    const update = () => setMobile(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  const footer = (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <Button onClick={onResetAdvanced} type="button" variant="ghost">
        <RotateCcw aria-hidden className="h-4 w-4" />
        Reset advanced
      </Button>
      <div className="flex gap-2">
        <Button
          onClick={() => {
            onCancel?.();
            setOpen(false);
          }}
          type="button"
          variant="secondary"
        >
          Cancel
        </Button>
        <Button
          disabled={applying || !advancedDirty}
          onClick={() => {
            onApply?.();
            setOpen(false);
          }}
          type="button"
        >
          <Filter aria-hidden className="h-4 w-4" />
          {applying ? "Applying…" : "Apply filters"}
        </Button>
      </div>
    </div>
  );
  return (
    <div className="space-y-3">
      <div className="rounded-lg border border-border bg-surface shadow-sm">
        <div className="flex flex-col gap-3 p-3 lg:flex-row lg:items-center">
          <SearchInput
            className="lg:max-w-sm"
            onChange={(event) => onSearchChange?.(event.target.value)}
            onClear={() => onSearchChange?.("")}
            placeholder={searchPlaceholder}
            value={search}
          />
          {filters ? (
            <div className="flex flex-wrap gap-2">{filters}</div>
          ) : null}
          {advancedFilters ? (
            <Button
              aria-controls={contentId}
              aria-expanded={open}
              onClick={() => setOpen((value) => !value)}
              type="button"
              variant="secondary"
            >
              <Filter aria-hidden className="h-4 w-4" />
              {advancedTitle}
              {count ? <Badge tone="primary">{count}</Badge> : null}
              <ChevronDown
                aria-hidden
                className={cn(
                  "h-4 w-4 transition-transform",
                  open && "rotate-180",
                )}
              />
            </Button>
          ) : null}
          {onResetAll && (count || search) ? (
            <Button onClick={onResetAll} type="button" variant="ghost">
              <RotateCcw aria-hidden className="h-4 w-4" />
              Reset all
            </Button>
          ) : null}
          {actions ? (
            <div className="flex flex-wrap gap-2 lg:ml-auto">{actions}</div>
          ) : null}
        </div>
        {advancedFilters && !mobile ? (
          <Collapsible open={open}>
            <CollapsibleContent id={contentId}>
              <div className="space-y-5 border-t border-border bg-surface-muted/35 p-4">
                <div>
                  <h2 className="text-sm font-semibold">{advancedTitle}</h2>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {advancedDescription}
                  </p>
                </div>
                {advancedFilters}
                <div className="border-t border-border pt-4">{footer}</div>
              </div>
            </CollapsibleContent>
          </Collapsible>
        ) : null}
      </div>
      {count ? (
        <div aria-label="Active filters" className="flex flex-wrap gap-2">
          {activeFilterItems.map((filter) => (
            <Badge className="gap-1 pr-1" key={filter.key} tone="primary">
              {filter.label}
              <IconButton
                className="h-6 w-6 rounded-full"
                icon={<X aria-hidden className="h-3 w-3" />}
                label={`Remove ${filter.label} filter`}
                onClick={filter.onRemove}
                size="sm"
                variant="ghost"
              />
            </Badge>
          ))}
          {activeFilters.map((filter) => (
            <Badge key={filter} tone="primary">
              {filter}
            </Badge>
          ))}
        </div>
      ) : null}
      {advancedFilters && mobile ? (
        <Sheet onOpenChange={setOpen} open={open}>
          <SheetContent
            aria-describedby={`${contentId}-description`}
            id={contentId}
          >
            <SheetHeader>
              <SheetTitle>{advancedTitle}</SheetTitle>
              <SheetDescription id={`${contentId}-description`}>
                {advancedDescription}
              </SheetDescription>
            </SheetHeader>
            <SheetBody className="mt-5">{advancedFilters}</SheetBody>
            <SheetFooter>{footer}</SheetFooter>
          </SheetContent>
        </Sheet>
      ) : null}
    </div>
  );
}
