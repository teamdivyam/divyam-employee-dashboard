/* eslint-disable react/prop-types */
import { TablePagination } from "@components/components/DataPagination";
import ExpenseFilters from "../ExpenseFilters";
import ExpenseTable from "../ExpenseTable";
import { PAGE_SIZE } from "../expense.constants";

export default function ExpenseListTabShell({
  tabValue,
  expenses,
  loading,
  error,
  onRetry,
  onView,
  onEdit,
  onDelete,
  filters,
  onFilterChange,
  page,
  totalRows,
  onPageChange,
}) {
  return (
    <>
      <ExpenseFilters filters={filters} onChange={onFilterChange} />
      <ExpenseTable activeTab={tabValue} expenses={expenses} loading={loading} error={error} onRetry={onRetry} onView={onView} onEdit={onEdit} onDelete={onDelete} />
      <TablePagination
        pagination={{ page, total: totalRows, limit: PAGE_SIZE }}
        rowCount={expenses.length}
        disabled={loading}
        onPageChange={onPageChange}
        itemLabel="claims"
      />
    </>
  );
}
