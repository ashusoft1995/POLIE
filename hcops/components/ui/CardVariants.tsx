"use client";
import { motion } from "framer-motion";
import { LucideIcon } from "lucide-react";

const base = "rounded-2xl border border-[var(--border)] p-4";

export function StatCard({ label, value, icon: Icon }: { label: string; value: string | number; icon?: LucideIcon }) {
  return (
    <div className={`${base} bg-[var(--card-bg)]`}>
      {Icon && <Icon size={18} className="text-[var(--muted)] mb-2" />}
      <p className="text-2xl font-bold text-[var(--slate)]">{value}</p>
      <p className="text-xs text-[var(--slate)] mt-1">{label}</p>
    </div>
  );
}

export function KpiCard({ label, value, trend }: { label: string; value: string | number; trend?: string }) {
  return (
    <div className={`${base} bg-[var(--card-bg)]`}>
      <p className="text-xs text-[var(--slate)]">{label}</p>
      <p className="text-xl font-bold text-[var(--slate)] mt-1">{value}</p>
      {trend && <p className="text-xs text-green-600 mt-1">{trend}</p>}
    </div>
  );
}

export function GradientCard({ title, value }: { title: string; value: string | number }) {
  return (
    <div className={`${base} bg-gradient-to-br from-blue-500 to-indigo-600 text-white`}>
      <p className="text-xs opacity-80">{title}</p>
      <p className="text-2xl font-bold mt-1">{value}</p>
    </div>
  );
}

export function IconCard({ icon: Icon, label }: { icon: LucideIcon; label: string }) {
  return (
    <div className={`${base} bg-[var(--card-bg)] flex items-center gap-3`}>
      <div className="w-10 h-10 rounded-xl bg-[var(--surface2)] flex items-center justify-center"><Icon size={18} /></div>
      <p className="text-sm font-medium">{label}</p>
    </div>
  );
}

export function QuickActionCard({ label, onClick }: { label: string; onClick?: () => void }) {
  return (
    <motion.button whileHover={{ y: -2 }} onClick={onClick} className={`${base} bg-[var(--card-bg)] text-left w-full`}>
      <p className="text-sm font-semibold text-[var(--slate)]">{label}</p>
    </motion.button>
  );
}

export function AnalyticsCard({ title, value }: { title: string; value: string | number }) {
  return (
    <div className={`${base} bg-[var(--card-bg)]`}>
      <p className="text-xs text-[var(--muted)]">{title}</p>
      <p className="text-lg font-bold text-[var(--slate)] mt-1">{value}</p>
    </div>
  );
}

export function ProfileCard({ name, role }: { name: string; role: string }) {
  return (
    <div className={`${base} bg-[var(--card-bg)]`}>
      <p className="font-semibold text-[var(--slate)]">{name}</p>
      <p className="text-xs text-[var(--slate)]">{role}</p>
    </div>
  );
}

export function ActivityCard({ text, time }: { text: string; time: string }) {
  return (
    <div className={`${base} bg-[var(--card-bg)]`}>
      <p className="text-sm">{text}</p>
      <p className="text-xs text-[var(--muted)] mt-1">{time}</p>
    </div>
  );
}

export function StatusCard({ status, label }: { status: string; label: string }) {
  return (
    <div className={`${base} bg-[var(--card-bg)]`}>
      <span className="badge badge-blue text-[11px]">{status}</span>
      <p className="text-sm mt-2">{label}</p>
    </div>
  );
}

export function DepartmentCard({ name, count }: { name: string; count: number }) {
  return (
    <div className={`${base} bg-[var(--card-bg)]`}>
      <p className="font-semibold text-[var(--slate)]">{name}</p>
      <p className="text-xs text-[var(--slate)] mt-1">{count} members</p>
    </div>
  );
}

export function InfoCard({ title, body }: { title: string; body: string }) {
  return (
    <div className={`${base} bg-[var(--card-bg)]`}>
      <p className="font-semibold text-[var(--slate)] text-sm">{title}</p>
      <p className="text-xs text-[var(--slate)] mt-1">{body}</p>
    </div>
  );
}

export function NotificationCard({ message }: { message: string }) {
  return (
    <div className={`${base} bg-[var(--card-bg)] border-l-4 border-blue-500`}>
      <p className="text-sm">{message}</p>
    </div>
  );
}
