/* eslint-disable react/prop-types, react-refresh/only-export-components */
import React from "react";
import { Card, CardContent } from "@components/components/ui/card";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@components/components/ui/button";
import {
  Activity,
  AlertTriangle,
  Ban,
  Bell,
  BriefcaseBusiness,
  CalendarCheck,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Clock3,
  Download,
  Eye,
  FilePenLine,
  FileText,
  HeartPulse,
  Globe2,
  Info,
  LogIn,
  LogOut,
  MapPin,
  MoreHorizontal,
  Pencil,
  ShieldCheck,
  Umbrella,
  UserRoundCheck,
  XCircle,
  Zap,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@components/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@components/components/ui/dropdown-menu";
import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

export const DEFAULT_SHIFT_START_TIME = "11:00 AM";
export const DEFAULT_SHIFT_END_TIME = "07:30 PM";

export const tabs = [
  { value: "today", label: "Today", icon: CalendarDays },
  { value: "monthly", label: "Monthly Attendance", icon: CalendarCheck },
  { value: "leaves", label: "Leave Requests", icon: Umbrella },
  { value: "duty", label: "Event Duty", icon: BriefcaseBusiness },
  { value: "corrections", label: "Correction Requests", icon: FilePenLine },
  // { value: "rules", label: "Attendance Rules", icon: FileText },
];

export function displayText(value, fallback = "--") {
  if (value === null || value === undefined || value === "") return fallback;
  if (React.isValidElement(value)) return value;
  if (Array.isArray(value)) return value.map((item) => displayText(item, "")).filter(Boolean).join(", ") || fallback;
  if (typeof value === "object") {
    return (
      value.label ||
      value.status ||
      value.name ||
      value.title ||
      value.value ||
      value.text ||
      value.description ||
      fallback
    );
  }
  return value;
}

const text = displayText;

function getDateWithTime(dateValue, timeValue = DEFAULT_SHIFT_START_TIME) {
  const baseDate = dateValue ? new Date(dateValue) : new Date();
  if (Number.isNaN(baseDate.getTime())) return null;

  const time = String(timeValue || DEFAULT_SHIFT_START_TIME).trim();
  const match = time.match(/^(\d{1,2})(?::(\d{2}))?\s*(AM|PM)?$/i);
  if (!match) return null;

  let hours = Number(match[1]);
  const minutes = Number(match[2] || 0);
  const meridiem = match[3]?.toUpperCase();
  if (meridiem === "PM" && hours < 12) hours += 12;
  if (meridiem === "AM" && hours === 12) hours = 0;

  baseDate.setHours(hours, minutes, 0, 0);
  return baseDate;
}

export function isLateCheckIn(checkInTime, shiftStartTime = DEFAULT_SHIFT_START_TIME) {
  if (!checkInTime) return false;
  const checkInDate = new Date(checkInTime);
  const shiftStartDate = getDateWithTime(checkInTime, shiftStartTime);
  if (Number.isNaN(checkInDate.getTime()) || !shiftStartDate) return false;
  return checkInDate > shiftStartDate;
}

export function isEarlyCheckOut(checkOutTime, shiftEndTime = DEFAULT_SHIFT_END_TIME) {
  if (!checkOutTime) return false;
  const checkOutDate = new Date(checkOutTime);
  const shiftEndDate = getDateWithTime(checkOutTime, shiftEndTime);
  if (Number.isNaN(checkOutDate.getTime()) || !shiftEndDate) return false;
  return checkOutDate < shiftEndDate;
}

export function resolvePresenceStatus(attendance = {}) {
  const value = String(attendance.status || "").toLowerCase();
  if (value.includes("weekly off")) return "Weekly Off";
  if (value.includes("holiday")) return "Holiday";
  if (value.includes("on leave")) return "On Leave";
  if (value.includes("half day")) return "Half Day";
  if (value.includes("not marked")) return "Not Marked";
  if (value.includes("absent")) return "Absent";
  if (attendance.checkInTime || value.includes("present") || value.includes("late")) return "Present";
  return "Absent";
}

export function formatDisplayDate(value) {
  value = displayText(value, "");
  if (!value) return "--";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    weekday: "long",
  });
}

export function formatShortDate(value) {
  value = displayText(value, "");
  if (!value) return "--";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

export function formatTime(value) {
  value = displayText(value, "");
  if (!value || value === "--") return "--";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true });
}

