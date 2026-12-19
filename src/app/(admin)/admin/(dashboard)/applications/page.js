"use client";

import { useCallback, useEffect, useState } from "react";
import { formatDateTime } from "@/lib/format";
import { POSITION_OPTIONS } from "@/lib/validation";

const STATUSES = ["new", "reviewing", "shortlisted", "rejected", "hired"];

export default function ApplicationsAdminPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [positionFilter, setPositionFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null);
  const [editStatus, setEditStatus] = useState("new");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    const params = new URLSearchParams();
    if (statusFilter !== "all") params.set("status", statusFilter);
    if (positionFilter !== "all") params.set("position", positionFilter);
    if (search.trim()) params.set("q", search.trim());
    try {
      const res = await fetch(`/api/admin/applications?${params.toString()}`);
      const json = await res.json();
      if (!json.ok) setError(json.message || "Failed to load applications.");
      else setItems(json.applications);
    } catch {
      setError("Network error while loading applications.");
    } finally {
      setLoading(false);
    }
  }, [statusFilter, positionFilter, search]);

  useEffect(() => {
    const t = setTimeout(load, 200);
    return () => clearTimeout(t);
  }, [load]);

  function openItem(item) {
    setSelected(item);
    setEditStatus(item.status);
    setNotes(item.notes || "");
  }

  async function saveChanges() {
    if (!selected) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/applications/${selected.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: editStatus, notes }),
      });
      const json = await res.json();
      if (json.ok) {
        setItems((prev) => prev.map((x) => (x.id === selected.id ? json.application : x)));
        setSelected(json.application);
      } else {
        setError(json.message || "Update failed.");
      }
    } finally {
      setSaving(false);
    }
  }

  async function deleteItem(id) {
    if (!confirm("Delete this application permanently?")) return;
    const res = await fetch(`/api/admin/applications/${id}`, { method: "DELETE" });
    const json = await res.json();
    if (json.ok) {
      setItems((prev) => prev.filter((x) => x.id !== id));
      if (selected?.id === id) setSelected(null);
    } else {
      setError(json.message || "Delete failed.");
    }
  }

  return (
    <>
      <div className="adm-topbar">
        <div>
          <h1 className="adm-title">Job applications</h1>
          <p className="adm-subtitle">Candidates who applied via the Careers page.</p>
        </div>
      </div>

      {error && <div className="adm-alert adm-alert--error">{error}</div>}

      <div className="adm-filters">
        <input
          className="adm-input"
          style={{ minWidth: 240, flex: 1 }}
          placeholder="Search candidate, email or role..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select className="adm-select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="all">All statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <select className="adm-select" value={positionFilter} onChange={(e) => setPositionFilter(e.target.value)}>
          <option value="all">All positions</option>
          {POSITION_OPTIONS.map((p) => (
            <option key={p.value} value={p.value}>
              {p.label}
            </option>
          ))}
        </select>
      </div>

      <div className="adm-card">
        {loading ? (
          <p className="adm-empty">Loading applications...</p>
        ) : items.length === 0 ? (
          <p className="adm-empty">No applications match your filters.</p>
        ) : (
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th>Candidate</th>
                  <th>Position</th>
                  <th>CV / Portfolio</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <strong>{item.name}</strong>
                      <div className="adm-muted">{item.email}</div>
                    </td>
                    <td>{item.position_label}</td>
                    <td>
                      <a className="adm-link" href={item.portfolio_url} target="_blank" rel="noopener noreferrer">
                        Open link ↗
                      </a>
                    </td>
                    <td>
                      <span className={`adm-badge adm-badge--${item.status}`}>{item.status}</span>
                    </td>
                    <td className="adm-muted">{formatDateTime(item.created_at)}</td>
                    <td>
                      <div className="adm-actions">
                        <button type="button" className="adm-btn adm-btn--ghost adm-btn--sm" onClick={() => openItem(item)}>
                          View
                        </button>
                        <button
                          type="button"
                          className="adm-btn adm-btn--danger adm-btn--sm"
                          onClick={() => deleteItem(item.id)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selected && (
        <div className="adm-modal-backdrop" onClick={() => setSelected(null)}>
          <div className="adm-modal" onClick={(e) => e.stopPropagation()}>
            <div className="adm-card-head">
              <h2>{selected.name}</h2>
              <button type="button" className="adm-btn adm-btn--ghost adm-btn--sm" onClick={() => setSelected(null)}>
                Close
              </button>
            </div>

            <div className="adm-detail-grid">
              <div className="adm-detail-item">
                <small>Email</small>
                <a className="adm-link" href={`mailto:${selected.email}`}>
                  {selected.email}
                </a>
              </div>
              <div className="adm-detail-item">
                <small>Phone</small>
                <span>{selected.phone || "—"}</span>
              </div>
              <div className="adm-detail-item">
                <small>Position</small>
                <span>{selected.position_label}</span>
              </div>
              <div className="adm-detail-item">
                <small>CV / Portfolio</small>
                <a className="adm-link" href={selected.portfolio_url} target="_blank" rel="noopener noreferrer">
                  Open link ↗
                </a>
              </div>
            </div>

            <small className="adm-muted" style={{ display: "block", marginBottom: 6 }}>
              Cover note
            </small>
            <div className="adm-detail-message">{selected.message}</div>

            <div className="adm-field">
              <label htmlFor="app-status">Status</label>
              <select
                id="app-status"
                className="adm-select adm-select--full"
                value={editStatus}
                onChange={(e) => setEditStatus(e.target.value)}
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div className="adm-field">
              <label htmlFor="app-notes">Reviewer notes</label>
              <textarea
                id="app-notes"
                className="adm-textarea adm-textarea--full"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Interview feedback or internal notes..."
              />
            </div>

            <div className="adm-actions" style={{ justifyContent: "space-between" }}>
              <button
                type="button"
                className="adm-btn adm-btn--danger"
                onClick={() => deleteItem(selected.id)}
              >
                Delete
              </button>
              <button type="button" className="adm-btn adm-btn--primary" onClick={saveChanges} disabled={saving}>
                {saving ? "Saving..." : "Save update"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

