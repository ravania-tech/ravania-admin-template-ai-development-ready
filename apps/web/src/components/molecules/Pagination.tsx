"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

import { Button, IconButton } from "@/components/atoms/Button";

type PaginationProps = {
  page: number;
  pageCount: number;
  onPageChange?: (page: number) => void;
};

export function Pagination({ page, pageCount, onPageChange }: PaginationProps) {
  const pages = Array.from({ length: pageCount }, (_, index) => index + 1);

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-sm text-muted-foreground">
        Page {page} of {pageCount}
      </p>
      <div className="flex items-center gap-1">
        <IconButton
          disabled={page <= 1}
          icon={<ChevronLeft aria-hidden className="h-4 w-4" />}
          label="Previous page"
          onClick={() => onPageChange?.(page - 1)}
          variant="secondary"
        />
        {pages.slice(0, 5).map((item) => (
          <Button
            aria-current={item === page ? "page" : undefined}
            key={item}
            onClick={() => onPageChange?.(item)}
            size="icon"
            variant={item === page ? "primary" : "ghost"}
          >
            {item}
          </Button>
        ))}
        <IconButton
          disabled={page >= pageCount}
          icon={<ChevronRight aria-hidden className="h-4 w-4" />}
          label="Next page"
          onClick={() => onPageChange?.(page + 1)}
          variant="secondary"
        />
      </div>
    </div>
  );
}
