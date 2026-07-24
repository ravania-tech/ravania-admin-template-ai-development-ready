"use client";

import { format } from "date-fns";
import { Calendar } from "lucide-react";
import { useState } from "react";
import { DayPicker, type DateRange } from "react-day-picker";

import { Button } from "@/components/atoms/Button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/molecules/Popover";
import { cn } from "@/lib/utils";

type DateRangePickerProps = {
  value?: DateRange;
  onChange?: (range: DateRange | undefined) => void;
  placeholder?: string;
  className?: string;
};

export function DateRangePicker({
  value,
  onChange,
  placeholder = "Pick a date range",
  className,
}: DateRangePickerProps) {
  const [internalValue, setInternalValue] = useState<DateRange | undefined>();
  const selected = value ?? internalValue;
  const label =
    selected?.from && selected?.to
      ? `${format(selected.from, "LLL dd, y")} - ${format(selected.to, "LLL dd, y")}`
      : selected?.from
        ? format(selected.from, "LLL dd, y")
        : placeholder;

  function handleSelect(range: DateRange | undefined) {
    setInternalValue(range);
    onChange?.(range);
  }

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          className={cn(
            "w-full justify-start text-left font-normal",
            className,
          )}
          variant="outline"
        >
          <Calendar aria-hidden className="h-4 w-4" />
          <span className="truncate">{label}</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-2">
        <DayPicker mode="range" onSelect={handleSelect} selected={selected} />
      </PopoverContent>
    </Popover>
  );
}
