"use client";

import { Check, ChevronsUpDown, LoaderCircle, Search, X } from "lucide-react";
import { useEffect, useId, useMemo, useRef, useState } from "react";

import { Button } from "@/components/atoms/Button";
import {
  Command,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/molecules/Command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/molecules/Popover";
import { cn } from "@/lib/utils";
import {
  selectionContentClassName,
  selectionOptionTextClassName,
  selectionTriggerClassName,
} from "@/components/molecules/selection-layout";

export type SearchSelectOption = {
  label: string;
  value: string;
  description?: string;
  disabled?: boolean;
};

export type SearchSelectPage = {
  items: SearchSelectOption[];
  hasMore: boolean;
};

export type SearchSelectProps = {
  options?: SearchSelectOption[];
  loadOptions?: (
    query: string,
    page: number,
    signal: AbortSignal,
  ) => Promise<SearchSelectPage>;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  selectedOption?: SearchSelectOption | null;
  onOptionChange?: (option: SearchSelectOption | null) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyText?: string;
  loadingText?: string;
  className?: string;
  disabled?: boolean;
  name?: string;
  required?: boolean;
  debounceMs?: number;
  id?: string;
  ariaDescribedBy?: string;
  ariaLabel?: string;
};

export function SearchSelect({
  options = [],
  loadOptions,
  value,
  defaultValue,
  onValueChange,
  selectedOption,
  onOptionChange,
  placeholder = "Select option",
  searchPlaceholder = "Search options",
  emptyText = "No option found.",
  loadingText = "Loading options...",
  className,
  disabled,
  name,
  required,
  debounceMs = 250,
  id,
  ariaDescribedBy,
  ariaLabel,
}: SearchSelectProps) {
  const [open, setOpen] = useState(false);
  const [internalValue, setInternalValue] = useState(defaultValue ?? "");
  const [query, setQuery] = useState("");
  const [remoteOptions, setRemoteOptions] = useState<SearchSelectOption[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState("");
  const requestID = useRef(0);
  const activeController = useRef<AbortController | null>(null);
  const generatedId = useId();
  const triggerId = id ?? generatedId;

  useEffect(() => {
    if (!open || !loadOptions) return;
    activeController.current?.abort();
    const controller = new AbortController();
    activeController.current = controller;
    const currentRequest = ++requestID.current;
    const timer = window.setTimeout(() => {
      setLoading(true);
      setLoadError("");
      void loadOptions(query.trim(), 1, controller.signal)
        .then((result) => {
          if (requestID.current !== currentRequest) return;
          setRemoteOptions(result.items);
          setPage(1);
          setHasMore(result.hasMore);
        })
        .catch((reason: unknown) => {
          if (controller.signal.aborted || requestID.current !== currentRequest)
            return;
          setLoadError(
            reason instanceof Error
              ? reason.message
              : "Unable to load options.",
          );
        })
        .finally(() => {
          if (requestID.current === currentRequest) setLoading(false);
        });
    }, debounceMs);
    return () => {
      activeController.current?.abort();
      requestID.current = currentRequest + 1;
      window.clearTimeout(timer);
    };
  }, [debounceMs, loadOptions, open, query]);

  const displayedOptions = loadOptions ? remoteOptions : options;
  const effectiveValue = value ?? internalValue;
  const selected = useMemo(
    () =>
      [selectedOption, ...options, ...remoteOptions]
        .filter((option): option is SearchSelectOption => Boolean(option))
        .find((option) => option.value === effectiveValue),
    [effectiveValue, options, remoteOptions, selectedOption],
  );

  async function loadNextPage() {
    if (!loadOptions || loading || !hasMore) return;
    activeController.current?.abort();
    const controller = new AbortController();
    activeController.current = controller;
    const currentRequest = ++requestID.current;
    setLoading(true);
    setLoadError("");
    try {
      const result = await loadOptions(
        query.trim(),
        page + 1,
        controller.signal,
      );
      if (requestID.current !== currentRequest) return;
      setRemoteOptions((current) => mergeOptions(current, result.items));
      setPage((current) => current + 1);
      setHasMore(result.hasMore);
    } catch (reason) {
      if (!controller.signal.aborted && requestID.current === currentRequest) {
        setLoadError(
          reason instanceof Error ? reason.message : "Unable to load options.",
        );
      }
    } finally {
      if (requestID.current === currentRequest) setLoading(false);
    }
  }

  function select(nextValue: string) {
    setInternalValue(nextValue);
    onValueChange?.(nextValue);
    onOptionChange?.(
      nextValue
        ? (displayedOptions.find((option) => option.value === nextValue) ??
            selectedOption ??
            null)
        : null,
    );
    setOpen(false);
  }

  return (
    <>
      <Popover
        open={open}
        onOpenChange={(nextOpen) => {
          setOpen(nextOpen);
          if (!nextOpen) setQuery("");
        }}
      >
        <PopoverTrigger asChild>
          <Button
            aria-describedby={ariaDescribedBy}
            aria-label={ariaLabel}
            aria-expanded={open}
            aria-haspopup="listbox"
            aria-required={required}
            className={cn(
              "w-full justify-between font-normal",
              selectionTriggerClassName,
              className,
            )}
            disabled={disabled}
            id={triggerId}
            role="combobox"
            variant="outline"
          >
            <span className="truncate">{selected?.label ?? placeholder}</span>
            <ChevronsUpDown aria-hidden className="h-4 w-4 opacity-60" />
          </Button>
        </PopoverTrigger>
        <PopoverContent
          className={cn(
            "w-[var(--radix-popover-trigger-width)] p-0",
            selectionContentClassName,
          )}
          collisionPadding={16}
        >
          <Command shouldFilter={!loadOptions}>
            <CommandInput
              onValueChange={setQuery}
              placeholder={searchPlaceholder}
              value={query}
            />
            <CommandList>
              {!required && effectiveValue ? (
                <CommandItem
                  onSelect={() => select("")}
                  value="clear-selection"
                >
                  <X aria-hidden className="h-4 w-4" />
                  Clear selection
                </CommandItem>
              ) : null}
              {loading && displayedOptions.length === 0 ? (
                <div
                  aria-live="polite"
                  className="flex items-center justify-center gap-2 py-6 text-sm text-muted-foreground"
                >
                  <LoaderCircle aria-hidden className="h-4 w-4 animate-spin" />
                  {loadingText}
                </div>
              ) : (
                <CommandEmpty>{loadError || emptyText}</CommandEmpty>
              )}
              {displayedOptions.map((option) => (
                <CommandItem
                  disabled={option.disabled}
                  key={option.value}
                  onSelect={() => select(option.value)}
                  value={loadOptions ? option.value : option.label}
                >
                  <Check
                    aria-hidden
                    className={cn(
                      "h-4 w-4",
                      effectiveValue === option.value
                        ? "opacity-100"
                        : "opacity-0",
                    )}
                  />
                  <span className={selectionOptionTextClassName}>
                    <span className="block break-words whitespace-normal">
                      {option.label}
                    </span>
                    {option.description ? (
                      <span className="block text-xs break-words whitespace-normal text-muted-foreground">
                        {option.description}
                      </span>
                    ) : null}
                  </span>
                </CommandItem>
              ))}
              {loadOptions && hasMore ? (
                <div className="border-t border-border p-2">
                  <Button
                    className="w-full"
                    disabled={loading}
                    onClick={() => void loadNextPage()}
                    size="sm"
                    variant="ghost"
                  >
                    {loading ? (
                      <LoaderCircle
                        aria-hidden
                        className="h-4 w-4 animate-spin"
                      />
                    ) : (
                      <Search aria-hidden className="h-4 w-4" />
                    )}
                    {loading ? "Loading..." : "Load more results"}
                  </Button>
                </div>
              ) : null}
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
      {name || required ? (
        <input
          aria-label={ariaLabel ?? placeholder}
          className="sr-only"
          name={name}
          onChange={() => undefined}
          onInvalid={(event) => {
            event.preventDefault();
            document.getElementById(triggerId)?.focus();
          }}
          required={required}
          tabIndex={-1}
          type="text"
          value={effectiveValue}
        />
      ) : null}
    </>
  );
}

function mergeOptions(
  current: SearchSelectOption[],
  incoming: SearchSelectOption[],
) {
  const byID = new Map(current.map((option) => [option.value, option]));
  for (const option of incoming) byID.set(option.value, option);
  return [...byID.values()];
}
