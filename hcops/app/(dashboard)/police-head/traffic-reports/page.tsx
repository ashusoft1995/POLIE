"use client";

import { useCallback, useEffect, useState } from "react";
import { Car, RefreshCw } from "lucide-react";
import { employeeApi, trafficApi } from "@/lib/api-client";

interface TrafficReport {
  id: number;
  reportNumber: string;
  incidentType: string;
  location: string;
  incidentDate: string;
  description: string;
  status: string;
  vehiclePlateNumber?: string;
  vehicleType?: string;
  vehicleColor?: string;
  driverDescription?: string;
  injuredCount?: number;
  fatalitiesCount?: number;
  policeNotified?: boolean;
  assignedOfficer?: { id: number; fullName?: string } | null;
}

interface TrafficOfficer {
  id: number;
  fullName?: string;
  username?: string;
  enabled?: boolean;
}

export default function PoliceHeadTrafficReportsPage() {
  const [reports, setReports] = useState<TrafficReport[]>([]);
  const [officers, setOfficers] = useState<TrafficOfficer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState<number | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const [reportData, officerData] = await Promise.all([
        trafficApi.getAll() as Promise<TrafficReport[]>,
        employeeApi.getByRole("TRAFFIC") as Promise<TrafficOfficer[]>,
      ]);
      setReports(reportData);
      setOfficers(officerData.filter((officer) => officer.enabled !== false));
      setError("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not load traffic reports or officers.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void Promise.resolve().then(refresh); }, [refresh]);

  async function assign(report: TrafficReport, officerId: string) {
    if (!officerId) return;
    setBusyId(report.id);
    try {
      const updated = await trafficApi.assign(report.id, Number(officerId)) as TrafficReport;
      setReports((items) => items.map((item) => item.id === updated.id ? updated : item));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not assign the traffic report.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <section className="space-y-5">
      <header className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-[var(--navy)]">Traffic Reports</h2>
          <p className="text-sm text-[var(--slate)]">Review citizen traffic reports and assign a Traffic Officer.</p>
        </div>
        <button type="button" onClick={() => void refresh()} aria-label="Refresh traffic reports" className="rounded-xl border border-[var(--border)] p-2">
          <RefreshCw size={16} />
        </button>
      </header>
      {error && <p role="alert" className="card p-4 text-sm text-red-600">{error}</p>}
      {loading ? <div className="card p-8 text-center">Loading traffic reports…</div> : reports.length === 0 ? (
        <div className="card p-8 text-center text-sm text-[var(--muted)]">No traffic reports have been submitted.</div>
      ) : (
        <div className="grid gap-3">
          {reports.map((report) => (
            <article key={report.id} className="card space-y-3 p-4">
              <div className="flex items-start gap-3">
                <Car size={20} className="mt-1 text-[var(--green)]" />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-semibold text-[var(--navy)]">{report.incidentType} · {report.location}</h3>
                    <span className="badge badge-blue">{report.status.replace(/_/g, " ")}</span>
                  </div>
                  <p className="text-xs text-[var(--muted)]">{report.reportNumber} · {report.incidentDate?.split("T")[0] ?? "—"}</p>
                  <p className="mt-2 text-sm text-[var(--slate)]">{report.description}</p>
                  <div className="mt-3 grid gap-2 text-xs text-[var(--slate)] sm:grid-cols-2">
                    <p>Vehicle: {[report.vehicleColor, report.vehicleType, report.vehiclePlateNumber].filter(Boolean).join(" · ") || "Not provided"}</p>
                    <p>Injured: {report.injuredCount ?? 0} · Fatalities: {report.fatalitiesCount ?? 0} · Police notified: {report.policeNotified ? "Yes" : "No"}</p>
                    {report.driverDescription && <p className="sm:col-span-2">Driver description: {report.driverDescription}</p>}
                  </div>
                </div>
              </div>
              <label className="block text-xs font-semibold text-[var(--slate)]">
                Assigned Traffic Officer
                <select
                  value={report.assignedOfficer?.id ?? ""}
                  disabled={busyId === report.id}
                  onChange={(event) => void assign(report, event.target.value)}
                  className="input mt-1 w-full"
                >
                  <option value="">Select Traffic Officer…</option>
                  {officers.map((officer) => (
                    <option key={officer.id} value={officer.id}>{officer.fullName ?? officer.username ?? `Officer ${officer.id}`}</option>
                  ))}
                </select>
              </label>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
