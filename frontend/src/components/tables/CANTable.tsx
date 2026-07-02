// src/components/tables/CANTable.tsx

import React, { useMemo, useState, useCallback, useRef,} from "react";
import { ArrowUpDown, ArrowUp, ArrowDown, Search } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { useVirtualizer } from "@tanstack/react-virtual";

export type AttackSeverity = "none" | "low" | "medium" | "high" | "critical";

export interface CANFrame {
  id: string;
  timestamp: string;
  canId: string;
  dlc: number;
  data: string;
  sourceEcu: string;
  attackType: string | null;
  severity: AttackSeverity;
  confidence: number;
}

export interface CANTableProps {
  data: CANFrame[];
  className?: string;
  /** Height of the scrollable viewport in pixels. Defaults to 480. */
  viewportHeight?: number;
  /** Row height in pixels, used for virtualization sizing. Defaults to 44. */
  rowHeight?: number;
  /** Called when a row is clicked, e.g. to open a detail panel. */
  onRowClick?: (frame: CANFrame) => void;
}

type SortKey = keyof Pick<
  CANFrame,
  "timestamp" | "canId" | "dlc" | "sourceEcu" | "severity" | "confidence"
>;
type SortDirection = "asc" | "desc";

const SEVERITY_ORDER: Record<AttackSeverity, number> = {
  none: 0,
  low: 1,
  medium: 2,
  high: 3,
  critical: 4,
};

const SEVERITY_STYLES: Record<AttackSeverity, string> = {
  none: "bg-muted text-muted-foreground border-transparent",
  low: "bg-blue-500/15 text-blue-400 border-blue-500/30",
  medium: "bg-yellow-500/15 text-yellow-400 border-yellow-500/30",
  high: "bg-orange-500/15 text-orange-400 border-orange-500/30",
  critical: "bg-red-500/15 text-red-400 border-red-500/30",
};

const SEVERITY_ROW_ACCENT: Record<AttackSeverity, string> = {
  none: "",
  low: "border-l-2 border-l-blue-500/50",
  medium: "border-l-2 border-l-yellow-500/50",
  high: "border-l-2 border-l-orange-500/50",
  critical: "border-l-2 border-l-red-500/60",
};