function formatShiftTime(value, fallback) {
  if (!value) return fallback;
  const match = String(value).match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return value;
  const hours = Number(match[1]);
  const displayHours = hours % 12 || 12;
  return `${String(displayHours).padStart(2, "0")}:${match[2]} ${hours >= 12 ? "PM" : "AM"}`;
}

export function StatusPill({ children, tone = "green" }) {
  const tones = {
    green: "bg-emerald-100 text-emerald-700 dark:bg-emerald-400/15 dark:text-emerald-300",
    red: "bg-red-100 text-red-700 dark:bg-red-400/15 dark:text-red-300",
    orange: "bg-orange-100 text-orange-700 dark:bg-orange-400/15 dark:text-orange-300",
    blue: "bg-blue-100 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300",
    purple: "bg-violet-100 text-violet-700 dark:bg-violet-400/15 dark:text-violet-300",
    gray: "bg-muted text-muted-foreground",
  };
  return <span className={`inline-flex rounded px-2 py-0.5 text-[11px] ${tones[tone] || tones.gray}`}>{displayText(children)}</span>;
}

export function Panel({ children, className = "" }) {
  return <section className={`rounded-lg border border-border bg-card text-card-foreground shadow-sm ${className}`}>{children}</section>;
}

export function SectionTitle({ icon: Icon, children, action, tone, className = "" }) {
  return (
    <div className={["atl-section-header", className].filter(Boolean).join(" ")} data-tone={tone}>
      <h2 className="atl-section-heading">
        <Icon className="atl-section-icon" aria-hidden="true" />
        {children}
      </h2>
      {action}
    </div>
  );
}

export function SummaryCard({ icon: Icon, label, value, sub, tone = "green" }) {
  const tones = {
    green: ['payroll-stat-card-emerald', 'payroll-stat-icon-emerald'],
    blue: ['payroll-stat-card-blue', 'payroll-stat-icon-blue'],
    orange: ['payroll-stat-card-orange', 'payroll-stat-icon-orange'],
    red: ['atl-stat-card-red', 'atl-stat-icon-red'],
    purple: ['payroll-stat-card-violet', 'payroll-stat-icon-violet'],
    gray: ['atl-stat-card-neutral', 'atl-stat-icon-neutral'],
  };
  const [cardTone, iconTone] = tones[tone] || tones.gray;
  return (
    <Card className={`payroll-stat-card ${cardTone}`}>
      <CardContent className="payroll-stat-content">
        <div className={`payroll-stat-icon ${iconTone}`}>
          <Icon size={18} aria-hidden="true" />
        </div>
        <div className="min-w-0">
          <p className="payroll-stat-label">{displayText(label)}</p>
          <p className="payroll-stat-value">{displayText(value)}</p>
          <p className="payroll-stat-note">{displayText(sub)}</p>
        </div>
      </CardContent>
    </Card>
  );
}

export function TodayPanel({ attendance, duty }) {
  const presenceStatus = resolvePresenceStatus(attendance);
  const shiftStartTime = attendance.workSchedule?.punchInTime || DEFAULT_SHIFT_START_TIME;
  const shiftEndTime = attendance.workSchedule?.punchOutTime || DEFAULT_SHIFT_END_TIME;
  const isLate = typeof attendance.lateEntry === "boolean"
    ? attendance.lateEntry
    : isLateCheckIn(attendance.checkInTime, shiftStartTime);
  const isTooEarly = isEarlyCheckOut(attendance.checkOutTime, shiftEndTime);
  const locationLabel =
    attendance.locationName ||
    attendance.locationAddress ||
    attendance.location?.address ||
    attendance.location?.locationAddress ||
    (attendance.latitude && attendance.longitude ? `${attendance.latitude}, ${attendance.longitude}` : "");
  const rows = [
    ["Date", formatDisplayDate(attendance.date || attendance.attendanceDate)],
    ["Status", <StatusPill key="attendance-status" tone={statusTone(presenceStatus)}>{presenceStatus}</StatusPill>],
    ["Shift Time", `${formatShiftTime(shiftStartTime, DEFAULT_SHIFT_START_TIME)} - ${formatShiftTime(shiftEndTime, DEFAULT_SHIFT_END_TIME)}`],
    ["Check-In Time", <><span className={isLate ? "text-orange-600" : "text-emerald-600"}>{formatTime(attendance.checkInTime)}</span> {attendance.checkInTime && <StatusPill tone={isLate ? "orange" : "green"}>{isLate ? "Late" : "In Time"}</StatusPill>}</>],
    ["Check-Out Time", <><span>{formatTime(attendance.checkOutTime)}</span> {isTooEarly && <StatusPill tone="orange">Too Early</StatusPill>} {attendance.checkInTime && !attendance.checkOutTime && <StatusPill tone="orange">Not Checked Out</StatusPill>}</>],
    ["Last punch location", <span key="location">{locationLabel || (attendance.punches?.length ? "Location unavailable" : "Captured at check-in")}</span>],
  ];
  return (
    <div className="atl-today-grid">
      <Panel className="atl-overview-panel">
        <SectionTitle icon={CalendarCheck} tone="blue">Today&apos;s Attendance</SectionTitle>
        <div className="atl-overview-rows">
          {rows.map(([label, value]) => (
            <InfoRow key={label} label={label} value={value} />
          ))}
        </div>
      </Panel>
      <Panel className="atl-overview-panel">
        <SectionTitle icon={BriefcaseBusiness} tone="amber">Today&apos;s Duty</SectionTitle>
        <div className="atl-overview-rows">
          <InfoRow label="Duty Type" value={<StatusPill tone="blue">{text(duty.dutyType)}</StatusPill>} />
          <InfoRow label="Department" value={text(duty.department)} />
          <InfoRow label="Reporting Manager" value={<span>{text(duty.reportingManager)}{duty.managerRole && <><br /><span className="text-muted-foreground">{text(duty.managerRole)}</span></>}</span>} />
          <InfoRow label="Remarks" value={text(duty.remarks)} />
        </div>
      </Panel>
    </div>
  );
}

