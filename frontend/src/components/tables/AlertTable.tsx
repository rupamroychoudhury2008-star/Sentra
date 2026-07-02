// src/components/tables/AlertTable.tsx

import React, {
  Children,
  isValidElement,
  type ReactElement,
  type ReactNode,
  useMemo,
  useState,
} from "react";
import { ArrowUpDown, ArrowUp, ArrowDown, Search } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../ui/table";
import { Input } from "../ui/input";
import { Badge } from "../ui/badge";
import { cn } from "../../lib/utils";

function Select({
  value,
  onValueChange,
  children,
  className,
}: {
  value?: string;
  onValueChange?: (value: string) => void;
  children?: ReactNode;
  className?: string;
}) {
  const options: Array<{ value: string; label: ReactNode }> = [];

  Children.forEach(children, (child) => {
    if (!isValidElement(child)) return;

    const element = child as ReactElement<{ children?: ReactNode }>;

    if (element.type === SelectContent) {
      Children.forEach(element.props.children, (optionChild) => {
        if (!isValidElement(optionChild)) return;

        const optionElement = optionChild as ReactElement<{
          value: string;
          children?: ReactNode;
        }>;

        if (optionElement.type === SelectItem) {
          options.push({
            value: optionElement.props.value,
            label: optionElement.props.children,
          });
        }
      });
    }
  });

  return (
    <select
      value={value}
      onChange={(e) => onValueChange?.(e.target.value)}
      className={className}
    >
      {options.map((option, index) => (
        <option key={`${option.value}-${index}`} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
}

function SelectContent({ children }: { children?: ReactNode }) {
  return <>{children}</>;
}

function SelectItem({ value, children }: { value: string; children?: ReactNode }) {
  return <option value={value}>{children}</option>;
}

function SelectTrigger({
  children,
  className,
}: {
  children?: ReactNode;
  className?: string;
}) {
  return <div className={className}>{children}</div>;
}

function SelectValue({ placeholder }: { placeholder?: string }) {
  return <span>{placeholder}</span>;
}

export type AlertSeverity = "low" | "medium" | "high" | "critical";

export interface AlertData {
  id: string;
  timestamp: string;
  attackName: string;
  canId: string;
  severity: AlertSeverity;
  confidence: number;
  recommendation: string;
}

export interface AlertTableProps {
  data: AlertData[];
  className?: string;
  onRowClick?: (alert: AlertData) => void;
}

type SortKey = keyof Pick<
  AlertData,
  "timestamp" | "attackName" | "severity" | "confidence"
>;
type SortDirection = "asc" | "desc";
type SeverityFilter = AlertSeverity | "all";

const SEVERITY_ORDER: Record<AlertSeverity, number> = {
  low: 0,
  medium: 1,
  high: 2,
  critical: 3,
};

const SEVERITY_STYLES: Record<AlertSeverity, string> = {
  low: "bg-blue-500/15 text-blue-400 border-blue-500/30",
  medium: "bg-yellow-500/15 text-yellow-400 border-yellow-500/30",
  high: "bg-orange-500/15 text-orange-400 border-orange-500/30",
  critical: "bg-red-500/15 text-red-400 border-red-500/30",
};

const SEVERITY_ROW_ACCENT: Record<AlertSeverity, string> = {
  low: "border-l-2 border-l-blue-500/50",
  medium: "border-l-2 border-l-yellow-500/50",
  high: "border-l-2 border-l-orange-500/50",
  critical: "border-l-2 border-l-red-500/60",
};

const SEVERITY_OPTIONS: { value: SeverityFilter; label: string }[] = [
  { value: "all", label: "All Severities" },
  { value: "critical", label: "Critical" },
  { value: "high", label: "High" },
  { value: "medium", label: "Medium" },
  { value: "low", label: "Low" },
];

function formatTimestamp(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString([], {
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

interface SortableHeaderProps {
  label: string;
  sortKey: SortKey;
  activeSortKey: SortKey | null;
  sortDirection: SortDirection;
  onSort: (key: SortKey) => void;
  className?: string;
}

function SortableHeader({
  label,
  sortKey,
  activeSortKey,
  sortDirection,
  onSort,
  className,
}: SortableHeaderProps): React.ReactElement {
  const isActive = activeSortKey === sortKey;

  return (
    <TableHead className={className}>
      <button
        type="button"
        onClick={() => onSort(sortKey)}
        className="flex items-center gap-1 text-xs font-medium uppercase tracking-wide text-muted-foreground transition-colors hover:text-foreground"
      >
        {label}
        {isActive ? (
          sortDirection === "asc" ? (
            <ArrowUp className="h-3 w-3" />
          ) : (
            <ArrowDown className="h-3 w-3" />
          )
        ) : (
          <ArrowUpDown className="h-3 w-3 opacity-40" />
        )}
      </button>
    </TableHead>
  );
}

/**
 * SOC-style alert table with severity filtering, text search, sorting,
 * and color-coded threat severity for triage workflows.
 */
export function AlertTable({
  data,
  className,
  onRowClick,
}: AlertTableProps): React.ReactElement {
  const [searchTerm, setSearchTerm] = useState("");
  const [severityFilter, setSeverityFilter] = useState<SeverityFilter>("all");
  const [sortKey, setSortKey] = useState<SortKey>("timestamp");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");

  const handleSort = (key: SortKey): void => {
    setSortKey((prevKey) => {
      if (prevKey === key) {
        setSortDirection((prevDir) => (prevDir === "asc" ? "desc" : "asc"));
        return key;
      }
      setSortDirection("desc");
      return key;
    });
  };

  const filteredData = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();

    return data.filter((alert) => {
      const matchesSeverity =
        severityFilter === "all" || alert.severity === severityFilter;

      if (!matchesSeverity) return false;
      if (!term) return true;

      return (
        alert.attackName.toLowerCase().includes(term) ||
        alert.canId.toLowerCase().includes(term) ||
        alert.recommendation.toLowerCase().includes(term)
      );
    });
  }, [data, searchTerm, severityFilter]);

  const sortedData = useMemo(() => {
    const sorted = [...filteredData].sort((a, b) => {
      let result = 0;

      switch (sortKey) {
        case "timestamp":
          result =
            new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime();
          break;
        case "attackName":
          result = a.attackName.localeCompare(b.attackName);
          break;
        case "severity":
          result = SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity];
          break;
        case "confidence":
          result = a.confidence - b.confidence;
          break;
      }

      return sortDirection === "asc" ? result : -result;
    });

    return sorted;
  }, [filteredData, sortKey, sortDirection]);

  return (
    <div className={cn("flex flex-col gap-3", className)}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 items-center gap-2">
          <div className="relative w-full max-w-xs">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search attack, CAN ID, recommendation..."
              className="h-8 pl-8 text-sm"
            />
          </div>
          <Select
            value={severityFilter}
            onValueChange={(value: string) =>
              setSeverityFilter(value as SeverityFilter)
            }
          >
            <SelectTrigger className="h-8 w-[150px] text-sm">
              <SelectValue placeholder="Severity" />
            </SelectTrigger>
            <SelectContent>
              {SEVERITY_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <span className="whitespace-nowrap text-xs text-muted-foreground">
          {sortedData.length} of {data.length} alerts
        </span>
      </div>

      <div className="overflow-hidden rounded-lg border border-border">
        <Table>
          <TableHeader className="bg-card">
            <TableRow className="hover:bg-transparent">
              <SortableHeader
                label="Timestamp"
                sortKey="timestamp"
                activeSortKey={sortKey}
                sortDirection={sortDirection}
                onSort={handleSort}
                className="w-[170px]"
              />
              <SortableHeader
                label="Attack"
                sortKey="attackName"
                activeSortKey={sortKey}
                sortDirection={sortDirection}
                onSort={handleSort}
              />
              <TableHead className="hidden w-[100px] text-xs font-medium uppercase tracking-wide text-muted-foreground md:table-cell">
                CAN ID
              </TableHead>
              <SortableHeader
                label="Severity"
                sortKey="severity"
                activeSortKey={sortKey}
                sortDirection={sortDirection}
                onSort={handleSort}
                className="w-[110px]"
              />
              <SortableHeader
                label="Conf."
                sortKey="confidence"
                activeSortKey={sortKey}
                sortDirection={sortDirection}
                onSort={handleSort}
                className="w-[80px]"
              />
              <TableHead className="hidden text-xs font-medium uppercase tracking-wide text-muted-foreground lg:table-cell">
                Recommendation
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sortedData.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className="h-24 text-center text-sm text-muted-foreground"
                >
                  No alerts match your filters.
                </TableCell>
              </TableRow>
            ) : (
              sortedData.map((alert) => (
                <TableRow
                  key={alert.id}
                  onClick={() => onRowClick?.(alert)}
                  className={cn(
                    "text-xs",
                    SEVERITY_ROW_ACCENT[alert.severity],
                    onRowClick && "cursor-pointer hover:bg-muted/50"
                  )}
                >
                  <TableCell className="w-[170px] font-mono text-muted-foreground">
                    {formatTimestamp(alert.timestamp)}
                  </TableCell>
                  <TableCell className="font-medium text-foreground">
                    {alert.attackName}
                  </TableCell>
                  <TableCell className="hidden w-[100px] font-mono text-muted-foreground md:table-cell">
                    {alert.canId}
                  </TableCell>
                  <TableCell className="w-[110px]">
                    <Badge
                      variant="outline"
                      className={cn(
                        "rounded-full px-2 py-0 text-[10px] font-medium uppercase tracking-wide",
                        SEVERITY_STYLES[alert.severity]
                      )}
                    >
                      {alert.severity}
                    </Badge>
                  </TableCell>
                  <TableCell className="w-[80px] text-muted-foreground">
                    {(alert.confidence * 100).toFixed(0)}%
                  </TableCell>
                  <TableCell className="hidden text-muted-foreground lg:table-cell">
                    {alert.recommendation}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}