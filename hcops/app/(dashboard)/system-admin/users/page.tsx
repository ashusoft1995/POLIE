"use client";
import { useState, useCallback, useEffect } from "react";
import { motion } from "framer-motion";
import { Users, UserPlus, Search, Shield, Lock, Mail, Eye, EyeOff, X, RefreshCw, CheckCircle2, Pencil, Trash2 } from "lucide-react";
import { StaggerParent, StaggerChild, CountUp } from "@/components/ui/ScrollReveal";
import Modal from "@/components/ui/modal";
import { Form, FormGroup, FormInput, FormSelect, FormButton } from "@/components/forms";
import { useFormValidation } from "@/lib/hooks/useFormValidation";
import { useToast } from "@/lib/hooks/useToast";
import ToastContainer from "@/components/ui/toast";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import {
  validateName,
  validateEmail,
  validateMinLength,
  validateRequired,
} from "@/lib/formValidators";
import { employeeApi } from "@/lib/api-client";

const ROLES = ["POLICE_HEAD", "DETECTIVE", "PREVENTIVE", "TRAFFIC", "HR", "SYSTEM_ADMIN"];

const emptyAddForm = { name: "", email: "", role: "", badge: "", rank: "", password: "" };
type AddFormData = typeof emptyAddForm;

const emptyResetForm = { password: "" };
type ResetFormData = typeof emptyResetForm;

const addValidationRules = {
  name: [validateRequired, validateName],
  email: [validateRequired, validateEmail],
  role: [validateRequired],
  badge: [validateRequired, validateMinLength(3)],
  rank: [],
  password: [validateRequired, validateMinLength(8)],
};

const resetValidationRules = {
  password: [validateRequired, validateMinLength(8)],
};

