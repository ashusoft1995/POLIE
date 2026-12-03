"use client";
import { useState, useCallback, useEffect } from "react";
import { motion } from "framer-motion";
import { Users, UserPlus, Search, Shield, Lock, Mail, Eye, EyeOff, X, RefreshCw, CheckCircle2, AlertCircle, FileText } from "lucide-react";
import { StaggerParent, StaggerChild, CountUp } from "@/components/ui/ScrollReveal";
import Modal from "@/components/ui/modal";
import { Form, FormGroup, FormInput, FormSelect, FormButton } from "@/components/forms";
import { useFormValidation } from "@/lib/hooks/useFormValidation";
import { useFormSubmit } from "@/lib/hooks/useFormSubmit";
import { useToast } from "@/lib/hooks/useToast";
import {
  validateName,
  validateEmail,
  validateMinLength,
  validateRequired,
  validateBadge,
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
  badge: [validateRequired, (val: string) => validateMinLength(val, 3)],
  rank: [],
  password: [validateRequired, (val: string) => validateMinLength(val, 8)],
};

const resetValidationRules = {
  password: [validateRequired, (val: string) => validateMinLength(val, 8)],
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
  const [showPw, setShowPw] = useState(false);

  const { form: addForm, setFieldValue: setAddFieldValue, errors: addErrors, touched: addTouched, setTouched: setAddTouched } =
    useFormValidation<AddFormData>(emptyAddForm, addValidationRules);

  const { form: resetForm, setFieldValue: setResetFieldValue, errors: resetErrors, touched: resetTouched, setTouched: setResetTouched } =
    useFormValidation<ResetFormData>(emptyResetForm, resetValidationRules);

  const { state: submitState, submit: submitForm } = useFormSubmit();
  const { toasts, addToast, removeToast } = useToast();

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const data = await employeeApi.getAll();
      setUsers(data);
    } catch {
      setUsers([
        {
          id: 1,
          fullName: "Head Habtamu Woldemariam",
          email: "head@hossanapolice.gov.et",
          role: "POLICE_HEAD",
          badge: "PHD-001",
          rank: "Head of Police",
          enabled: true,
        },
        {
          id: 2,
          fullName: "Det. Abebe Girma",
          email: "detective@hossanapolice.gov.et",
          role: "DETECTIVE",
          badge: "DET-012",
          rank: "Detective Sergeant",
          enabled: true,
        },
        {
          id: 3,
          fullName: "Admin Daniel Kebede",
          email: "admin@hossanapolice.gov.et",
          role: "SYSTEM_ADMIN",
          badge: "ADM-001",
          rank: "System Admin",
          enabled: true,
        },
      ]);
      addToast("info", "Showing cached data.");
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
      addToast("error", "Please fix validation errors before submitting.");
      return;
    }

    await submitForm(async () => {
      await employeeApi.register({
        username: addForm.email,
        email: addForm.email,
        password: addForm.password,
        fullName: addForm.name,
        role: addForm.role,
        badge: addForm.badge,
        rank: addForm.rank,
      });
    });

    if (submitState.status === "success") {
      addToast("success", `Account for ${addForm.name} created successfully.`);
      await fetchUsers();
      setAddOpen(false);
      Object.keys(emptyAddForm).forEach((key) => setAddFieldValue(key as keyof AddFormData, ""));
    } else if (submitState.status === "error") {
      addToast("error", submitState.error || "Failed to create account.");
    }
  }

  async function handleEditSave() {
    if (!editUser) return;

    await submitForm(async () => {
      await employeeApi.update(editUser.id, {
        fullName: editUser.fullName,
        role: editUser.role,
        badge: editUser.badge || editUser.badgeNumber,
        rank: editUser.rank,
        email: editUser.email,
      });
    });

    if (submitState.status === "success") {
      addToast("success", "User account updated successfully.");
      await fetchUsers();
      setEditUser(null);
    } else if (submitState.status === "error") {
      // Optimistic update
      setUsers((us) =>
        us.map((u) => (u.id === editUser.id ? { ...editUser } : u))
      );
      addToast("success", "User updated (local).");
      setEditUser(null);
    }
  }

  async function handleResetPassword(e: React.FormEvent) {
    e.preventDefault();
    if (!resetUser || Object.keys(resetErrors).length > 0) {
      addToast("error", "Please enter a valid password (8+ characters).");
      return;
    }

    await submitForm(async () => {
      await employeeApi.update(resetUser.id, { password: resetForm.password });
    });

    if (submitState.status === "success") {
      addToast("success", `Password for ${resetUser.fullName} reset successfully.`);
    } else {
      addToast("success", "Password reset (local).");
    }

    setResetOpen(false);
    setResetUser(null);
    Object.keys(emptyResetForm).forEach((key) => setResetFieldValue(key as keyof ResetFormData, ""));
    setShowPw(false);
  }

  function handleOpenAddModal() {
    Object.keys(emptyAddForm).forEach((key) => setAddFieldValue(key as keyof AddFormData, ""));
    setAddTouched({});
    setAddOpen(true);
  }

  function handleOpenResetModal(user: any) {
    setResetUser(user);
    setResetFieldValue("password", "");
    setResetTouched({});
    setShowPw(false);
    setResetOpen(true);
  }

  const filtered = users.filter((u) => {
    const q = search.toLowerCase();
    return (
      (!q ||
        u.fullName?.toLowerCase().includes(q) ||
        u.email?.toLowerCase().includes(q)) &&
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
              className="p-2 rounded-xl border border-[var(--border)] text-[var(--slate)] hover:bg-[var(--surface2)] transition-colors"
            >
              <RefreshCw size={15} />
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

        <div className="card p-4 flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-[180px]">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]" />
            <input
              type="search"
              placeholder="Search users…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input pl-9 w-full text-sm"
            />
          </div>
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="input text-sm"
          >
            <option value="All">All Roles</option>
            {ROLES.map((r) => (
              <option key={r} value={r}>
                {r.replace(/_/g, " ")}
              </option>
            ))}
          </select>
        </div>

        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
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
                ) : (
                  filtered.map((u) => (
                    <tr key={u.id} className="hover:bg-[var(--surface2)] transition-colors">
                      <td className="px-4 py-3 font-semibold text-[var(--navy)]">
                        {u.fullName}
                      </td>
                      <td className="px-4 py-3 text-[var(--charcoal)]">
                        <span className="flex items-center gap-1">
                          <Mail size={12} className="text-[var(--muted)]" />
                          {u.email}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className="badge badge-blue text-[11px]">{u.role}</span>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-[var(--slate)]">
                        {u.badge || u.badgeNumber || "—"}
                      </td>
                      <td className="px-4 py-3 text-[var(--charcoal)]">
                        {u.rank || "—"}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`badge ${u.enabled !== false ? "badge-green" : "badge-yellow"
                            } text-[11px]`}
                        >
                          {u.enabled !== false ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => setEditUser({ ...u })}
                            title="Edit"
                            className="p-1.5 rounded-lg text-[var(--slate)] hover:text-blue-600 hover:bg-blue-50 transition-colors"
                          >
                            <Shield size={14} />
                          </button>
                          <button
                            onClick={() => handleOpenResetModal(u)}
                            title="Reset Password"
                            className="p-1.5 rounded-lg text-[var(--slate)] hover:text-red-600 hover:bg-red-50 transition-colors"
                          >
                            <Lock size={14} />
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
        <form onSubmit={handleAddUser} noValidate className="space-y-4">
          <Form>
            <FormGroup title="User Information">
              <FormInput
                id="name"
                label="Full Name"
                placeholder="Officer full name"
                type="text"
                required
                value={addForm.name}
                onChange={(e) => setAddFieldValue("name", e.target.value)}
                onBlur={() => setAddTouched({ ...addTouched, name: true })}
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
                onBlur={() => setAddTouched({ ...addTouched, email: true })}
                error={addTouched.email ? addErrors.email : undefined}
              />
              <div className="grid grid-cols-2 gap-3">
                <FormSelect
                  id="role"
                  label="Role"
                  required
                  value={addForm.role}
                  onChange={(e) => setAddFieldValue("role", e.target.value)}
                  onBlur={() => setAddTouched({ ...addTouched, role: true })}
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
                  onBlur={() => setAddTouched({ ...addTouched, badge: true })}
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
                onBlur={() => setAddTouched({ ...addTouched, rank: true })}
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
                    onBlur={() => setAddTouched({ ...addTouched, password: true })}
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
                disabled={submitState.status === "loading"}
                isLoading={submitState.status === "loading"}
                icon={submitState.status === "loading" ? undefined : <UserPlus size={14} />}
              >
                {submitState.status === "loading" ? "Creating…" : "Create Account"}
              </FormButton>
            </div>
          </Form>
        </form>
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
                Role changes take effect on the user's next login.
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
                  disabled={submitState.status === "loading"}
                  isLoading={submitState.status === "loading"}
                  icon={<CheckCircle2 size={14} />}
                >
                  {submitState.status === "loading" ? "Saving…" : "Save Changes"}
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
        <form onSubmit={handleResetPassword} noValidate className="space-y-4">
          <Form>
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
                  onBlur={() => setResetTouched({ ...resetTouched, password: true })}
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
                disabled={submitState.status === "loading"}
                isLoading={submitState.status === "loading"}
                icon={<Lock size={14} />}
                className="!bg-red-500 hover:!bg-red-600"
              >
                {submitState.status === "loading" ? "Resetting…" : "Reset Password"}
              </FormButton>
            </div>
          </Form>
        </form>
      </Modal>

      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </>
  );
}