export function InfoRow({ label, value }) {
  return (
    <div className="atl-overview-row">
      <span className="text-muted-foreground">{label}</span>
      <span className="atl-overview-value">{value}</span>
    </div>
  );
}

export function AttendanceTable({
  rows,
  monthLabel,
  monthFilterControl,
  title = "Monthly Attendance",
  showFullReportButton = false,
  showDownload = true,
  onViewFullReport,
  onAddCorrection,
  loadAttendanceDetail,
}) {
  const safeRows = rows?.length ? rows : [];

  const [selectedAttendance, setSelectedAttendance] = React.useState(null);
  return (
    <Panel>
      <SectionTitle
        icon={CalendarDays}
        action={
          <div className="flex items-center gap-2">
            {monthFilterControl}
            {showDownload && <Button type="button" variant="custom" size="sm"><Download className="h-3.5 w-3.5" />Download</Button>}
          </div>
        }
      >
        {title} - {monthLabel}
      </SectionTitle>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[780px] text-left text-xs">
          <thead className="bg-muted/50 text-muted-foreground">
            <tr>{["Date", "Status", "Check In", "Check Out", "Working Hours", "Duty Type", "Action"].map((h) => <th key={h} className="px-4 py-2 font-medium">{h}</th>)}</tr>
          </thead>
          <tbody>
            {safeRows.map((row, index) => {
              const rowStatus = resolvePresenceStatus(row);
              return (
                <tr key={row._id || row.id || index} className="border-t border-border">
                  <td className="px-4 py-2">{formatShortDate(row.date || row.attendanceDate)}</td>
                  <td className="px-4 py-2"><StatusPill tone={statusTone(rowStatus)}>{rowStatus}</StatusPill></td>
                  <td className="px-4 py-2">{formatTime(row.checkInTime)}</td>
                  <td className="px-4 py-2">{formatTime(row.checkOutTime)}</td>
                  <td className="px-4 py-2">{text(row.workingHours || row.totalWorkingHours)}</td>
                  <td className="px-4 py-2">{text(row.dutyType)}</td>
                  <td className="px-4 py-2">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <button
                          type="button"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-border text-foreground hover:bg-muted"
                          aria-label="Attendance actions"
                        >
                          <MoreHorizontal className="h-4 w-4" />
                        </button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-40">
                        <DropdownMenuItem onClick={() => setSelectedAttendance(row)}>
                          <Eye className="h-4 w-4" />
                          View
                        </DropdownMenuItem>
                        <DropdownMenuItem disabled={row.payrollLocked === true} onClick={() => onAddCorrection?.(row)}>
                          <Pencil className="h-4 w-4" />
                          {row.payrollLocked ? "Correction Locked" : "Add Correction"}
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </td>
                </tr>
              );
            })}
            {!safeRows.length && <tr><td colSpan="7" className="px-4 py-8 text-center text-muted-foreground">No attendance records found.</td></tr>}
          </tbody>
        </table>
      </div>
      {showFullReportButton && (
        <div className="flex justify-center p-4">
          <button
            type="button"
            onClick={onViewFullReport}
            className="rounded-md border border-border px-4 py-2 text-xs font-medium"
          >
            View Full Monthly Report
          </button>
        </div>
      )}
      <AttendanceDetailDialog
        attendance={selectedAttendance}
        loadAttendanceDetail={loadAttendanceDetail}
        onOpenChange={(open) => !open && setSelectedAttendance(null)}
      />
    </Panel>
  );
}

