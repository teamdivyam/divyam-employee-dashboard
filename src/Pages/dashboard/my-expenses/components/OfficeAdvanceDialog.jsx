/* eslint-disable react/prop-types */
import { useEffect, useState } from "react";
import { TablePagination } from "@components/components/DataPagination";
import { CalendarDays, Database, Download, Mail, Coins, Scale, Landmark } from "lucide-react";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@components/components/ui/dialog";
import { Avatar, AvatarImage, AvatarFallback } from "@components/components/ui/avatar";
import { Button } from "@components/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@components/components/ui/table";
import { formatCurrency, formatDate, getLinkedToName } from "./expense.utils";

export function AdvanceEmployee({ advance }) {
  return <div className="flex items-center gap-2 whitespace-nowrap"><Avatar className="h-8 w-8"><AvatarImage src={advance.employeeAvatar} /><AvatarFallback>{advance.employeeName.split(" ").map(part => part[0]).slice(0, 2).join("")}</AvatarFallback></Avatar><span>{advance.employeeName}</span></div>;
}
function Status({ value }) {
  return <span className={`office-advance-badge ${/active|credit|adjust/i.test(value) ? "is-positive" : ""}`}>{value}</span>;
}
export default function OfficeAdvanceDialog({ advance, onClose, onDownload }) {
  const [page, setPage] = useState(1);
  useEffect(() => setPage(1), [advance?.id]);
  return <Dialog open={Boolean(advance)} onOpenChange={open => { if (!open) onClose(); }}><DialogContent className="office-advance-dialog">{advance && <>
    <header className="office-advance-dialog-header"><Database className="office-advance-title-icon" /><DialogTitle>Employee Office Advance</DialogTitle><Status value={advance.status} /><DialogDescription className="sr-only">Summary and transaction records for {advance.id}</DialogDescription></header>
    <div className="office-advance-dialog-body">
      <div className="office-advance-identity"><AdvanceEmployee advance={advance} /><div><Mail /><span><small>Advance ID</small>{advance.id}</span></div><div><CalendarDays /><span><small>Opened On</small>{formatDate(advance.receivedOn)}</span></div></div>
      <div className="office-advance-metrics">{[[Coins, "Total Credit", formatCurrency(advance.received), "blue"], [Scale, "Final Settlement", advance.finalSettlement == null ? "—" : formatCurrency(advance.finalSettlement), "green"], [Landmark, "To Company (Debit)", formatCurrency(advance.returnedToOffice), "orange"], [null, "Payment Mode", advance.paymentMode, "purple"]].map(([Icon, label, value, tone]) => <div key={label} className={`office-advance-metric tone-${tone}`}>{Icon && <Icon />}<div><small>{label}</small><strong>{value}</strong></div></div>)}</div>
      <section className="office-advance-section tone-blue"><h3><span>1</span>Utilization Progress<strong className="ml-auto">{advance.adjustedPercentage.toFixed(2)}%</strong></h3><div className="office-advance-section-body"><div className="office-advance-bar" role="progressbar" aria-label="Advance utilization" aria-valuenow={advance.adjustedPercentage} aria-valuemin={0} aria-valuemax={100}><div style={{ width: `${advance.adjustedPercentage}%` }} /></div><p>{formatCurrency(advance.approvedAdjusted)} used for this event</p></div></section>
      <section className="office-advance-section tone-green"><h3><span>2</span>Office Advance Details</h3><div className="office-advance-detail-grid"><div><small>Advance For</small>{getLinkedToName(advance.linkedTo)}</div><div><small>Used for Expenses</small>{formatCurrency(advance.approvedAdjusted)}</div><div><small>Status</small><Status value={advance.status} /></div></div></section>
      <section className="office-advance-section tone-purple"><h3><span>3</span>Office Advance Record<Button variant="outline" className="ml-auto" disabled={!advance.statement.length} onClick={() => onDownload(advance)}><Download className="h-3.5 w-3.5" />Statement</Button></h3>
        <Table className="office-advance-table min-w-[540px]"><TableHeader><TableRow>{["Date", "Type", "Description", "Amount", "Balance"].map(label => <TableHead key={label}>{label}</TableHead>)}</TableRow></TableHeader><TableBody>{advance.statement.slice((page - 1) * 10, page * 10).map(entry => <TableRow key={entry.key}><TableCell>{formatDate(entry.date)}</TableCell><TableCell><Status value={entry.delta > 0 ? "Credit" : entry.delta < 0 ? "Debit" : entry.status} /></TableCell><TableCell>{entry.particulars}</TableCell><TableCell className="whitespace-nowrap">{entry.delta > 0 ? "+" : entry.delta < 0 ? "−" : ""}{formatCurrency(Math.abs(entry.delta))}</TableCell><TableCell>{formatCurrency(entry.balance)}</TableCell></TableRow>)}{!advance.statement.length && <TableRow><TableCell colSpan={5} className="text-center">No advance records available.</TableCell></TableRow>}</TableBody></Table>
        <TablePagination pagination={{ page, total: advance.statement.length, limit: 10 }} onPageChange={setPage} itemLabel="records" />
      </section>
    </div><footer className="office-advance-dialog-footer"><Button variant="outline" onClick={onClose}>Close</Button></footer>
  </>}</DialogContent></Dialog>;
}
