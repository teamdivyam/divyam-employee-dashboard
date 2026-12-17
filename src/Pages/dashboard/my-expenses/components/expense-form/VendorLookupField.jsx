/* eslint-disable react/prop-types */
import { useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Check, ChevronsUpDown, Loader2 } from "lucide-react";
import EmployeeV2Service from "@/services/employee-v2.service";
import { Button } from "@components/components/ui/button";
import { Command, CommandInput, CommandItem, CommandList } from "@components/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@components/components/ui/popover";
import { formatCurrency } from "../expense.utils";
import CompactField from "./CompactField";

export default function VendorLookupField({ eventId, value, onSelect, error, disabled = false }) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const triggerRef = useRef(null);
  const query = useQuery({
    queryKey: ["expense-event-vendors", eventId],
    queryFn: async ({ signal }) => {
      const response = await EmployeeV2Service.getExpenseEventVendors({ eventId, signal });
      return response.data?.data?.vendors || [];
    },
    enabled: open && !disabled && Boolean(eventId),
    retry: false,
  });
  const vendors = (query.data || []).filter((item) =>
    [item.vendorName, item.service].some((text) => text?.toLowerCase().includes(search.trim().toLowerCase())),
  );

  return (
    <CompactField label="Vendors" error={error}>
      <Popover open={open && !disabled && Boolean(eventId)} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button ref={triggerRef} type="button" variant="outline" role="combobox" aria-label="Vendors"
            aria-expanded={open && !disabled && Boolean(eventId)} disabled={disabled || !eventId}
            className="h-8 w-full justify-between px-2 text-[11px] font-normal">
            <span className="truncate">{value?.vendorName || (eventId ? "Select vendor" : "Select a linked event first")}</span>
            <ChevronsUpDown className="ml-2 h-3.5 w-3.5 shrink-0 text-muted-foreground" />
          </Button>
        </PopoverTrigger>
        <PopoverContent container={triggerRef.current?.closest('[role="dialog"]')} align="start"
          className="w-[var(--radix-popover-trigger-width)] min-w-64 p-0">
          <Command shouldFilter={false}>
            <CommandInput aria-label="Search vendors" placeholder="Search by name or service..." value={search} onValueChange={setSearch} className="h-9 text-xs" />
            <CommandList aria-label="Event vendors" className="max-h-48 overflow-y-auto overscroll-contain">
              {vendors.map((item) => (
                <CommandItem key={item.assignmentId} value={item.assignmentId} onSelect={() => { onSelect(item); setOpen(false); }}>
                  <div className="min-w-0">
                    <p className="truncate text-[11px] font-medium">{item.vendorName}</p>
                    <p className="text-[10px] text-muted-foreground">{item.service || "—"}</p>
                    <p className="text-[10px] text-muted-foreground">Due payment: {formatCurrency(item.duePayment)}</p>
                  </div>
                  {item.assignmentId === value?.assignmentId ? <Check className="ml-auto shrink-0 text-primary" /> : null}
                </CommandItem>
              ))}
              {query.isLoading ? <p role="status" className="flex items-center gap-2 p-3 text-xs text-muted-foreground"><Loader2 className="h-3.5 w-3.5 animate-spin" />Loading vendors...</p> : null}
              {query.isError ? <div role="alert" className="p-3 text-xs text-destructive">
                Unable to load vendors.
                <Button type="button" variant="outline" className="ml-2 h-7 text-xs" onClick={() => query.refetch()}>Retry</Button>
              </div> : null}
              {!query.isLoading && !query.isError && !vendors.length ? <p role="status" className="p-3 text-xs text-muted-foreground">{search.trim() ? "No matching vendors found." : "No vendors assigned to this event."}</p> : null}
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    </CompactField>
  );
}
