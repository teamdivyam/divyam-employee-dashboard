import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { Loader2, Trash2 } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@components/components/ui/alert-dialog";
import TabComp from "@components/components/tab-comp";
import useCurrentEmployee from "@/hooks/useCurrentEmployee";
import EmployeeV2Service from "@/services/employee-v2.service";
import AddExpenseDialog from "./components/AddExpenseDialog";
import ExpenseDetailDialog from "./components/ExpenseDetailDialog";
import ExpenseMetrics from "./components/ExpenseMetrics";
import ExpensePageActions from "./components/ExpensePageActions";
import AllExpensesTab from "./components/tabs/AllExpensesTab";
import ApprovedExpensesTab from "./components/tabs/ApprovedExpensesTab";
import DraftExpensesTab from "./components/tabs/DraftExpensesTab";
import OfficeAdvanceTab from "./components/tabs/OfficeAdvanceTab";
import PendingReviewTab from "./components/tabs/PendingReviewTab";
import {
  DEFAULT_TAB,
  EMPTY_ANALYTICS,
  EXPENSE_STATUS_BY_TAB,
  EXPENSE_TABS,
  PAGE_SIZE,
  TAB_VALUES,
} from "./components/expense.constants";
import { attachmentSchema, expenseFormSchema, editExpenseFormSchema } from "./components/expense.schemas";
import {
  buildExpenseFormData,
  createEmptyExpenseForm,
  createExpenseFormFromExpense,
  downloadExpenseCsv,
  getCurrentMonthFilters,
  getErrorMessage,
  joiErrorMap,
  normalizeAnalytics,
  normalizeExpenseResponse,
  toMonthPeriod,
} from "./components/expense.utils";

const LIST_TAB_COMPONENTS = {
  "all-expenses": AllExpensesTab,
  drafts: DraftExpensesTab,
  "pending-review": PendingReviewTab,
  approved: ApprovedExpensesTab,
};

