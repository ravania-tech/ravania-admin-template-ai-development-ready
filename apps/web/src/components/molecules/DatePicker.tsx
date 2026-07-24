"use client";

import { format } from "date-fns";
import { Calendar } from "lucide-react";
import { useState } from "react";
import { DayPicker } from "react-day-picker";

import { Button } from "@/components/atoms/Button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/molecules/Popover";
import { cn } from "@/lib/utils";

type DatePickerProps = {
  value?: Date;
  onChange?: (date: Date | undefined) => void;
  placeholder?: string;
  className?: string;
};

export function DatePicker({
  value,
  onChange,
  placeholder = "Pick a date",
  className,
}: DatePickerProps) {
  const [internalValue, setInternalValue] = useState<Date | undefined>();
  const selected = value ?? internalValue;

  function handleSelect(date: Date | undefined) {
    setInternalValue(date);
    onChange?.(date);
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
          {selected ? format(selected, "PPP") : <span>{placeholder}</span>}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-2">
        <DayPicker mode="single" onSelect={handleSelect} selected={selected} />
      </PopoverContent>
    </Popover>
  );
}
