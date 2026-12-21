"use client";
import { useState, useCallback, useEffect } from "react";
import { motion } from "framer-motion";
import { Users, Search, UserPlus, Mail, Badge, Clock, RefreshCw, Eye, X } from "lucide-react";
import { StaggerParent, StaggerChild, CountUp } from "@/components/ui/ScrollReveal";
import ToastContainer, { ToastMessage } from "@/components/ui/toast";
import { employeeRecordApi, type EmployeeRecord } from "@/lib/api-client";
import { useRouter } from "next/navigation";

export default function HROfficersPage() {
  const router = useRouter();
  const [officers, setOfficers] = useState<EmployeeRecord[]>([]);
  const [loading, setLoading]   = useState(true);
  const [search, setSearch]     = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("All");
  const [viewItem, setViewItem] = useState<EmployeeRecord | null>(null);
  const [toasts, setToasts]     = useState<ToastMessage[]>([]);

  const addToast = useCallback((type: ToastMessage["type"], message: string) =>
    setToasts(t => [...t, { id:`${Date.now()}-${Math.random()}`, type, message }]), []);
  const removeToast = useCallback((id: string) =>
    setToasts(t => t.filter(x => x.id !== id)), []);

  const fetchOfficers = useCallback(async () => {
    setLoading(true);
    try {
      const data = await employeeRecordApi.getAll();
      setOfficers(data);
    } catch {
      setOfficers([]);
      addToast("error","Unable to load staff records. Please try again.");
    } finally { setLoading(false); }
  }, [addToast]);

  useEffect(() => {
    let active = true;
    employeeRecordApi.getAll()
      .then((data) => {
        if (active) setOfficers(data);
      })
      .catch(() => {
        if (active) {
          setOfficers([]);
          addToast("error", "Unable to load staff records. Please try again.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [addToast]);

  const approvedOfficers = officers.filter(
    (o) => o.employmentStatus !== "PENDING_APPROVAL" && o.employmentStatus !== "REJECTED"
  );

  const filtered = approvedOfficers.filter(o => {
    const q = search.toLowerCase();
    return (!q || o.fullName.toLowerCase().includes(q) || o.badgeNumber.toLowerCase().includes(q)) &&
           (departmentFilter === "All" || o.department === departmentFilter);
  });

  return (
    <>
      <div className="space-y-6">
        <div className="flex flex-col items-stretch justify-between gap-3 sm:flex-row sm:items-start">
          <div>
            <h2 className="text-xl font-bold text-[var(--navy)]">Officer Directory</h2>
            <p className="text-sm text-[var(--slate)]">Manage personnel records.</p>
          </div>
          <div className="flex items-center gap-2 sm:justify-end">
            <button type="button" aria-label="Refresh officers" title="Refresh officers" onClick={() => { void fetchOfficers(); }} className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--border)] text-[var(--slate)] hover:bg-[var(--surface2)] transition-colors"><RefreshCw size={15}/></button>
            <button type="button" onClick={() => router.push("/hr/register")} className="btn-primary min-h-11 flex-1 sm:flex-none"><UserPlus size={16}/> Add Officer</button>
          </div>
        </div>

        <StaggerParent className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label:"Total",      value:approvedOfficers.length,                                        icon:Users },
            { label:"Active",     value:approvedOfficers.filter(o=>o.employmentStatus==="ACTIVE").length, icon:Badge },
            { label:"CID Staff",  value:approvedOfficers.filter(o=>o.department==="CID").length,          icon:Users },
            { label:"On Leave",   value:approvedOfficers.filter(o=>o.employmentStatus==="ON_LEAVE").length, icon:Clock },
          ].map(s => (
            <StaggerChild key={s.label}>
              <motion.div whileHover={{y:-4}} className="card p-5">
                <div className="flex items-center justify-between">
                  <div><p className="text-xs text-[var(--slate)] uppercase tracking-wide mb-1">{s.label}</p>
                    <p className="text-3xl font-extrabold text-[var(--navy)]"><CountUp to={s.value}/></p></div>
                  <s.icon size={24} className="text-[var(--green)]"/>
                </div>
              </motion.div>
            </StaggerChild>
          ))}
        </StaggerParent>

        <div className="card p-4 sm:p-5">
          <div className="flex flex-col md:flex-row gap-3">
            <div className="relative flex-1"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]"/>
              <input aria-label="Search staff directory" type="search" placeholder="Search by name or badge…" value={search}
                onChange={e => setSearch(e.target.value)} className="input pl-9 w-full text-sm"/>
            </div>
            <select aria-label="Filter by department" value={departmentFilter} onChange={e => setDepartmentFilter(e.target.value)} className="input min-w-0 text-sm md:w-56">
              <option value="All">All Departments</option>
              <option value="CID">CID</option><option value="Preventive">Preventive</option>
              <option value="Traffic">Traffic</option><option value="HR">HR</option>
              <option value="Admin">Admin</option>
            </select>
          </div>
        </div>

        <div className="card overflow-hidden">
          <div className="overflow-x-auto p-3 sm:p-0">
            <table className="responsive-data-table w-full text-sm">
              <thead className="bg-[var(--surface2)] border-b-2 border-[var(--border)]">
                <tr>{["Badge","Name / Contact","Rank","Department","Status","Actions"].map(h=>(
                  <th key={h} className="px-5 py-3 text-left text-xs font-bold text-[var(--slate)] uppercase tracking-wider whitespace-nowrap">{h}</th>
                ))}</tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {loading ? (
                  <tr><td colSpan={6} className="px-5 py-10 text-center text-[var(--muted)] text-sm">Loading officers…</td></tr>
                ) : filtered.length === 0 ? (
                  <tr><td colSpan={6} className="px-5 py-10 text-center text-[var(--muted)] text-sm">No staff records found.</td></tr>
                ) : filtered.map((o,idx) => (
                  <motion.tr key={o.id} className="responsive-data-row" initial={{opacity:0,x:-20}} animate={{opacity:1,x:0}} transition={{delay:idx*0.05}} whileHover={{backgroundColor:"var(--surface2)"}}>
                    <td data-label="Badge" className="px-5 py-4 text-sm font-mono font-semibold text-[var(--navy)]">{o.badgeNumber}</td>
                    <td data-label="Name / Contact" className="px-5 py-4">
                      <p className="text-sm font-semibold text-[var(--navy)]">{o.fullName}</p>
                      <p className="text-xs text-[var(--slate)] flex items-center gap-1 mt-0.5"><Mail size={11}/>{o.email}</p>
                    </td>
                    <td data-label="Rank" className="px-5 py-4 text-sm text-[var(--charcoal)]">{o.rank}</td>
                    <td data-label="Department" className="px-5 py-4"><span className="badge badge-blue text-[11px]">{o.department}</span></td>
                    <td data-label="Status" className="px-5 py-4"><span className={`badge ${o.employmentStatus==="ACTIVE"?"badge-green":"badge-yellow"}`}>{o.employmentStatus.replace(/_/g," ")}</span></td>
                    <td data-label="Actions" className="px-5 py-4">
                      <button type="button" aria-label={`View ${o.fullName}`} onClick={() => setViewItem(o)} className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-[var(--slate)] hover:text-[var(--green)] hover:bg-green-50 transition-colors"><Eye size={15}/></button>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {viewItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setViewItem(null)}/>
          <motion.div initial={{opacity:0,scale:.96}} animate={{opacity:1,scale:1}}
            className="relative bg-[var(--card-bg)] rounded-2xl shadow-2xl w-full max-w-sm p-5 z-10" role="dialog">
            <button onClick={() => setViewItem(null)} className="absolute top-3 right-3 text-[var(--muted)] hover:text-[var(--navy)]"><X size={16}/></button>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-xl bg-[var(--green-light)] flex items-center justify-center"><Users size={20} className="text-[var(--green)]"/></div>
              <div><p className="font-bold text-[var(--navy)]">{viewItem.fullName}</p><span className="badge badge-blue text-[11px]">{viewItem.department}</span></div>
            </div>
            <div className="space-y-2">
              {[["Badge",viewItem.badgeNumber],["Rank",viewItem.rank],["Email",viewItem.email || "—"],["Status",viewItem.employmentStatus.replace(/_/g," ")]].map(([l,v])=>(
                <div key={l} className="flex justify-between bg-[var(--surface2)] rounded-xl px-3 py-2">
                  <span className="text-[var(--muted)] text-xs">{l}</span>
                  <span className="min-w-0 break-all text-right font-semibold text-[var(--navy)] text-xs">{v}</span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      )}
      <ToastContainer toasts={toasts} onRemove={removeToast}/>
    </>
  );
}
