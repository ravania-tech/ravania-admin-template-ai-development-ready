"use client";

import { Search } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";

import { Button } from "@/components/atoms/Button";
import { Kbd } from "@/components/atoms/Kbd";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/molecules/Dialog";
import { SearchInput } from "@/components/molecules/SearchInput";
import { navigationForAccess } from "@/config/navigation";
import { useAuthSession } from "@/hooks/useAuthSession";

export function CommandPalette() {
  const [query, setQuery] = useState("");
  const { can } = useAuthSession();
  const items = useMemo(
    () =>
      navigationForAccess(can).filter((item) =>
        item.label.toLowerCase().includes(query.toLowerCase()),
      ),
    [can, query],
  );

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button
          className="hidden w-80 justify-between sm:flex"
          variant="outline"
        >
          <span className="inline-flex items-center gap-2 text-muted-foreground">
            <Search aria-hidden className="h-4 w-4" />
            Search or jump to
          </span>
          <Kbd>/</Kbd>
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Command menu</DialogTitle>
        </DialogHeader>
        <SearchInput
          autoFocus
          onChange={(event) => setQuery(event.target.value)}
          onClear={() => setQuery("")}
          value={query}
        />
        <div className="max-h-80 overflow-y-auto">
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                className="flex items-center gap-3 rounded-md px-3 py-2 text-sm hover:bg-surface-muted"
                href={item.href}
                key={item.href}
              >
                <Icon aria-hidden className="h-4 w-4 text-muted-foreground" />
                {item.label}
              </Link>
            );
          })}
        </div>
      </DialogContent>
    </Dialog>
  );
}
