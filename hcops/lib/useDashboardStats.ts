"use client";
import { useState, useEffect } from "react";
import {
  casesApi, crimeReportApi, employeeRecordApi,
  leaveApi, trafficApi, missingPersonApi, nominationApi,
} from "@/lib/api-client";

export interface DashboardStats {
  totalCases:        number;
  openCases:         number;
  pendingCourt:      number;
  pendingClosure:    number;
  closedCases:       number;
  pendingReports:    number;
  crimeAwaitingAssignment: number;
  missingAwaitingAssignment: number;
  nominationsAwaitingHead: number;
  urgentReports:     number;
  totalEmployees:    number;
  activeEmployees:   number;
  pendingLeave:      number;
  totalTraffic:      number;
  pendingTraffic:    number;
  totalMissing:      number;
  activeMissing:     number;
  loading:           boolean;
  unavailableSources: string[];
}

const DEFAULT: DashboardStats = {
  totalCases:0, openCases:0, pendingCourt:0, pendingClosure:0, closedCases:0,
  pendingReports:0, crimeAwaitingAssignment:0, missingAwaitingAssignment:0,
  nominationsAwaitingHead:0, urgentReports:0,
  totalEmployees:0, activeEmployees:0, pendingLeave:0,
  totalTraffic:0, pendingTraffic:0,
  totalMissing:0, activeMissing:0,
  loading:true,
  unavailableSources:[],
};

export function useDashboardStats(refreshIntervalMs = 0): DashboardStats {
  const [stats, setStats] = useState<DashboardStats>(DEFAULT);

  useEffect(() => {
    let alive = true;
    async function load() {
      const s = { ...DEFAULT, loading: false };
      const [cases, reports, employees, leaves, traffic, missing, nominations] = await Promise.allSettled([
        casesApi.getAll(),
        crimeReportApi.getAll(),
        employeeRecordApi.getAll(),
        leaveApi.getAll(),
        trafficApi.getAll(),
        missingPersonApi.getAll(),
        nominationApi.getAll(),
      ]);

      if (cases.status === "fulfilled") {
        const c = cases.value as Record<string, unknown>[];
        s.totalCases   = c.length;
        s.openCases    = c.filter(x => x.status === "OPEN" || x.status === "UNDER_INVESTIGATION").length;
        s.pendingCourt = c.filter(x => x.status === "PENDING_COURT").length;
        s.pendingClosure = c.filter(x => x.status === "PENDING_CLOSURE_REVIEW").length;
        s.closedCases  = c.filter(x => x.status === "CLOSED_SOLVED" || x.status === "CLOSED_UNSOLVED").length;
      }
      if (reports.status === "fulfilled") {
        const r = reports.value as Record<string, unknown>[];
        s.pendingReports = r.filter(x => x.status === "PENDING").length;
        s.crimeAwaitingAssignment = r.filter(x => x.status === "UNDER_REVIEW").length;
        s.urgentReports  = r.filter(x => x.isUrgent === true).length;
      }
      if (employees.status === "fulfilled") {
        const e = employees.value.filter(
          x => x.employmentStatus !== "PENDING_APPROVAL" && x.employmentStatus !== "REJECTED"
        );
        s.totalEmployees  = e.length;
        s.activeEmployees = e.filter(x => x.employmentStatus === "ACTIVE").length;
      }
      if (leaves.status === "fulfilled") {
        const l = leaves.value;
        s.pendingLeave = l.filter(x => x.status === "PENDING").length;
      }
      if (traffic.status === "fulfilled") {
        const t = traffic.value as Record<string, unknown>[];
        s.totalTraffic   = t.length;
        s.pendingTraffic = t.filter(x => x.status === "PENDING").length;
      }
      if (missing.status === "fulfilled") {
        const m = missing.value as Record<string, unknown>[];
        s.totalMissing  = m.length;
        s.activeMissing = m.filter(x => x.status === "ACTIVE").length;
        s.missingAwaitingAssignment = m.filter(x => x.status === "REVIEWED").length;
      }
      if (nominations.status === "fulfilled") {
        s.nominationsAwaitingHead = nominations.value.filter(x => x.status === "UNDER_REVIEW").length;
      }
      s.unavailableSources = [
        cases.status === "rejected" && "cases",
        reports.status === "rejected" && "crime reports",
        employees.status === "rejected" && "employees",
        leaves.status === "rejected" && "leave requests",
        traffic.status === "rejected" && "traffic reports",
        missing.status === "rejected" && "missing-person reports",
        nominations.status === "rejected" && "nominations",
      ].filter((source): source is string => Boolean(source));
      if (alive) setStats(s);
    }
    void load();
    const refreshInterval = refreshIntervalMs > 0
      ? window.setInterval(() => { void load(); }, refreshIntervalMs)
      : undefined;
    return () => {
      alive = false;
      if (refreshInterval !== undefined) window.clearInterval(refreshInterval);
    };
  }, [refreshIntervalMs]);

  return stats;
}