function AttendanceDetailDialog({ attendance, loadAttendanceDetail, onOpenChange }) {
  const open = Boolean(attendance);
  const attendanceId = attendance?._id || attendance?.id || "";
  const detailQuery = useQuery({
    queryKey: ["attendance-record-detail", attendanceId],
    staleTime: 0,
    queryFn: () => loadAttendanceDetail(attendanceId),
    enabled: Boolean(attendanceId && loadAttendanceDetail),
    retry: false,
  });

  if (!attendance) return null;

  const detailAttendance = detailQuery.data || attendance;
  const punches = Array.isArray(detailAttendance.punches) ? detailAttendance.punches : [];
  const latestPunch = punches.at(-1) || {};
  const location = detailAttendance.location || latestPunch.location || {};
  const latitude = firstDetailValue(detailAttendance.latitude, location.latitude);
  const longitude = firstDetailValue(detailAttendance.longitude, location.longitude);
  const attendanceDate = formatShortDate(detailAttendance.date || detailAttendance.attendanceDate);
  const workingMinutes = firstDetailValue(detailAttendance.workingMinutes, 0);
  const workingHours = firstDetailValue(
    detailAttendance.workingHours,
    detailAttendance.totalWorkingHours,
    Number.isFinite(Number(workingMinutes))
      ? `${Math.floor(Number(workingMinutes) / 60)}h ${Number(workingMinutes) % 60}m`
      : undefined
  );
  const resolvedStatus = resolvePresenceStatus(detailAttendance);
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="atl-card max-h-[92vh] gap-0 overflow-y-auto p-0 sm:max-w-[560px] [&>button]:right-4 [&>button]:top-4 [&>button]:grid [&>button]:h-8 [&>button]:w-8 [&>button]:place-items-center [&>button]:rounded-lg [&>button]:border [&>button]:border-border [&>button]:opacity-100">
        <DialogHeader className="px-5 pb-4 pt-5">
          <DialogTitle className="flex items-start gap-4 pr-10 text-left">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
              <CalendarDays className="h-6 w-6" />
            </span>
            <span className="pt-0.5">
              <span className="block text-lg font-semibold text-foreground">Attendance Detail</span>
              <span className="mt-1 block text-xs font-normal text-muted-foreground">Daily attendance summary</span>
            </span>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-3 px-5 pb-5 text-xs">
          <div className="grid grid-cols-2 gap-0 overflow-hidden rounded-lg border border-border shadow-sm sm:grid-cols-4 sm:divide-x sm:divide-border">
            <AttendanceDetailMetric
              icon={CalendarDays}
              label="Date"
              value={attendanceDate}
              iconClassName="bg-primary/10 text-primary"
              noWrap
            />
            <AttendanceDetailMetric
              icon={ShieldCheck}
              label="Status"
              value={<StatusPill tone={statusTone(resolvedStatus)}>{resolvedStatus}</StatusPill>}
              iconClassName="atl-detail-icon-success"
            />
            <AttendanceDetailMetric icon={Clock3} label="Check In" value={formatTime(detailAttendance.checkInTime)} iconClassName="atl-detail-icon-violet" />
            <AttendanceDetailMetric icon={Clock3} label="Check Out" value={formatTime(detailAttendance.checkOutTime)} iconClassName="atl-detail-icon-danger" />
          </div>

          <div className="grid grid-cols-1 gap-0 overflow-hidden rounded-lg border border-border shadow-sm sm:grid-cols-3 sm:divide-x sm:divide-border">
            <AttendanceDetailMetric compact icon={Clock3} label="Working Hours" value={text(workingHours)} iconClassName="atl-detail-icon-cyan" />
            <AttendanceDetailMetric compact icon={Clock3} label="Working Minutes" value={text(workingMinutes)} iconClassName="atl-detail-icon-violet" />
            <AttendanceDetailMetric compact icon={BriefcaseBusiness} label="Duty Type" value={text(detailAttendance.dutyType)} iconClassName="atl-detail-icon-orange" />
          </div>

          <section className="atl-detail-location rounded-lg border p-3.5">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <span className="grid h-7 w-7 place-items-center rounded-full bg-cyan-500/10 text-cyan-600 dark:text-cyan-400">
                <MapPin className="h-4 w-4" />
              </span>
              Location
            </h3>
            <div className="mt-3 grid gap-3 sm:grid-cols-3">
              <AttendanceDetailValue label="Location Type" value={firstDetailValue(detailAttendance.locationType, location.type)} />
              <AttendanceDetailValue label="Location Name" value={firstDetailValue(detailAttendance.locationName, location.name)} />
              <AttendanceDetailValue label="Address" value={firstDetailValue(detailAttendance.locationAddress, location.address, location.locationAddress, location.addressStatus === "Pending" ? "Fetching address..." : location.name)} />
            </div>
            <div className="mt-3 grid gap-3 border-t border-border/70 pt-3 sm:grid-cols-2">
              <AttendanceDetailValue label="Latitude" value={latitude} />
              <AttendanceDetailValue label="Longitude" value={longitude} />
            </div>
          </section>

          <div className="grid grid-cols-1 gap-0 overflow-hidden rounded-lg border border-border shadow-sm sm:grid-cols-3 sm:divide-x sm:divide-border">
            <AttendanceDetailMetric compact icon={Globe2} label="Source" value={text(firstDetailValue(detailAttendance.attendanceSource, latestPunch.source))} iconClassName="bg-primary/10 text-primary" />
            <AttendanceDetailMetric compact icon={ClipboardList} label="Notes" value={text(firstDetailValue(detailAttendance.notes, detailAttendance.remark, detailAttendance.remarks, latestPunch.notes))} iconClassName="atl-detail-icon-amber" />
            <AttendanceDetailMetric
              compact
              icon={ShieldCheck}
              label="Admin Correction Note"
              value={text(firstDetailValue(detailAttendance.adminCorrectionNote, detailAttendance.correctionNote, detailAttendance.adminRemark, detailAttendance.adminRemarks, detailAttendance.adminNote))}
              iconClassName="atl-detail-icon-violet"
            />
          </div>

          <section className="rounded-lg border border-border bg-muted/15 p-3.5">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <span className="grid h-7 w-7 place-items-center rounded-full bg-muted text-foreground">
                <Activity className="h-4 w-4" />
              </span>
              Punch Activity
            </h3>
            <div className="mt-3 space-y-2">
              {detailQuery.isFetching ? (
                <p className="rounded-lg bg-background p-4 text-center text-muted-foreground">Loading punch activity...</p>
              ) : detailQuery.isError ? (
                <p className="rounded-lg bg-background p-4 text-center text-red-600 dark:text-red-400">
                  {detailQuery.error?.response?.data?.message || detailQuery.error?.message || "Unable to load punch activity"}
                </p>
              ) : punches.length ? (
                punches.map((punch, index) => <PunchActivityItem key={punch._id || index} punch={punch} index={index} />)
              ) : (
                <p className="rounded-lg bg-background p-4 text-center text-muted-foreground">No punches recorded.</p>
              )}
            </div>
          </section>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function firstDetailValue(...values) {
  return values.find((value) => value !== null && value !== undefined && value !== "");
}

function AttendanceDetailMetric({ icon: Icon, label, value, iconClassName, compact = false, noWrap = false }) {
  return (
    <div className={`flex min-w-0 items-center gap-2 bg-card px-3 py-2.5 ${compact ? "min-h-[68px]" : "min-h-[82px]"}`}>
      <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full ${iconClassName}`}>
        <Icon className="h-4 w-4" />
      </span>
      <span className="min-w-0">
        <span className="block text-[10px] font-medium text-muted-foreground">{label}</span>
        <span className={`mt-1 block text-xs font-semibold leading-5 text-foreground ${noWrap ? "whitespace-nowrap" : ""}`}>{displayText(value)}</span>
      </span>
    </div>
  );
}

function AttendanceDetailValue({ label, value }) {
  return (
    <div className="min-w-0">
      <p className="text-[10px] font-medium text-muted-foreground">{label}</p>
      <p className="mt-2 break-words text-xs font-semibold text-foreground">{displayText(value)}</p>
    </div>
  );
}

function formatDistance(meters) {
  return meters >= 1000 ? (meters / 1000).toFixed(2) + " km" : Math.round(meters) + " m";
}

function PunchLocationDetails({ location }) {
  const { distanceInMeters, allowedRadiusInMeters, accuracy, requiresReview, isWithinRadius } = location;
  return (
    <div className="atl-location-details">
      {distanceInMeters != null && <span>Distance {formatDistance(distanceInMeters)}</span>}
      {allowedRadiusInMeters != null && <span>Allowed radius {formatDistance(allowedRadiusInMeters)}</span>}
      {accuracy != null && <span>GPS accuracy &plusmn;{formatDistance(accuracy)}</span>}
      {isWithinRadius === false && <StatusPill tone="red">Outside permitted area</StatusPill>}
      {requiresReview ? <StatusPill tone="orange">Review required</StatusPill> :
        isWithinRadius === true && <StatusPill tone="green">Verified location</StatusPill>}
    </div>
  );
}

function PunchActivityItem({ punch, index }) {
  const isCheckOut = String(punch.punchType || "").toLowerCase().includes("out");
  const PunchIcon = isCheckOut ? LogOut : LogIn;
  const location = punch.location || {};
  const coordinates = location.latitude !== null && location.latitude !== undefined
    && location.longitude !== null && location.longitude !== undefined
    ? `${location.latitude}, ${location.longitude}`
    : "";
  const detailLine = [
    punch.source,
    location.type,
    location.name,

  ]
    .filter(Boolean)
    .filter((value, valueIndex, values) => values.indexOf(value) === valueIndex)
    .join(" • ");
  const punchTypeLabel = isCheckOut ? "Check Out" : "Check In";

  return (
    <div className="grid items-center gap-3 overflow-hidden rounded-lg bg-background p-3 shadow-sm sm:grid-cols-[36px_104px_minmax(0,1fr)]">
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-emerald-500/10 text-sm font-semibold text-emerald-600 dark:text-emerald-400">
        {index + 1}
      </span>
      <div className="flex min-w-0 items-center gap-2">
        <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full ${isCheckOut ? "atl-detail-icon-danger" : "atl-detail-icon-success"}`}>
          <PunchIcon className="h-3.5 w-3.5" />
        </span>
        <span className="min-w-0">
          <span className="block whitespace-nowrap text-[10px] text-muted-foreground">{punchTypeLabel}</span>
          <span className="mt-0.5 block whitespace-nowrap font-semibold text-foreground">{formatTime(punch.punchedAt)}</span>
        </span>
      </div>
      <div className="min-w-0 border-t border-border/60 pt-2 text-[11px] leading-5 text-muted-foreground sm:border-l sm:border-t-0 sm:pl-3 sm:pt-0">
        <p className="truncate whitespace-nowrap" title={displayText(detailLine)}>{displayText(detailLine)}</p>
        <p className="break-words">{location.address || (location.addressStatus === "Pending"
          ? "Fetching address..."
          : !location.name && !coordinates ? "Location unavailable" : null)}</p>
        <PunchLocationDetails location={location} />
        {coordinates && (
          <a className="text-primary underline underline-offset-2" href={`https://www.google.com/maps?q=${location.latitude},${location.longitude}`}
            target="_blank" rel="noopener noreferrer">View Location</a>
        )}
        {punch.notes && <p className="truncate whitespace-nowrap" title={punch.notes}>{punch.notes}</p>}
      </div>
    </div>
  );
}