export default function SystemAdminUsersPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("All");
  const [addOpen, setAddOpen] = useState(false);
  const [editUser, setEditUser] = useState<any | null>(null);
  const [resetOpen, setResetOpen] = useState(false);
  const [resetUser, setResetUser] = useState<any | null>(null);
  const [toArchiveUser, setToArchiveUser] = useState<any | null>(null);
  const [showPw, setShowPw] = useState(false);

  const { values: addForm, setFieldValue: setAddFieldValue, errors: addErrors, touched: addTouched, setFieldTouched: setAddFieldTouched } =
    useFormValidation<AddFormData>(emptyAddForm, addValidationRules);

  const { values: resetForm, setFieldValue: setResetFieldValue, errors: resetErrors, touched: resetTouched, setFieldTouched: setResetFieldTouched } =
    useFormValidation<ResetFormData>(emptyResetForm, resetValidationRules);

  const [submitting, setSubmitting] = useState(false);
  const { toasts, addToast, removeToast } = useToast();

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const data = await employeeApi.getAll();
      setUsers(data);
    } catch (error) {
      setUsers([]);
      addToast(error instanceof Error ? error.message : "Could not load user accounts.", "error");
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  async function handleAddUser(e: React.FormEvent) {
    e.preventDefault();
    if (Object.keys(addErrors).length > 0) {
      addToast("Please fix validation errors before submitting.", "error");
      return;
    }

    setSubmitting(true);
    try {
      await employeeApi.register({
        username: addForm.email,
        email: addForm.email,
        password: addForm.password,
        fullName: addForm.name,
        role: addForm.role,
        badge: addForm.badge,
        rank: addForm.rank,
      });
      addToast(`Account for ${addForm.name} created successfully.`, "success");
      await fetchUsers();
      setAddOpen(false);
      Object.keys(emptyAddForm).forEach((key) => setAddFieldValue(key as keyof AddFormData, ""));
    } catch (err: any) {
      addToast(err?.message || "Failed to create account.", "error");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleEditSave() {
    if (!editUser) return;

    setSubmitting(true);
    try {
      await employeeApi.update(editUser.id, {
        fullName: editUser.fullName,
        role: editUser.role,
        badge: editUser.badge || editUser.badgeNumber,
        rank: editUser.rank,
        email: editUser.email,
      });
      addToast("User account updated successfully.", "success");
      await fetchUsers();
      setEditUser(null);
    } catch {
      addToast("Could not update this account. No changes were saved.", "error");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleResetPassword(e: React.FormEvent) {
    e.preventDefault();
    if (!resetUser || Object.keys(resetErrors).length > 0) {
      addToast("Please enter a valid password (8+ characters).", "error");
      return;
    }

    setSubmitting(true);
    try {
      await employeeApi.update(resetUser.id, { password: resetForm.password });
      addToast(`Password for ${resetUser.fullName} reset successfully.`, "success");
    } catch (error) {
      addToast(error instanceof Error ? error.message : "Could not reset this account password.", "error");
      setSubmitting(false);
      return;
    } finally {
      setSubmitting(false);
    }

    setResetOpen(false);
    setResetUser(null);
    Object.keys(emptyResetForm).forEach((key) => setResetFieldValue(key as keyof ResetFormData, ""));
    setShowPw(false);
  }

  async function handleToggleStatus(user: any) {
    try {
      await employeeApi.toggleStatus(user.id);
      await fetchUsers();
      addToast(`Account ${user.enabled === false ? "enabled" : "disabled"} successfully.`, "success");
    } catch (error) {
      addToast(error instanceof Error ? error.message : "Could not change this account status.", "error");
    }
  }

  async function handleArchiveUser() {
    if (!toArchiveUser) return;
    setSubmitting(true);
    try {
      await employeeApi.delete(toArchiveUser.id);
      setUsers((current) => current.filter((user) => user.id !== toArchiveUser.id));
      addToast(`Account for ${toArchiveUser.fullName} archived. Restore it from Activity Logs if needed.`, "success");
      setToArchiveUser(null);
    } catch (error) {
      addToast(error instanceof Error ? error.message : "Could not archive this account.", "error");
    } finally {
      setSubmitting(false);
    }
  }

  function handleOpenAddModal() {
    Object.keys(emptyAddForm).forEach((key) => setAddFieldValue(key as keyof AddFormData, ""));
    setAddOpen(true);
  }

  function handleOpenResetModal(user: any) {
    setResetUser(user);
    setResetFieldValue("password", "");
    setShowPw(false);
    setResetOpen(true);
  }

  const filtered = users.filter((u) => {
    const q = search.trim().toLowerCase();
    return (
      (!q ||
        u.fullName?.toLowerCase().includes(q) ||
        u.email?.toLowerCase().includes(q) ||
        u.badge?.toLowerCase().includes(q) ||
        u.badgeNumber?.toLowerCase().includes(q) ||
        u.rank?.toLowerCase().includes(q)) &&
      (roleFilter === "All" || u.role === roleFilter)
    );
  });

  const userStats = {
    total: users.length,
    admins: users.filter((u) => u.role === "SYSTEM_ADMIN" || u.role === "POLICE_HEAD")
      .length,
    detectives: users.filter((u) => u.role === "DETECTIVE").length,
    officers: users.filter((u) => u.role === "PREVENTIVE" || u.role === "TRAFFIC")
      .length,
  };

  return (
    <>
      <div className="space-y-5">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h2 className="text-xl font-bold text-[var(--navy)]">User Management</h2>
            <p className="text-sm text-[var(--slate)] mt-0.5">Manage system access and user accounts.</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={fetchUsers}
              disabled={loading}
              aria-label="Refresh user accounts"
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-[var(--border)] text-[var(--slate)] transition-colors hover:bg-[var(--surface2)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--green)] disabled:opacity-50"
            >
              <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
            </button>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              onClick={handleOpenAddModal}
              className="btn-primary"
            >
              <UserPlus size={15} /> Add User
            </motion.button>
          </div>
        </div>

        <StaggerParent className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: "Total", value: userStats.total, icon: Users },
            { label: "Admins", value: userStats.admins, icon: Shield },
            { label: "Detectives", value: userStats.detectives, icon: Users },
            { label: "Officers", value: userStats.officers, icon: Users },
          ].map((s) => (
            <StaggerChild key={s.label}>
              <motion.div whileHover={{ y: -3 }} className="card p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-[var(--slate)] uppercase tracking-wide mb-1">
                      {s.label}
                    </p>
                    <p className="text-3xl font-extrabold text-[var(--navy)]">
                      <CountUp to={s.value} />
                    </p>
                  </div>
                  <s.icon size={22} className="text-[var(--green)]" />
                </div>
              </motion.div>
            </StaggerChild>
          ))}
        </StaggerParent>

        <div className="card flex flex-col gap-3 p-4 sm:flex-row">
          <div className="relative flex-1 min-w-[180px]">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]" />
            <input
              type="search"
              aria-label="Search users by name, email, badge, or rank"
              placeholder="Search name, email, badge, or rank…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input min-h-11 w-full pl-9 text-sm"
            />
          </div>
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="input text-sm"
            aria-label="Filter users by role"
          >
            <option value="All">All Roles</option>
            {ROLES.map((r) => (
              <option key={r} value={r}>
                {r.replace(/_/g, " ")}
              </option>
            ))}
          </select>
        </div>

        <p className="px-1 text-xs text-[var(--slate)]" aria-live="polite">
          {loading
            ? "Loading accounts…"
            : `Showing ${filtered.length} of ${users.length} account${users.length === 1 ? "" : "s"}`}
          {roleFilter !== "All" && ` · ${roleFilter.replace(/_/g, " ")}`}
          {search.trim() && ` · Search: “${search.trim()}”`}
        </p>

        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="responsive-data-table w-full text-sm">
              <thead>
                <tr className="bg-[var(--surface2)] border-b border-[var(--border)]">
                  {["Name", "Email", "Role", "Badge", "Rank", "Status", "Actions"].map((h) => (
                    <th
                      key={h}
                      className="px-4 py-3 text-left text-xs font-bold text-[var(--slate)] uppercase tracking-wide whitespace-nowrap"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-10 text-center text-[var(--muted)] text-sm">
                      Loading users…
                    </td>
                  </tr>
                ) : filtered.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-10 text-center text-sm text-[var(--muted)]">
                      {users.length === 0 ? "No user accounts found." : "No accounts match your search or role filter."}
                    </td>
                  </tr>
                ) : (
                  filtered.map((u) => (
                    <tr key={u.id} className="responsive-data-row hover:bg-[var(--surface2)] transition-colors">
                      <td data-label="Name" className="px-4 py-3 font-semibold text-[var(--navy)]">
                        {u.fullName}
                      </td>
                      <td data-label="Email" className="px-4 py-3 text-[var(--charcoal)]">
                        <span className="flex items-center gap-1">
                          <Mail size={12} className="text-[var(--muted)]" />
                          {u.email}
                        </span>
                      </td>
                      <td data-label="Role" className="px-4 py-3">
                        <span className="badge badge-blue text-[11px]">{u.role}</span>
                      </td>
                      <td data-label="Badge" className="px-4 py-3 font-mono text-xs text-[var(--slate)]">
                        {u.badge || u.badgeNumber || "—"}
                      </td>
                      <td data-label="Rank" className="px-4 py-3 text-[var(--charcoal)]">
                        {u.rank || "—"}
                      </td>
                      <td data-label="Status" className="px-4 py-3">
                        <span className={`badge ${!u.accountActivated ? "badge-yellow" : u.enabled !== false ? "badge-green" : "badge-yellow"} text-[11px]`}>
                          {!u.accountActivated ? "Activation pending" : u.enabled !== false ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td data-label="Actions" className="px-4 py-3">
                        <div className="flex flex-wrap items-center justify-end gap-1 sm:justify-start">
                          <button
                            onClick={() => setEditUser({ ...u })}
                            aria-label={`Edit ${u.fullName}`}
                            title="Edit account"
                            className="inline-flex min-h-10 items-center justify-center gap-1 rounded-lg px-2 text-xs font-medium text-[var(--slate)] transition-colors hover:bg-blue-50 hover:text-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                          >
                            <Pencil size={14} /><span>Edit</span>
                          </button>
                          <button
                            onClick={() => handleOpenResetModal(u)}
                            aria-label={`Reset password for ${u.fullName}`}
                            title="Reset password"
                            className="inline-flex min-h-10 items-center justify-center gap-1 rounded-lg px-2 text-xs font-medium text-[var(--slate)] transition-colors hover:bg-red-50 hover:text-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                          >
                            <Lock size={14} /><span>Reset</span>
                          </button>
                          <button
                            onClick={() => void handleToggleStatus(u)}
                            disabled={!u.accountActivated}
                            aria-label={!u.accountActivated ? `Account status for ${u.fullName}: activation pending` : `${u.enabled === false ? "Enable" : "Disable"} account for ${u.fullName}`}
                            title={!u.accountActivated ? "Waiting for officer activation" : u.enabled === false ? "Enable account" : "Disable account"}
                            className="inline-flex min-h-10 items-center justify-center gap-1 rounded-lg px-2 text-xs font-medium text-[var(--slate)] transition-colors hover:bg-amber-50 hover:text-amber-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            {u.enabled === false ? <CheckCircle2 size={14} /> : <X size={14} />}
                            <span>{!u.accountActivated ? "Pending" : u.enabled === false ? "Enable" : "Disable"}</span>
                          </button>
                          <button
                            onClick={() => setToArchiveUser(u)}
                            aria-label={`Archive account for ${u.fullName}`}
                            title="Archive account"
                            className="inline-flex min-h-10 items-center justify-center gap-1 rounded-lg px-2 text-xs font-medium text-red-600 transition-colors hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                          >
                            <Trash2 size={14} /><span>Delete</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Add User Modal */}
      <Modal isOpen={addOpen} onClose={() => setAddOpen(false)} title="Add User Account" size="sm" accent="blue">
        <Form onSubmit={handleAddUser} className="!p-0 space-y-4">
            <FormGroup title="User Information">
              <FormInput
                id="name"
                label="Full Name"
                placeholder="Officer full name"
                type="text"
                required
                value={addForm.name}
                onChange={(e) => setAddFieldValue("name", e.target.value)}
                onBlur={() => setAddFieldTouched("name")}
                error={addTouched.name ? addErrors.name : undefined}
              />
              <FormInput
                id="email"
                label="Email"
                placeholder="officer@hpd.gov.et"
                type="email"
                required
                value={addForm.email}
                onChange={(e) => setAddFieldValue("email", e.target.value)}
                onBlur={() => setAddFieldTouched("email")}
                error={addTouched.email ? addErrors.email : undefined}
              />
              <div className="grid grid-cols-2 gap-3">
                <FormSelect
                  id="role"
                  label="Role"
                  required
                  value={addForm.role}
                  onChange={(e) => setAddFieldValue("role", e.target.value)}
                  onBlur={() => setAddFieldTouched("role")}
                  error={addTouched.role ? addErrors.role : undefined}
                >
                  <option value="">Select…</option>
                  {ROLES.map((r) => (
                    <option key={r} value={r}>
                      {r.replace(/_/g, " ")}
                    </option>
                  ))}
                </FormSelect>
                <FormInput
                  id="badge"
                  label="Badge No."
                  placeholder="ADM-001"
                  type="text"
                  required
                  value={addForm.badge}
                  onChange={(e) => setAddFieldValue("badge", e.target.value)}
                  onBlur={() => setAddFieldTouched("badge")}
                  error={addTouched.badge ? addErrors.badge : undefined}
                  hint="Min 3 chars"
                />
              </div>
              <FormInput
                id="rank"
                label="Rank"
                placeholder="Officer rank"
                type="text"
                value={addForm.rank}
                onChange={(e) => setAddFieldValue("rank", e.target.value)}
                onBlur={() => setAddFieldTouched("rank")}
                error={addTouched.rank ? addErrors.rank : undefined}
              />
            </FormGroup>

            <FormGroup title="Security">
              <div>
                <label className="text-[11px] font-semibold text-[var(--slate)] uppercase tracking-wide flex items-center gap-1 mb-1">
                  Initial Password <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type={showPw ? "text" : "password"}
                    value={addForm.password}
                    onChange={(e) => setAddFieldValue("password", e.target.value)}
                    onBlur={() => setAddFieldTouched("password")}
                    className={`input text-sm pr-10 w-full ${addTouched.password && addErrors.password ? "border-red-400" : ""}`}
                    placeholder="Min 8 characters"
                    autoComplete="new-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw((s) => !s)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--muted)]"
                  >
                    {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
                {addTouched.password && addErrors.password && (
                  <p className="text-[11px] text-red-500 mt-0.5">{addErrors.password}</p>
                )}
              </div>
            </FormGroup>

            <div className="flex gap-2 pt-2 border-t border-[var(--border)]">
              <button
                type="button"
                onClick={() => setAddOpen(false)}
                className="flex-1 px-4 py-2 rounded-xl border border-[var(--border)] text-sm font-medium text-[var(--slate)] hover:bg-[var(--surface2)] transition-colors"
              >
                Cancel
              </button>
              <FormButton
                type="submit"
                disabled={submitting}
                isLoading={submitting}
                icon={submitting ? undefined : <UserPlus size={14} />}
              >
                {submitting ? "Creating…" : "Create Account"}
              </FormButton>
            </div>
        </Form>
      </Modal>

      {/* Edit User Modal */}
      {editUser && (
        <Modal
          isOpen={!!editUser}
          onClose={() => setEditUser(null)}
          title="Edit User"
          size="xs"
          accent="blue"
        >
          <div className="space-y-4">
            <Form>
              <div>
                <label className="text-[11px] font-semibold text-[var(--slate)] uppercase tracking-wide block mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  value={editUser.fullName}
                  onChange={(e) =>
                    setEditUser((u: any) => ({ ...u, fullName: e.target.value }))
                  }
                  className="input text-sm w-full"
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-[var(--slate)] uppercase tracking-wide block mb-1">
                  Role
                </label>
                <select
                  value={editUser.role}
                  onChange={(e) =>
                    setEditUser((u: any) => ({ ...u, role: e.target.value }))
                  }
                  className="input text-sm w-full"
                >
                  {ROLES.map((r) => (
                    <option key={r} value={r}>
                      {r.replace(/_/g, " ")}
                    </option>
                  ))}
                </select>
              </div>
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-800">
                Role changes take effect on the user&apos;s next login.
              </div>

              <div className="flex gap-2 pt-2 border-t border-[var(--border)]">
                <button
                  onClick={() => setEditUser(null)}
                  className="flex-1 px-4 py-2 rounded-xl border border-[var(--border)] text-sm font-medium text-[var(--slate)] hover:bg-[var(--surface2)] transition-colors"
                >
                  Cancel
                </button>
                <FormButton
                  type="button"
                  onClick={handleEditSave}
                  disabled={submitting}
                  isLoading={submitting}
                  icon={<CheckCircle2 size={14} />}
                >
                  {submitting ? "Saving…" : "Save Changes"}
                </FormButton>
              </div>
            </Form>
          </div>
        </Modal>
      )}

      {/* Reset Password Modal */}
      <Modal
        isOpen={resetOpen}
        onClose={() => setResetOpen(false)}
        title="Reset Password"
        size="xs"
        accent="red"
      >
        <Form onSubmit={handleResetPassword} className="!p-0 space-y-4">
            <p className="text-sm text-[var(--charcoal)]">
              Set a new password for <strong>{resetUser?.fullName}</strong>.
            </p>

            <div>
              <label className="text-[11px] font-semibold text-[var(--slate)] uppercase tracking-wide flex items-center gap-1 mb-1">
                New Password <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  type={showPw ? "text" : "password"}
                  value={resetForm.password}
                  onChange={(e) => setResetFieldValue("password", e.target.value)}
                  onBlur={() => setResetFieldTouched("password")}
                  className={`input text-sm pr-10 w-full ${resetTouched.password && resetErrors.password ? "border-red-400" : ""}`}
                  placeholder="Min 8 characters"
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPw((s) => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--muted)]"
                >
                  {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
              {resetTouched.password && resetErrors.password && (
                <p className="text-[11px] text-red-500 mt-0.5">{resetErrors.password}</p>
              )}
            </div>

            <div className="flex gap-2 pt-2 border-t border-[var(--border)]">
              <button
                type="button"
                onClick={() => setResetOpen(false)}
                className="flex-1 px-4 py-2 rounded-xl border border-[var(--border)] text-sm font-medium text-[var(--slate)] hover:bg-[var(--surface2)] transition-colors"
              >
                Cancel
              </button>
              <FormButton
                type="submit"
                disabled={submitting}
                isLoading={submitting}
                icon={<Lock size={14} />}
                className="!bg-red-500 hover:!bg-red-600"
              >
                {submitting ? "Resetting…" : "Reset Password"}
              </FormButton>
            </div>
        </Form>
      </Modal>

      <ConfirmDialog
        open={Boolean(toArchiveUser)}
        title={`Archive ${toArchiveUser?.fullName ?? "this account"}?`}
        message="This removes the officer from active account lists and blocks sign-in. The account is retained so a System Admin can undo this action from Activity Logs."
        confirmLabel={submitting ? "Archiving…" : "Archive account"}
        onConfirm={() => void handleArchiveUser()}
        onCancel={() => { if (!submitting) setToArchiveUser(null); }}
      />

      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </>
  );
}
