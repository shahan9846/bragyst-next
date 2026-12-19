"use client";

import { useCallback, useEffect, useState } from "react";
import { formatDateTime } from "@/lib/format";

const STATUSES = ["new", "contacted", "qualified", "closed"];

export default function EnquiriesAdminPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sourceFilter, setSourceFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null);
  const [notes, setNotes] = useState("");
  const [editStatus, setEditStatus] = useState("new");
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    const params = new URLSearchParams();
    if (statusFilter !== "all") params.set("status", statusFilter);
    if (sourceFilter !== "all") params.set("source", sourceFilter);
    if (search.trim()) params.set("q", search.trim());
    try {
      const res = await fetch(`/api/admin/enquiries?${params.toString()}`);
      const json = await res.json();
      if (!json.ok) setError(json.message || "Failed to load enquiries.");
      else setItems(json.enquiries);
    } catch {
      setError("Network error while loading enquiries.");
    } finally {
      setLoading(false);
    }
  }, [statusFilter, sourceFilter, search]);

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
      const res = await fetch(`/api/admin/enquiries/${selected.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: editStatus, notes }),
      });
      const json = await res.json();
      if (json.ok) {
        setItems((prev) => prev.map((x) => (x.id === selected.id ? json.enquiry : x)));
        setSelected(json.enquiry);
      } else {
        setError(json.message || "Update failed.");
      }
    } finally {
      setSaving(false);
    }
  }

  async function deleteItem(id) {
    if (!confirm("Delete this enquiry permanently?")) return;
    const res = await fetch(`/api/admin/enquiries/${id}`, { method: "DELETE" });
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
          <h1 className="adm-title">Enquiries</h1>
          <p className="adm-subtitle">Contact page and free consultation modal submissions.</p>
        </div>
      </div>

      {error && <div className="adm-alert adm-alert--error">{error}</div>}

      <div className="adm-filters">
        <input
          className="adm-input"
          style={{ minWidth: 240, flex: 1 }}
          placeholder="Search name, email, company or message..."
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
        <select className="adm-select" value={sourceFilter} onChange={(e) => setSourceFilter(e.target.value)}>
          <option value="all">All sources</option>
          <option value="contact">Contact page</option>
          <option value="consultation">Consultation modal</option>
        </select>
      </div>

      <div className="adm-card">
        {loading ? (
          <p className="adm-empty">Loading enquiries...</p>
        ) : items.length === 0 ? (
          <p className="adm-empty">No enquiries match your filters.</p>
        ) : (
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th>Name / Contact</th>
                  <th>Service</th>
                  <th>Source</th>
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
                      {item.company && <div className="adm-muted">{item.company}</div>}
                    </td>
                    <td>{item.service_label}</td>
                    <td>
                      <span className="adm-muted" style={{ textTransform: "capitalize" }}>
                        {item.source}
                      </span>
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
              <h2>Enquiry from {selected.name}</h2>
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
                <small>Company</small>
                <span>{selected.company || "—"}</span>
              </div>
              <div className="adm-detail-item">
                <small>Service</small>
                <span>{selected.service_label}</span>
              </div>
              <div className="adm-detail-item">
                <small>Source</small>
                <span style={{ textTransform: "capitalize" }}>{selected.source}</span>
              </div>
              <div className="adm-detail-item">
                <small>Received</small>
                <span>{formatDateTime(selected.created_at)}</span>
              </div>
            </div>

            <small className="adm-muted" style={{ display: "block", marginBottom: 6 }}>
              Message
            </small>
            <div className="adm-detail-message">{selected.message}</div>

            <div className="adm-field">
              <label htmlFor="enq-status">Status</label>
              <select
                id="enq-status"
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
              <label htmlFor="enq-notes">Internal notes</label>
              <textarea
                id="enq-notes"
                className="adm-textarea adm-textarea--full"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Follow-up notes for your team..."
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

