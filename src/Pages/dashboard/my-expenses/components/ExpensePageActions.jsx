/* eslint-disable react/prop-types */
import { Download, Loader2, Plus } from "lucide-react";
import { Button } from "@components/components/ui/button";
import MonthFilterControl from "@components/components/MonthFilterControl";

export default function ExpensePageActions({
  monthFilters,
  showMonthFilter = true,
  onMonthChange,
  downloadDisabled,
  downloading,
  onDownload,
  onAddExpense,
}) {
  return (
      <div className="expense-page-actions flex flex-wrap items-center gap-2">
        {showMonthFilter && <div className="expense-month-filter">
          <MonthFilterControl filters={monthFilters} onFilterChange={onMonthChange} />
        </div>}
        <Button type="button" variant="custom" className="expense-toolbar-button gap-1.5 px-3" disabled={downloadDisabled || downloading} onClick={onDownload}>
          {downloading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Download className="h-3.5 w-3.5" />}
          Download
        </Button>
        <Button type="button" variant="custom" className="expense-toolbar-button gap-1.5 px-3" onClick={onAddExpense}>
          <Plus className="h-3.5 w-3.5" />
          Add Expense
        </Button>
      </div>
  );
}