export default function MyExpensesPage() {
  const queryClient = useQueryClient();
  const { data: currentEmployee, isLoading: isEmployeeLoading } = useCurrentEmployee();
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedTab = searchParams.get("tab");
  const activeTab = TAB_VALUES.has(requestedTab) ? requestedTab : DEFAULT_TAB;
  const isOfficeAdvanceTab = activeTab === "office-advance";
  const [monthFilters, setMonthFilters] = useState(getCurrentMonthFilters);
  const [filters, setFilters] = useState({
    search: "",
    debouncedSearch: "",
    category: "All Category",
    expenseFor: "All Expense",
    paymentSource: "All Payment Source",
  });
  const [page, setPage] = useState(1);
  const [selectedExpense, setSelectedExpense] = useState(null);
  const [expenseToDelete, setExpenseToDelete] = useState(null);
  const [isAddExpenseOpen, setIsAddExpenseOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState(null);
  const [expenseForm, setExpenseForm] = useState(createEmptyExpenseForm);
  const [expenseErrors, setExpenseErrors] = useState({});
  const [expenseFormError, setExpenseFormError] = useState("");
  const monthPeriod = toMonthPeriod(monthFilters);
  const expenseStatus = EXPENSE_STATUS_BY_TAB[activeTab];

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setFilters((current) => ({ ...current, debouncedSearch: current.search.trim() }));
    }, 300);
    return () => window.clearTimeout(timeout);
  }, [filters.search]);

  useEffect(() => {
    if (requestedTab === null || TAB_VALUES.has(requestedTab)) return;
    const next = new URLSearchParams(searchParams);
    next.delete("tab");
    setSearchParams(next, { replace: true });
  }, [requestedTab, searchParams, setSearchParams]);

  useEffect(() => setPage(1), [
    activeTab,
    filters.category,
    filters.debouncedSearch,
    filters.expenseFor,
    filters.paymentSource,
    monthPeriod,
  ]);

  const employeeId = currentEmployee?._id || currentEmployee?.employeeId;

  const analyticsQuery = useQuery({
    queryKey: ["employee-expense-analytics", employeeId, monthPeriod],
    queryFn: async ({ signal }) => {
      const response = await EmployeeV2Service.getEmployeeExpenseAnalytics({ employeeId, monthPeriod, signal });
      return normalizeAnalytics(response.data?.data);
    },
    enabled: Boolean(employeeId),
  });

  const expensesQuery = useQuery({
    queryKey: [
      "employee-expenses",
      monthPeriod,
      activeTab,
      page,
      filters.debouncedSearch,
      filters.category,
      filters.expenseFor,
      filters.paymentSource,
    ],
    queryFn: async ({ signal }) => {
      const response = await EmployeeV2Service.getEmployeeExpenses({
        monthPeriod,
        pagination: page,
        limit: PAGE_SIZE,
        search: filters.debouncedSearch,
        category: filters.category,
        expenseFor: filters.expenseFor,
        paymentSource: filters.paymentSource,
        status: expenseStatus,
        signal,
      });
      return normalizeExpenseResponse(response.data?.data);
    },
    enabled: !isOfficeAdvanceTab,
    placeholderData: (previous) => previous,
  });

  const officeAdvanceQuery = useQuery({
    queryKey: ["employee-office-advance-expenses", employeeId],
    queryFn: async ({ signal }) => {
      const response = await EmployeeV2Service.getEmployeeOfficeAdvances({ employeeId, signal });
      return response.data?.data?.advances || [];
    },
    enabled: isOfficeAdvanceTab && Boolean(employeeId),
  });

  const selectedExpenseId = selectedExpense?.expenseId || selectedExpense?._id;
  const expenseDetailQuery = useQuery({
    queryKey: ["employee-expense-detail", selectedExpenseId],
    queryFn: async ({ signal }) => {
      const response = await EmployeeV2Service.getEmployeeExpenseDetail({
        expenseId: selectedExpenseId,
        signal,
      });
      return response.data?.data?.expense;
    },
    enabled: Boolean(selectedExpenseId),
  });

  const analytics = analyticsQuery.data || EMPTY_ANALYTICS;
  const expenses = expensesQuery.data?.expenses || [];
  const totalRows = expensesQuery.data?.pagination.total || 0;
  const totalPages = Math.max(Math.ceil(totalRows / PAGE_SIZE), 1);

  useEffect(() => {
    if (!expensesQuery.isFetching && page > totalPages) setPage(totalPages);
  }, [expensesQuery.isFetching, page, totalPages]);

  const createExpenseMutation = useMutation({
    mutationFn: (payload) => EmployeeV2Service.createEmployeeExpense(buildExpenseFormData(payload)),
    onSuccess: (response) => {
      toast.success(response.data?.message || "Expense submitted successfully");
      setIsAddExpenseOpen(false);
      setExpenseForm(createEmptyExpenseForm());
      setExpenseErrors({});
      setExpenseFormError("");
      setPage(1);
      queryClient.invalidateQueries({ queryKey: ["employee-expenses"] });
      queryClient.invalidateQueries({ queryKey: ["employee-office-advance-expenses"] });
      queryClient.invalidateQueries({ queryKey: ["employee-expense-analytics"] });
    },
    onError: (error) => {
      const validationError = error?.response?.data?.validationError;
      if (validationError && typeof validationError === "object") {
        setExpenseErrors((current) => ({ ...current, ...validationError }));
      }
      const message = getErrorMessage(error, "Unable to submit expense");
      setExpenseFormError(message);
      toast.error(message);
    },
  });

  const updateExpenseMutation = useMutation({
    mutationFn: (payload) => EmployeeV2Service.updateEmployeeExpense(
      editingExpense?.expenseId || editingExpense?._id,
      buildExpenseFormData(payload),
    ),
    onSuccess: (response) => {
      toast.success(response.data?.message || "Expense updated successfully");
      setIsAddExpenseOpen(false);
      setEditingExpense(null);
      setExpenseForm(createEmptyExpenseForm());
      setExpenseErrors({});
      setExpenseFormError("");
      queryClient.invalidateQueries({ queryKey: ["employee-expenses"] });
      queryClient.invalidateQueries({ queryKey: ["employee-office-advance-expenses"] });
      queryClient.invalidateQueries({ queryKey: ["employee-expense-analytics"] });
    },
    onError: (error) => {
      const validationError = error?.response?.data?.validationError;
      if (validationError && typeof validationError === "object") {
        setExpenseErrors((current) => ({ ...current, ...validationError }));
      }
      const message = getErrorMessage(error, "Unable to update expense");
      setExpenseFormError(message);
      toast.error(message);
    },
  });

  const updateCorrectionExpenseMutation = useMutation({
    mutationFn: (payload) => {
      const formData = new FormData();
      if (payload.businessPurpose) formData.append("businessPurpose", payload.businessPurpose);
      if (payload.supportingNote) formData.append("supportingNote", payload.supportingNote);
      if (payload.status) formData.append("status", payload.status);
      (payload.attachments || []).forEach((file) => formData.append("attachments", file));
      
      return EmployeeV2Service.updateCorrectionExpense(
        editingExpense?.expenseId || editingExpense?._id,
        formData,
      );
    },
    onSuccess: (response) => {
      toast.success(response.data?.message || "Correction expense updated successfully");
      setIsAddExpenseOpen(false);
      setEditingExpense(null);
      setExpenseForm(createEmptyExpenseForm());
      setExpenseErrors({});
      setExpenseFormError("");
      queryClient.invalidateQueries({ queryKey: ["employee-expenses"] });
      queryClient.invalidateQueries({ queryKey: ["employee-expense-detail"] });
    },
    onError: (error) => {
      const validationError = error?.response?.data?.validationError;
      if (validationError && typeof validationError === "object") {
        setExpenseErrors((current) => ({ ...current, ...validationError }));
      }
      const message = getErrorMessage(error, "Unable to update correction expense");
      setExpenseFormError(message);
      toast.error(message);
    },
  });

  const deleteExpenseMutation = useMutation({
    mutationFn: (expenseId) => EmployeeV2Service.deleteEmployeeExpense(expenseId),
    onSuccess: (response) => {
      toast.success(response.data?.message || "Expense deleted successfully");
      setExpenseToDelete(null);
      queryClient.invalidateQueries({ queryKey: ["employee-expenses"] });
      queryClient.invalidateQueries({ queryKey: ["employee-office-advance-expenses"] });
      queryClient.invalidateQueries({ queryKey: ["employee-expense-analytics"] });
    },
    onError: (error) => {
      toast.error(getErrorMessage(error, "Unable to delete expense"));
    },
  });

  const downloadMutation = useMutation({
    mutationFn: async () => {
      const request = (pagination) => EmployeeV2Service.getEmployeeExpenses({
        monthPeriod,
        pagination,
        limit: 100,
        search: filters.debouncedSearch,
        category: filters.category,
        expenseFor: filters.expenseFor,
        paymentSource: filters.paymentSource,
        status: expenseStatus,
      });
      const firstPage = normalizeExpenseResponse((await request(1)).data?.data);
      const remainingResponses = firstPage.pagination.totalPages > 1
        ? await Promise.all(Array.from({ length: firstPage.pagination.totalPages - 1 }, (_, index) => request(index + 2)))
        : [];
      return [
        ...firstPage.expenses,
        ...remainingResponses.flatMap((response) => normalizeExpenseResponse(response.data?.data).expenses),
      ];
    },
    onSuccess: (downloadedExpenses) => {
      downloadExpenseCsv(downloadedExpenses, monthPeriod);
      toast.success("Expense statement downloaded");
    },
    onError: (error) => toast.error(getErrorMessage(error, "Unable to download statement")),
  });

  const setActiveTab = (tab) => {
    if (!TAB_VALUES.has(tab)) return;
    const next = new URLSearchParams(searchParams);
    if (tab === DEFAULT_TAB) next.delete("tab");
    else next.set("tab", tab);
    setSearchParams(next, { replace: true });
  };

  const updateFilter = (field, value) => {
    setFilters((current) => ({ ...current, [field]: value }));
  };

  const updateExpenseField = (field, value) => {
    setExpenseForm((current) => ({
      ...current,
      [field]: value,
      ...(["expenseFor", "linkedTo", "category"].includes(field) && current[field] !== value ? {
        vendorSelection: undefined,
        ...(current.vendorSelection && current.paidTo === current.vendorSelection.vendorName ? { paidTo: "" } : {}),
      } : {}),
      ...((field === "expenseFor" && current.expenseFor !== value) ? { linkedTo: "", linkedToName: "", advanceExpense: "" } : {}),
      ...((field === "linkedTo" && current.linkedTo !== value) ? { advanceExpense: "" } : {}),
      ...((field === "paymentSource" && value !== "Office Expense Advance") ? { advanceExpense: "" } : {}),
    }));
    setExpenseErrors((current) => ({
      ...current,
      [field]: undefined,
      ...(["vendorSelection", "expenseFor", "linkedTo", "category"].includes(field) ? { vendor: undefined } : {}),
    }));
    setExpenseFormError("");
  };

  const validateExpenseField = (field) => {
    const { error } = expenseFormSchema.validate({ ...expenseForm, monthPeriod: expenseForm.expenseDate.slice(0, 7) }, { abortEarly: false, stripUnknown: true, convert: true });
    setExpenseErrors((current) => ({ ...current, [field]: error?.details?.find((detail) => detail.path[0] === field)?.message }));
  };

  const addExpenseFiles = (files) => {
    const nextFiles = [...expenseForm.attachments, ...files];
    const existingAttachmentCount = Array.isArray(editingExpense?.attachments)
      ? editingExpense.attachments.length
      : 0;
    if (nextFiles.length + existingAttachmentCount > 10) {
      setExpenseErrors((current) => ({ ...current, attachments: "A maximum of 10 attachments is allowed" }));
      return;
    }
    const { error } = attachmentSchema.validate(nextFiles);
    if (error) {
      setExpenseErrors((current) => ({ ...current, attachments: error.details[0].message }));
      return;
    }
    updateExpenseField("attachments", nextFiles);
  };

  const submitExpense = (status) => {
    const payload = {
      ...expenseForm,
      vendor: expenseForm.category === "Vendor Payment" ? expenseForm.vendorSelection?.vendor || "" : "",
      monthPeriod: expenseForm.expenseDate.slice(0, 7),
      ...(status ? { status } : {}),
    };
    
    // For Correction Required, only validate specific fields if you want, or just use editExpenseFormSchema
    const schema = editingExpense ? editExpenseFormSchema : expenseFormSchema;
    
    // If it's a correction expense, we might only send a partial payload, but validation can still run.
    const { error, value } = schema.validate(payload, { abortEarly: false, stripUnknown: true, convert: true });
    if (error) {
      setExpenseErrors(joiErrorMap(error));
      setExpenseFormError("Please correct the highlighted fields");
      return;
    }
    setExpenseErrors({});
    setExpenseFormError("");
    
    if (editingExpense) {
      if (editingExpense.status === "Correction Required") {
        updateCorrectionExpenseMutation.mutate({
          businessPurpose: value.businessPurpose,
          supportingNote: value.supportingNote,
          attachments: value.attachments,
          status: status || "Pending Finance Review"
        });
      } else {
        updateExpenseMutation.mutate(value);
      }
    } else {
      createExpenseMutation.mutate(value);
    }
  };

  const openAddExpense = () => {
    setEditingExpense(null);
    setExpenseForm(createEmptyExpenseForm());
    setExpenseErrors({});
    setExpenseFormError("");
    setIsAddExpenseOpen(true);
  };

  const openEditExpense = (expense) => {
    const status = String(expense?.status || "").toLowerCase();
    if (
      !status.includes("draft") &&
      !status.includes("correction required") &&
      !status.includes("pending finance review")
    ) {
      return;
    }
    setEditingExpense(expense);
    setExpenseForm(createExpenseFormFromExpense(expense));
    setExpenseErrors({});
    setExpenseFormError("");
    setIsAddExpenseOpen(true);
  };

  const handleAddExpenseOpenChange = (open) => {
    if (!open && (createExpenseMutation.isPending || updateExpenseMutation.isPending)) return;
    setIsAddExpenseOpen(open);
    if (!open) {
      setEditingExpense(null);
      setExpenseForm(createEmptyExpenseForm());
      setExpenseErrors({});
      setExpenseFormError("");
    }
  };

  const ListTab = LIST_TAB_COMPONENTS[activeTab] || AllExpensesTab;
  const listTabProps = {
    expenses,
    loading: expensesQuery.isFetching || isEmployeeLoading,
    error: expensesQuery.error,
    onRetry: () => expensesQuery.refetch(),
    onView: setSelectedExpense,
    onEdit: openEditExpense,
    onDelete: setExpenseToDelete,
    filters,
    onFilterChange: updateFilter,
    page,
    totalRows,
    onPageChange: setPage,
  };

  return (
    <div className="my-expenses-page relative min-h-[calc(100vh-4rem)] bg-background text-foreground">
      <main className="mx-auto max-w-[1700px] space-y-3 p-3 md:p-4">
        <ExpenseMetrics analytics={analytics} loading={analyticsQuery.isLoading} />
        <TabComp
          tabs={EXPENSE_TABS}
          value={activeTab}
          onValueChange={setActiveTab}
          className="[&_.tab-comp-trigger]:text-[12px] [&_.tab-comp-trigger]:font-medium"
          ariaLabel="Expense views"
          actions={(
            <ExpensePageActions
              monthFilters={monthFilters}
              showMonthFilter={!isOfficeAdvanceTab}
              onMonthChange={setMonthFilters}
              downloadDisabled={isOfficeAdvanceTab}
              downloading={downloadMutation.isPending}
              onDownload={() => downloadMutation.mutate()}
              onAddExpense={openAddExpense}
            />
          )}
        />
        <section className="overflow-hidden rounded-lg border border-border bg-card shadow-sm">
          {isOfficeAdvanceTab ? (
            <OfficeAdvanceTab
              advances={officeAdvanceQuery.data || []}
              employee={currentEmployee}
              loading={officeAdvanceQuery.isFetching || isEmployeeLoading}
              error={officeAdvanceQuery.error}
              onRetry={() => officeAdvanceQuery.refetch()}
            />
          ) : <ListTab {...listTabProps} />}
        </section>
      </main>
      <ExpenseDetailDialog
        expense={expenseDetailQuery.data || selectedExpense}
        employee={currentEmployee}
        loading={expenseDetailQuery.isFetching}
        error={expenseDetailQuery.error}
        onOpenChange={(open) => !open && setSelectedExpense(null)}
      />
      <AddExpenseDialog
        open={isAddExpenseOpen}
        onOpenChange={handleAddExpenseOpenChange}
        employee={currentEmployee}
        form={expenseForm}
        errors={expenseErrors}
        formError={expenseFormError}
        availableAdvance={analytics.officeAdvanceBalanced.amount}
        onFieldChange={updateExpenseField}
        onFieldBlur={validateExpenseField}
        onAddFiles={addExpenseFiles}
        onRemoveFile={(index) => updateExpenseField("attachments", expenseForm.attachments.filter((_, fileIndex) => fileIndex !== index))}
        onSubmit={submitExpense}
        mode={editingExpense ? "edit" : "add"}
        isCorrection={editingExpense?.status === "Correction Required"}
        adminNote={editingExpense?.adminNote}
        financeNote={editingExpense?.financeNote}
        existingAttachments={editingExpense?.attachments || []}
        submitting={createExpenseMutation.isPending || updateExpenseMutation.isPending || updateCorrectionExpenseMutation.isPending}
      />
      <AlertDialog open={Boolean(expenseToDelete)} onOpenChange={(open) => !open && setExpenseToDelete(null)}>
        <AlertDialogContent className="max-w-md">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-base font-semibold">Delete Expense Claim</AlertDialogTitle>
            <AlertDialogDescription className="text-xs text-muted-foreground">
              Are you sure you want to delete expense claim{" "}
              <span className="font-semibold text-foreground">
                {expenseToDelete?.expenseId ? `${expenseToDelete.expenseId} (${expenseToDelete.expenseName})` : expenseToDelete?.expenseName}
              </span>
              ? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="mt-2">
            <AlertDialogCancel
              disabled={deleteExpenseMutation.isPending}
              className="h-8 text-xs"
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              disabled={deleteExpenseMutation.isPending}
              className="h-8 bg-destructive text-xs text-destructive-foreground hover:bg-destructive/90"
              onClick={(e) => {
                e.preventDefault();
                if (expenseToDelete) {
                  deleteExpenseMutation.mutate(expenseToDelete.expenseId || expenseToDelete._id);
                }
              }}
            >
              {deleteExpenseMutation.isPending ? (
                <>
                  <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                  Deleting...
                </>
              ) : (
                <>
                  <Trash2 className="mr-1.5 h-3.5 w-3.5" />
                  Delete
                </>
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