export function SimpleList({ title, icon, rows, emptyText, renderRow }) {
  const Icon = icon;
  return (
    <Panel>
      <SectionTitle icon={Icon}>{title}</SectionTitle>
      <div className="divide-y divide-border">
        {rows?.length ? rows.map(renderRow) : <p className="p-5 text-center text-xs text-muted-foreground">{emptyText}</p>}
      </div>
    </Panel>
  );
}

export function CorrectionForm({ form, setForm, onSubmit, isPending }) {
  const input = "rounded-md border border-input bg-background px-3 py-2 text-xs outline-none focus:border-primary";
  return (
    <Panel>
      <SectionTitle icon={FilePenLine}>Request Attendance Correction</SectionTitle>
      <form onSubmit={onSubmit} className="grid gap-3 p-4 md:grid-cols-2">
        <input className={input} type="date" value={form.attendanceDate} onChange={(e) => setForm({ ...form, attendanceDate: e.target.value })} required />
        <select className={input} value={form.correctionType} onChange={(e) => setForm({ ...form, correctionType: e.target.value })}>
          <option>Check_In</option><option>Check_Out</option><option>Status</option><option>Both</option>
        </select>
        <input className={input} type="datetime-local" value={form.requestedCheckInTime} onChange={(e) => setForm({ ...form, requestedCheckInTime: e.target.value })} />
        <input className={input} type="datetime-local" value={form.requestedCheckOutTime} onChange={(e) => setForm({ ...form, requestedCheckOutTime: e.target.value })} />
        <select className={input} value={form.requestedStatus} onChange={(e) => setForm({ ...form, requestedStatus: e.target.value })}>
          <option>Present</option><option>Late</option><option>Absent</option><option>Paid Leave</option>
        </select>
        <input className={input} type="file" onChange={(e) => setForm({ ...form, attachment: e.target.files?.[0] })} />
        <textarea className={`${input} md:col-span-2`} rows="3" placeholder="Reason" value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} required />
        <button disabled={isPending} className="rounded-md bg-[#f97316] px-4 py-2 text-xs font-medium text-white disabled:opacity-60">
          {isPending ? "Submitting..." : "Submit Correction"}
        </button>
      </form>
    </Panel>
  );
}

