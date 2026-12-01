/* eslint-disable react/prop-types */
import { useEffect, useState } from "react";
import { TablePagination } from "@components/components/DataPagination";
import { Building2, CalendarDays, Download, FileText, Info, Loader2, ShieldCheck } from "lucide-react";
import { Button } from "@components/components/ui/button";
import OfficeAdvanceDialog, { AdvanceEmployee } from "../OfficeAdvanceDialog";
import { Card } from "@components/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@components/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@components/components/ui/table";
import { normalizeOfficeAdvance } from "../office-advance.utils";
import LinkedToDisplay from "../LinkedToDisplay";
import {
  displayPerson, displayText, formatCurrency, formatDate,
  getErrorMessage, getLinkedToName,
} from "../expense.utils";

export default function OfficeAdvanceTab({ advances = [], loading, error, onRetry, employee }) {
  const advanceModels = buildOfficeAdvanceModels(advances, employee);
  const [viewedAdvance, setViewedAdvance] = useState(null);
  const [page, setPage] = useState(1);
  const rows = advanceModels.filter(item => item.hasData);
  const currentPage = Math.min(page, Math.max(1, Math.ceil(rows.length / 10)));
  const [selectedAdvanceId, setSelectedAdvanceId] = useState(advanceModels[0].id);
  const availableIds = advanceModels.map((advance) => advance.id);

  useEffect(() => {
    if (!availableIds.includes(selectedAdvanceId)) setSelectedAdvanceId(advanceModels[0].id);
  }, [availableIds, advanceModels, selectedAdvanceId]);

  if (!loading && !error && !rows.length) {
    return (
      <div className="office-advance-empty" role="status">
        <span className="office-advance-empty-icon" aria-hidden="true"><Building2 /></span>
        <p>No office advance yet</p>
      </div>
    );
  }

  const advance = advanceModels.find((item) => item.id === selectedAdvanceId) || advanceModels[0];
  const adjustedAngle = advance.adjustedPercentage * 3.6;
  const pendingAngle = Math.min(
    adjustedAngle + (advance.received ? (advance.pendingReview / advance.received) * 360 : 0),
    360,
  );

  return (
    <div className="office-advance-tab space-y-3 bg-muted/20 p-3">
      <div className="grid gap-3 xl:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <Card className="overflow-hidden border-border shadow-sm">
          <div className="flex min-h-11 flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-2.5">
            <h2 className="text-sm font-semibold">Office Advance &amp; Balance</h2>
            <Select disabled={!rows.length} value={advance.id} onValueChange={setSelectedAdvanceId}>
              <SelectTrigger className="h-auto min-h-11 w-full min-w-0 text-[10px] font-medium sm:w-64 [&>span]:text-left" aria-label="Select office advance">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {advanceModels.map((item) => (
                  <SelectItem key={item.id} value={item.id} textValue={getLinkedToName(item.linkedTo)} className="text-xs"><LinkedToDisplay value={item.linkedTo} /></SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="p-4">
            <div className="grid gap-5 sm:grid-cols-2">
              {[advance.primaryDetails, advance.balanceDetails].map((details, groupIndex) => (
                <div key={groupIndex} className={groupIndex ? "border-t border-border pt-4 sm:border-l sm:border-t-0 sm:pl-5 sm:pt-0" : ""}>
                  <div className="space-y-2">
                    {details.map(([label, value]) => (
                      <div key={label} className="grid grid-cols-[minmax(0,1fr)_minmax(105px,1.15fr)] gap-3 text-[10px]">
                        <span className="font-medium text-muted-foreground">{label}</span>
                        <span className="font-semibold text-foreground">{value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            {(loading || error) && <div className="mt-4 flex items-center gap-2 rounded-md border border-blue-200 bg-blue-50/70 px-3 py-2 text-[10px] text-blue-700 dark:border-blue-400/25 dark:bg-blue-400/10 dark:text-blue-300">
              {loading ? <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin" /> : <Info className="h-3.5 w-3.5 shrink-0" />}
              {error ? (
                <span className="flex flex-wrap items-center gap-2">
                  {getErrorMessage(error, "Unable to load office advance details")}
                  <button type="button" className="font-semibold underline" onClick={onRetry}>Try again</button>
                </span>
              ) : "Office advance balance and utilization details are loading."}
            </div>}
          </div>
        </Card>

        <Card className="overflow-hidden border-border shadow-sm">
          <div className="min-h-11 border-b border-border px-4 py-3">
            <h2 className="text-sm font-semibold">Advance Utilization Progress</h2>
          </div>
          <div className="p-4">
            <div className="grid items-center gap-5 sm:grid-cols-[165px_minmax(0,1fr)]">
              <div
                className="expense-advance-progress mx-auto"
                style={{
                  "--advance-adjusted-angle": `${adjustedAngle}deg`,
                  "--advance-pending-angle": `${pendingAngle}deg`,
                }}
              >
                <div>
                  <strong>{Math.round(advance.adjustedPercentage)}%</strong>
                  <span>Adjusted</span>
                </div>
              </div>
              <div className="space-y-4">
                <div className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-3 text-[10px]">
                  <AdvanceLegend colorClass="bg-emerald-500" label="Approved & Adjusted" value={advance.approvedAdjusted} />
                  <AdvanceLegend colorClass="bg-orange-400" label="Pending Review" value={advance.pendingReview} />
                  <AdvanceLegend colorClass="bg-muted-foreground/25" label="Estimated Available" value={advance.estimatedAvailable} />
                </div>
                <div className="grid gap-2 sm:grid-cols-2">
                  <AdvanceFact icon={Info} label="Claims Adjusted" value={advance.adjustedCount == null ? "?" : `${advance.adjustedCount} ${advance.adjustedCount === 1 ? "Claim" : "Claims"}`} />
                  <AdvanceFact icon={CalendarDays} label="Last Adjustment" value={formatDate(advance.lastAdjustment)} />
                </div>
              </div>
            </div>
            <div className="mt-4">
              <div className="mb-1.5 flex justify-between text-[9px] font-medium">
                <span className="text-emerald-600 dark:text-emerald-400">Adjusted {formatCurrency(advance.approvedAdjusted)}</span>
                <span className="text-muted-foreground">Available {formatCurrency(advance.estimatedAvailable)}</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-muted">
                <div className="h-full rounded-full bg-emerald-500" style={{ width: `${advance.adjustedPercentage}%` }} />
              </div>
            </div>
          </div>
        </Card>
      </div>

      <Card className="overflow-hidden border-border shadow-sm">
        <div className="flex min-h-11 flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-2.5">
          <h2 className="flex items-center gap-2 text-sm font-semibold">
            <FileText className="h-4 w-4 text-primary" />
            Office Advance Statement
          </h2>
          <Button
            type="button"
            variant="outline"
            className="h-8 gap-1.5 px-3 text-[10px]"
            disabled={!rows.length}
            onClick={() => downloadOfficeAdvanceCsv(rows)}
          >
            <Download className="h-3.5 w-3.5" />
            Download Office Advance Statement
          </Button>
        </div>
        <Table className="office-advance-table min-w-[1050px]">
          <TableHeader><TableRow>{["Employee", "Linked To", "Payment Mode", "Received Amount", "Return Amount", "Cover Amount", "Approved Amount", "Balance Amount", "Action"].map(label => <TableHead key={label}>{label}</TableHead>)}</TableRow></TableHeader>
          <TableBody>{rows.slice((currentPage - 1) * 10, currentPage * 10).map(item => <TableRow key={item.id}>
            <TableCell><AdvanceEmployee advance={item} /></TableCell><TableCell><LinkedToDisplay value={item.linkedTo} /></TableCell><TableCell>{item.paymentMode}</TableCell>
            {[item.received, item.returnedToOffice, item.coverAmount, item.approvedAdjusted, item.ledgerBalance].map((amount, index) => <TableCell key={index} className="text-right tabular-nums">{formatCurrency(amount)}</TableCell>)}
            <TableCell><Button variant="outline" className="office-advance-view" onClick={() => setViewedAdvance(item)}>View</Button></TableCell>
          </TableRow>)}{!rows.length && <TableRow><TableCell colSpan={9} className="h-24 text-center text-muted-foreground">{loading ? "Loading office advances..." : error ? "Unable to load office advances." : "No office advances found."}</TableCell></TableRow>}</TableBody>
        </Table><TablePagination pagination={{ page: currentPage, total: rows.length, limit: 10 }} onPageChange={setPage} itemLabel="advances" disabled={loading} />
      </Card>

      <OfficeAdvanceDialog advance={viewedAdvance} onClose={() => setViewedAdvance(null)} onDownload={item => downloadOfficeAdvanceCsv(item)} />
      <p className="flex items-center justify-center gap-2 text-[9px] text-muted-foreground">
        <ShieldCheck className="h-3 w-3" />
        All expense and advance data is confidential and visible only to you.
      </p>
    </div>
  );
}

function AdvanceLegend({ colorClass, label, value }) {
  return (
    <>
      <span className="flex items-center gap-2 font-medium text-muted-foreground"><i className={`h-2 w-2 rounded-full ${colorClass}`} />{label}</span>
      <strong className="text-foreground">{value == null ? "?" : formatCurrency(value)}</strong>
    </>
  );
}

function AdvanceFact({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-2 rounded-md border border-border bg-muted/20 p-2.5 text-[10px]">
      <Icon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
      <div><p className="text-muted-foreground">{label}</p><p className="mt-1 font-semibold text-foreground">{value}</p></div>
    </div>
  );
}

function OfficeAdvanceBadge({ value }) {
  const normalized = String(value || "").toLowerCase();
  const className = /adjust|active|credit/.test(normalized)
    ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
    : normalized.includes("pending")
      ? "bg-orange-500/10 text-orange-600 dark:text-orange-400"
      : normalized.includes("received")
        ? "bg-primary/10 text-primary"
        : "bg-muted text-muted-foreground";
  return <span className={`inline-flex rounded px-1.5 py-0.5 text-[9px] font-medium ${className}`}>{displayText(value)}</span>;
}


function buildOfficeAdvanceModels(advances, employee) {
  // An empty model keeps the summary layout stable without inventing a table row.
  return (advances.length ? advances : [null]).map(record => {
    const model = normalizeOfficeAdvance(record, employee);
    return {
      ...model,
      primaryDetails: [
        ["Advance For", displayText(record?.advanceFor)],
        ["Advance ID", model.hasData ? model.id : "?"],
        ["Received On", formatDate(model.receivedOn)],
        ["Issued By", displayPerson(record?.issuedBy)],
        ["Status", <OfficeAdvanceBadge key={model.id} value={model.status} />],
      ],
      balanceDetails: [
        ["Received Amount", formatCurrency(model.received)],
        ["Approved Amount", formatCurrency(model.approvedAdjusted)],
        ["Pending Review", model.pendingReview == null ? "?" : formatCurrency(model.pendingReview)],
        ["Return Amount", formatCurrency(model.returnedToOffice)],
        ["Balance Amount", formatCurrency(model.ledgerBalance)],
      ],
    };
  });
}

function downloadOfficeAdvanceCsv(advance) {
  const summary = Array.isArray(advance);
  const headers = summary ? ["Employee", "Linked To", "Payment Mode", "Received Amount", "Return Amount", "Cover Amount", "Approved Amount", "Balance Amount"] : ["Date", "Particulars", "Credit (INR)", "Debit (INR)", "Balance (INR)", "Type / Status"];
  const rows = summary ? advance.map(item => [item.employeeName, getLinkedToName(item.linkedTo), item.paymentMode, item.received, item.returnedToOffice, item.coverAmount, item.approvedAdjusted, item.ledgerBalance]) : advance.statement.map((entry) => [
    formatDate(entry.date),
    entry.particulars,
    entry.credit || "",
    entry.debit || "",
    entry.balance,
    entry.status,
  ]);
  const csv = [headers, ...rows]
    .map((row) => row.map(toCsvCell).join(","))
    .join("\r\n");
  const url = URL.createObjectURL(new Blob([`\uFEFF${csv}`], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `office-advance-statement-${summary ? "all" : advance.id}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function toCsvCell(value) {
  return `"${String(value ?? "").replaceAll('"', '""')}"`;
}