function formatTimestamp(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    fractionalSecondDigits: 3,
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
 * Professional SOC-style table for inspecting CAN bus frames with
 * sorting, search, color-coded attack severity, and virtualized scrolling
 * for high-volume traffic.
 */
export function CANTable({
  data,
  className,
  viewportHeight = 480,
  rowHeight = 44,
  onRowClick,
}: CANTableProps): React.ReactElement {
  const [searchTerm, setSearchTerm] = useState("");
  const [sortKey, setSortKey] = useState<SortKey | null>("timestamp");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");

  const handleSort = useCallback((key: SortKey) => {
    setSortKey((prevKey) => {
      if (prevKey === key) {
        setSortDirection((prevDir) => (prevDir === "asc" ? "desc" : "asc"));
        return key;
      }
      setSortDirection("desc");
      return key;
    });
  }, []);

  const filteredData = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    if (!term) return data;

    return data.filter((frame) => {
      return (
        frame.canId.toLowerCase().includes(term) ||
        frame.sourceEcu.toLowerCase().includes(term) ||
        frame.data.toLowerCase().includes(term) ||
        (frame.attackType?.toLowerCase().includes(term) ?? false) ||
        frame.severity.toLowerCase().includes(term)
      );
    });
  }, [data, searchTerm]);

  const sortedData = useMemo(() => {
    if (!sortKey) return filteredData;

    const sorted = [...filteredData].sort((a, b) => {
      let result = 0;

      switch (sortKey) {
        case "timestamp":
          result =
            new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime();
          break;
        case "canId":
          result = a.canId.localeCompare(b.canId);
          break;
        case "dlc":
          result = a.dlc - b.dlc;
          break;
        case "sourceEcu":
          result = a.sourceEcu.localeCompare(b.sourceEcu);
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

  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const rowVirtualizer = useVirtualizer<HTMLDivElement, HTMLTableRowElement>({
    count: sortedData.length,
    getScrollElement: () => scrollContainerRef.current,
    estimateSize: () => rowHeight,
    overscan: 12,
  });

  const virtualRows = rowVirtualizer.getVirtualItems() as import("@tanstack/react-virtual").VirtualItem[];
  const totalSize = rowVirtualizer.getTotalSize();
  const paddingTop = virtualRows.length > 0 ? virtualRows[0].start : 0;
  const paddingBottom =
    virtualRows.length > 0
      ? totalSize - virtualRows[virtualRows.length - 1].end
      : 0;

  return (
    <div className={cn("flex flex-col gap-3", className)}>
      <div className="flex items-center justify-between gap-3">
        <div className="relative w-full max-w-xs">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search CAN ID, ECU, data, attack type..."
            className="h-8 pl-8 text-sm"
          />
        </div>
        <span className="whitespace-nowrap text-xs text-muted-foreground">
          {sortedData.length} of {data.length} frames
        </span>
      </div>

      <div className="overflow-hidden rounded-lg border border-border">
        <Table>
          <TableHeader className="sticky top-0 z-10 bg-card">
            <TableRow className="hover:bg-transparent">
              <SortableHeader
                label="Timestamp"
                sortKey="timestamp"
                activeSortKey={sortKey}
                sortDirection={sortDirection}
                onSort={handleSort}
                className="w-[140px]"
              />
              <SortableHeader
                label="CAN ID"
                sortKey="canId"
                activeSortKey={sortKey}
                sortDirection={sortDirection}
                onSort={handleSort}
                className="w-[100px]"
              />
              <SortableHeader
                label="DLC"
                sortKey="dlc"
                activeSortKey={sortKey}
                sortDirection={sortDirection}
                onSort={handleSort}
                className="w-[60px]"
              />
              <TableHead className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Data
              </TableHead>
              <SortableHeader
                label="Source ECU"
                sortKey="sourceEcu"
                activeSortKey={sortKey}
                sortDirection={sortDirection}
                onSort={handleSort}
                className="hidden w-[140px] md:table-cell"
              />
              <TableHead className="hidden text-xs font-medium uppercase tracking-wide text-muted-foreground lg:table-cell">
                Attack Type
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
                className="hidden w-[80px] sm:table-cell"
              />
            </TableRow>
          </TableHeader>
        </Table>

        <div
          ref={scrollContainerRef}
          style={{ height: viewportHeight }}
          className="overflow-auto"
        >
          <Table>
            <TableBody>
              {sortedData.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={8}
                    className="h-24 text-center text-sm text-muted-foreground"
                  >
                    No CAN frames match your search.
                  </TableCell>
                </TableRow>
              ) : (
                <>
                  {paddingTop > 0 && (
                    <tr aria-hidden style={{ height: paddingTop }}>
                      <td colSpan={8} />
                    </tr>
                  )}
                  {virtualRows.map((virtualRow) => {
                    const frame = sortedData[virtualRow.index];
                    return (
                      <TableRow
                        key={frame.id}
                        onClick={() => onRowClick?.(frame)}
                        className={cn(
                          "cursor-default font-mono text-xs",
                          SEVERITY_ROW_ACCENT[frame.severity],
                          onRowClick && "cursor-pointer hover:bg-muted/50"
                        )}
                        style={{ height: rowHeight }}
                      >
                        <TableCell className="w-[140px] text-muted-foreground">
                          {formatTimestamp(frame.timestamp)}
                        </TableCell>
                        <TableCell className="w-[100px] font-medium text-foreground">
                          {frame.canId}
                        </TableCell>
                        <TableCell className="w-[60px] text-muted-foreground">
                          {frame.dlc}
                        </TableCell>
                        <TableCell className="text-foreground">
                          {frame.data}
                        </TableCell>
                        <TableCell className="hidden w-[140px] text-muted-foreground md:table-cell">
                          {frame.sourceEcu}
                        </TableCell>
                        <TableCell className="hidden text-muted-foreground lg:table-cell">
                          {frame.attackType ?? "—"}
                        </TableCell>
                        <TableCell className="w-[110px]">
                          <Badge
                            variant="outline"
                            className={cn(
                              "rounded-full px-2 py-0 text-[10px] font-medium uppercase tracking-wide",
                              SEVERITY_STYLES[frame.severity]
                            )}
                          >
                            {frame.severity}
                          </Badge>
                        </TableCell>
                        <TableCell className="hidden w-[80px] text-muted-foreground sm:table-cell">
                          {(frame.confidence * 100).toFixed(0)}%
                        </TableCell>
                      </TableRow>
                    );
                  })}
                  {paddingBottom > 0 && (
                    <tr aria-hidden style={{ height: paddingBottom }}>
                      <td colSpan={8} />
                    </tr>
                  )}
                </>
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}