export function RightRail({ health, quickActions, alerts, note, setActiveTab, monthLabel }) {
  const actions = quickActions || [];
  const presentDays = Number(health.presentDays) || 0;
  const absentDays = Number(health.absentDays) || 0;
  const leaveDays = Number(health.leaveDays) || 0;
  const healthTotal = presentDays + absentDays + leaveDays;
  const healthPercent = healthTotal ? Math.round((presentDays / healthTotal) * 100) : null;
  const healthItems = [
    { name: "Present", value: presentDays, color: "var(--atl-health-present)" },
    { name: "Absent", value: absentDays, color: "var(--atl-health-absent)" },
    { name: "Leaves", value: leaveDays, color: "var(--atl-health-leave)" },
  ];
  const visibleHealthItems = healthItems.filter((item) => item.value > 0);
  const getAlertMeta = (alert = {}) => {
    const value = String(alert.status || alert.title || "").toLowerCase();
    if (value.includes("approved")) return { icon: CheckCircle2, className: "text-emerald-600" };
    if (value.includes("reject")) return { icon: XCircle, className: "text-red-600" };
    if (value.includes("cancel")) return { icon: Ban, className: "text-slate-500" };
    if (value.includes("pending")) return { icon: Clock3, className: "text-orange-600" };
    return { icon: Bell, className: "text-blue-600" };
  };

  return (
    <aside className="space-y-4">
      <Panel className="atl-overview-panel atl-health-panel">
        <SectionTitle
          tone="green"
          icon={HeartPulse}
          action={<span className="text-xs font-medium text-muted-foreground">{displayText(monthLabel, "Current Month")}</span>}
        >
          Attendance Health
        </SectionTitle>
        <div className="atl-health-content">
          <div className="relative h-28 w-28">
            {visibleHealthItems.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={visibleHealthItems}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={36}
                    outerRadius={48}
                    startAngle={227}
                    endAngle={-47}
                    paddingAngle={4}
                    cornerRadius={8}
                    stroke="hsl(var(--card))"
                    strokeWidth={2}
                  >
                    {visibleHealthItems.map((item) => (
                      <Cell key={item.name} fill={item.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value, name) => [`${value} Days`, name]}
                    contentStyle={{
                      borderRadius: 8,
                      border: "1px solid hsl(var(--border))",
                      background: "hsl(var(--popover))",
                      color: "hsl(var(--popover-foreground))",
                      fontSize: 12,
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <svg viewBox="0 0 120 120" className="atl-health-empty" aria-hidden="true"><circle cx="60" cy="60" r="42" pathLength="100" fill="none" stroke="currentColor" strokeWidth="12" strokeLinecap="round" strokeDasharray="76 24" transform="rotate(133 60 60)" /></svg>
            )}
            <div className="pointer-events-none absolute inset-0 grid place-items-center">
              <div className="text-center">
                <p className="text-sm font-semibold text-foreground">{healthPercent === null ? "--" : `${healthPercent}%`}</p>
                <p className="text-[10px] font-medium text-muted-foreground">Present</p>
              </div>
            </div>
          </div>
          <div className="space-y-3">
            {healthItems.map((item) => (
              <RailStat
                key={item.name}
                label={
                  <span className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                    {item.name}
                  </span>
                }
                value={`${item.value} Days`}
              />
            ))}
            <RailStat label="Total" value={`${healthTotal} Days`} />
          </div>
        </div>
      </Panel>
      <Panel>
        <SectionTitle icon={Zap}>Quick Actions</SectionTitle>
        <div className="space-y-3 p-4">
          {actions.map((action, index) => {
            const Icon = action.icon || [Umbrella, FilePenLine, FileText, UserRoundCheck][index % 4];
            return (
              <button key={displayText(action.title || action.label, index)} onClick={() => action.tab && setActiveTab(action.tab)} className="flex w-full items-start gap-3 text-left text-xs">
                <Icon className="mt-0.5 h-4 w-4 text-blue-600" />
                <span><b className="block font-medium text-foreground">{displayText(action.title || action.label)}</b><span className="text-muted-foreground">{displayText(action.description)}</span></span>
              </button>
            );
          })}
          {!actions.length && <p className="text-center text-xs text-muted-foreground">No quick actions available.</p>}
        </div>
      </Panel>
      <Panel>
        <SectionTitle icon={Bell}>Alerts & Notifications</SectionTitle>
        <div className="p-3">
          <ul className="space-y-3">
            {(alerts || []).map((alert, index) => {
              const { icon: AlertIcon, className } = getAlertMeta(alert);
              return (
                <li key={index} className="flex gap-2 text-xs">
                  <AlertIcon className={`mt-0.5 h-4 w-4 shrink-0 ${className}`} />
                  <div className="min-w-0">
                    <p className="font-medium leading-4 text-foreground">{displayText(alert.title)}</p>
                    <p className="mt-0.5 leading-4 text-muted-foreground">{displayText(alert.description || alert.message)}</p>
                  </div>
                </li>
              );
            })}
          </ul>
          {!alerts?.length && <p className="p-2 text-center text-xs text-muted-foreground">No alerts found.</p>}
        </div>
      </Panel>
      <Panel className="border-orange-200 bg-orange-50/70 dark:bg-orange-400/10">
        <div className="flex gap-3 p-4 text-xs">
          <Info className="h-4 w-4 text-orange-600" />
          <div><p className="mb-2 text-sm font-medium text-orange-800 dark:text-orange-200">Note</p><p>{displayText(note)}</p></div>
        </div>
      </Panel>
    </aside>
  );
}

function RailStat({ label, value }) {
  return <div className="flex justify-between gap-3"><span>{displayText(label)}</span><b className="font-semibold">{displayText(value)}</b></div>;
}

export function HeaderActions({ onCheckIn, onCheckOut, onApplyLeave, setActiveTab, isBusy, visibleAttendanceAction = "checkIn" }) {
  const button = "inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-md border px-4 py-3 text-xs font-medium disabled:opacity-60";
  return (
    <div className="flex flex-wrap items-center justify-end gap-3">
      {visibleAttendanceAction === "hidden" ? null : visibleAttendanceAction === "completed" ? (
        <Button disabled className={`${button} border-emerald-200 bg-emerald-50 text-emerald-700 dark:bg-emerald-400/10 dark:text-emerald-300`}><CalendarCheck className="h-4 w-4" />Completed Today</Button>
      ) : visibleAttendanceAction === "checkOut" ? (
        <button disabled={isBusy} onClick={onCheckOut} className={`h-8 ${button} border-red-200 text-red-600`}><LogOut className="h-4 w-4" />Check Out</button>
      ) : (
        <button disabled={isBusy} onClick={onCheckIn} className={`h-8 ${button} border-emerald-600 bg-emerald-600 text-white`}><LogIn className="h-4 w-4" />Check In</button>
      )}
      <Button type="button" variant="custom" size="sm" className="h-8" onClick={onApplyLeave || (() => setActiveTab("leaves"))}><CalendarCheck className="h-4 w-4" />Apply Leave</Button>
    </div>
  );
}

export function statusTone(status = "") {
  const value = String(status).toLowerCase();
  if (value.includes("late")) return "orange";
  if (value.includes("absent") || value.includes("reject")) return "red";
  if (value.includes("leave")) return "blue";
  if (value.includes("pending")) return "purple";
  if (value.includes("present") || value.includes("approved")) return "green";
  return "gray";
}

export const summaryIcons = {
  status: ShieldCheck,
  checkIn: Clock3,
  hours: Clock3,
  present: CalendarCheck,
  late: UserRoundCheck,
  leave: Umbrella,
  alert: AlertTriangle,
};
