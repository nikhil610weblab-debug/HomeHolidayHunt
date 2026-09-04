"use client";

import { useEffect, useState } from "react";
import {
  ApiAdminUser,
  ApiError,
  deleteUserRequest,
  listUsersRequest,
  updateUserRoleRequest,
} from "@/lib/api";
import { SearchIcon, TrashIcon, UsersIcon, WarningIcon } from "@/lib/icons";

const ROLES: ApiAdminUser["role"][] = ["viewer", "homeowner", "admin"];

export default function UsersPanel({ token }: { token: string }) {
  const [users, setUsers] = useState<ApiAdminUser[]>([]);
  const [q, setQ] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  async function refresh() {
    setIsLoading(true);
    setError(null);
    try {
      const res = await listUsersRequest(token, { role: roleFilter || undefined, q: q || undefined });
      setUsers(res.users);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't load users.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    const t = setTimeout(refresh, 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, roleFilter]);

  async function handleRoleChange(id: string, role: ApiAdminUser["role"]) {
    setBusyId(id);
    try {
      await updateUserRoleRequest(token, id, role);
      setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, role } : u)));
    } catch (err) {
      alert(err instanceof ApiError ? err.message : "Couldn't update this user's role.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this user? This can't be undone.")) return;
    setBusyId(id);
    try {
      await deleteUserRequest(token, id);
      setUsers((prev) => prev.filter((u) => u.id !== id));
    } catch (err) {
      alert(err instanceof ApiError ? err.message : "Couldn't delete this user.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-2 rounded-lg border border-border bg-panel-2/60 px-3 py-2">
          <SearchIcon width={14} height={14} className="text-muted-2" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search by name or email…"
            className="w-56 bg-transparent text-[13px] text-ink placeholder:text-muted-2 outline-none"
          />
        </div>
        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="rounded-lg border border-border bg-panel-2/60 px-3 py-2 text-[13px] text-ink outline-none"
        >
          <option value="">All roles</option>
          {ROLES.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <p className="mt-4 flex items-center gap-1.5 text-[13px] text-red-300">
          <WarningIcon width={14} height={14} /> {error}
        </p>
      )}

      {isLoading ? (
        <p className="mt-6 text-[13.5px] text-muted">Loading…</p>
      ) : users.length === 0 ? (
        <p className="mt-6 text-[13.5px] text-muted-2">No users match this filter.</p>
      ) : (
        <div className="mt-5 flex flex-col gap-3">
          {users.map((u) => (
            <div key={u.id} className="card-glass flex items-center justify-between gap-4 rounded-xl p-4">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg holiday-gradient-soft text-gold">
                  <UsersIcon width={16} height={16} />
                </span>
                <div>
                  <p className="text-[14px] font-semibold text-ink">{u.name}</p>
                  <p className="text-[12px] text-muted-2">{u.email}</p>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <select
                  value={u.role}
                  disabled={busyId === u.id}
                  onChange={(e) => handleRoleChange(u.id, e.target.value as ApiAdminUser["role"])}
                  className="rounded-lg border border-border bg-panel px-2.5 py-1.5 text-[12.5px] text-ink outline-none focus:border-green disabled:opacity-60"
                >
                  {ROLES.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
                <button
                  onClick={() => handleDelete(u.id)}
                  disabled={busyId === u.id}
                  className="flex items-center gap-1 rounded-lg border border-border px-2.5 py-1.5 text-[12px] font-medium text-red-300 hover:bg-panel disabled:opacity-60"
                >
                  <TrashIcon width={13} height={13} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}