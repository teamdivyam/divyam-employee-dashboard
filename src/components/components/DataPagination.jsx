/* eslint-disable react/prop-types */
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@components/components/ui/select";
import { Button } from "@components/components/ui/button";
import { ArrowLeft, ArrowRight, RotateCcw } from "lucide-react";

/** Controlled table pagination; accepts API-style { page, limit, total, totalPages }. */
export function TablePagination({ pagination, onPageChange, disabled = false, itemLabel = 'results', summary, rowCount, hideEmptyNavigation = false }) {
  const total = Math.max(0, Number(pagination.total) || 0);
  const limit = Math.max(1, Number(pagination.limit) || 20);
  const totalPages = Math.max(1, Number(pagination.totalPages) || Math.ceil(total / limit));
  const page = Math.min(totalPages, Math.max(1, Number(pagination.page) || 1));
  const visibleCount = Math.min(3, totalPages);
  const startPage = Math.min(Math.max(1, page - Math.floor(visibleCount / 2)), totalPages - visibleCount + 1);
  const pages = Array.from({ length: visibleCount }, (_, index) => startPage + index);
  const firstRow = total && rowCount !== 0 ? (page - 1) * limit + 1 : 0;
  const lastRow = Math.min((page - 1) * limit + (rowCount ?? limit), total);

  return (
    <div className="flex flex-col gap-2 border-t border-border p-2 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-xs text-muted-foreground">{summary ?? `Showing ${firstRow} to ${lastRow} of ${total} ${itemLabel}`}</p>
      {(!hideEmptyNavigation || total > 0) && (
        <nav aria-label={`${itemLabel} pagination`} className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" size="sm" disabled={disabled || page <= 1} onClick={() => onPageChange(page - 1)}>Previous</Button>
          {pages.map((pageNumber) => (
            <Button key={pageNumber} type="button" variant="outline" size="sm"
              className={page === pageNumber ? 'border-primary text-primary' : ''}
              aria-label={`Page ${pageNumber}`} aria-current={page === pageNumber ? 'page' : undefined}
              disabled={disabled || total === 0} onClick={() => onPageChange(pageNumber)}>
              {pageNumber}
            </Button>
          ))}
          <Button type="button" variant="outline" size="sm" disabled={disabled || page >= totalPages} onClick={() => onPageChange(page + 1)}>Next</Button>
        </nav>
      )}
    </div>
  );
}

/**
 * state: useReducer hook with initial value { page, totalRows, state.rowsPerPage }
 */

export default function DataPagination({ state, setSearchParams, dispatch, onPageChange, showSummary = true, showNavigation = true, showReset = true, rowsPerPageOptions, onRowsPerPageChange, disabled = false }) {
  const totalPages = Math.ceil(state.totalRows / state.rowsPerPage) || 1;

  return (
    <div className={rowsPerPageOptions ? "flex flex-wrap items-center justify-between gap-3 px-4 py-4" : "mt-5 flex items-center justify-between px-4 pb-4"}>
      {/* Left side: info */}
      {showSummary && <div className="text-sm text-muted-foreground">
        {state.totalRows > 0 ? (
          <>
            Showing{" "}
            <span className="font-medium">
              {(state.page - 1) * state.rowsPerPage + 1}
            </span>{" "}
            -{" "}
            <span className="font-medium">
              {Math.min(state.page * state.rowsPerPage, state.totalRows)}
            </span>{" "}
            of <span className="font-medium">{state.totalRows}</span> results
          </>
        ) : (
          "No data available"
        )}
      </div>}

      {/* Right side: pagination controls */}
      <div className="flex flex-wrap items-center gap-2">
        {showNavigation && <>
        <Button
          variant="outline"
          size="sm"
          aria-label="Previous page"
          disabled={disabled || state.page <= 1}
          onClick={() => {
            if (onPageChange) { onPageChange(Math.max(1, state.page - 1)); return; }
            setSearchParams({ page: state.page })
            dispatch({ type: "previous" })
          }}
        >
          <ArrowLeft className="h-4 w-4" />
        </Button>

        <div className="px-3 text-sm">
          Page <span className="font-medium">{state.page}</span> of{" "}
          <span className="font-medium">{totalPages}</span>
        </div>

        <Button
          variant="outline"
          size="sm"
          aria-label="Next page"
          disabled={disabled || state.totalRows === 0 || state.page >= totalPages}
          onClick={() => {
            if (onPageChange) { onPageChange(Math.min(totalPages, state.page + 1)); return; }
            dispatch({ type: "next" });
            setSearchParams({ page: state.page})
          }
          }
        >
          <ArrowRight className="h-4 w-4" />
        </Button>

        </>}
        {showReset && <Button
          variant="ghost"
          size="sm"
          disabled={state.page === 1 && state.totalRows === 0}
          onClick={() => onPageChange ? onPageChange(1) : dispatch({ type: "reset" })}
          className="ml-2"
        >
          <RotateCcw className="h-4 w-4 mr-1" />
          Reset
        </Button>}
        {rowsPerPageOptions && onRowsPerPageChange && (
          <div className="ml-2 flex items-center gap-2 text-xs text-muted-foreground">
            <span>Rows per page</span>
            <Select value={String(state.rowsPerPage)} onValueChange={(value) => onRowsPerPageChange(Number(value))} disabled={disabled}>
              <SelectTrigger aria-label="Rows per page" className="h-8 w-20"><SelectValue /></SelectTrigger>
              <SelectContent>{rowsPerPageOptions.map((value) => <SelectItem key={value} value={String(value)}>{value}</SelectItem>)}</SelectContent>
            </Select>
          </div>
        )}
      </div>
    </div>
  );
}
