"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { formatDateTime } from "@/lib/format";

export default function AdminOverviewPage() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/admin/stats")
      .then((r) => r.json())
      .then((json) => {
        if (!json.ok) setError(json.message || "Could not load dashboard stats.");
        else setData(json);
      })
      .catch(() => setError("Failed to load stats. Check MySQL connection."));
  }, []);

  return (
    <>
      <div className="adm-topbar">
        <div>
          <h1 className="adm-title">Dashboard</h1>
          <p className="adm-subtitle">Overview of website leads, applicants and content.</p>
        </div>
        <div className="adm-actions">
          <Link href="/admin/blog/new" className="adm-btn adm-btn--primary">
            + New blog post
          </Link>
        </div>
      </div>

      {error && <div className="adm-alert adm-alert--error">{error}</div>}

      <div className="adm-stats">
        <div className="adm-stat-card">
          <span>Enquiries</span>
          <strong>{data ? data.stats.enquiriesTotal : "—"}</strong>
          <small>{data ? `${data.stats.enquiriesNew} new` : "Loading..."}</small>
        </div>
        <div className="adm-stat-card">
          <span>Job applications</span>
          <strong>{data ? data.stats.applicationsTotal : "—"}</strong>
          <small>{data ? `${data.stats.applicationsNew} new` : "Loading..."}</small>
        </div>
        <div className="adm-stat-card">
          <span>Published posts</span>
          <strong>{data ? data.stats.blogPublished : "—"}</strong>
          <small>{data ? `${data.stats.blogDrafts} drafts` : "Loading..."}</small>
        </div>
        <div className="adm-stat-card">
          <span>Total articles</span>
          <strong>{data ? data.stats.blogTotal : "—"}</strong>
          <small>Stored in MySQL</small>
        </div>
      </div>

      <div className="adm-grid-2">
        <div className="adm-card">
          <div className="adm-card-head">
            <h2>Recent enquiries</h2>
            <Link href="/admin/enquiries" className="adm-link">
              View all →
            </Link>
          </div>
          {!data ? (
            <p className="adm-muted">Loading...</p>
          ) : data.recentEnquiries.length === 0 ? (
            <p className="adm-empty">No enquiries yet.</p>
          ) : (
            <div className="adm-table-wrap">
              <table className="adm-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Service</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {data.recentEnquiries.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <strong>{item.name}</strong>
                        <div className="adm-muted">{formatDateTime(item.created_at)}</div>
                      </td>
                      <td>{item.service_label}</td>
                      <td>
                        <span className={`adm-badge adm-badge--${item.status}`}>{item.status}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="adm-card">
          <div className="adm-card-head">
            <h2>Recent applications</h2>
            <Link href="/admin/applications" className="adm-link">
              View all →
            </Link>
          </div>
          {!data ? (
            <p className="adm-muted">Loading...</p>
          ) : data.recentApplications.length === 0 ? (
            <p className="adm-empty">No applications yet.</p>
          ) : (
            <div className="adm-table-wrap">
              <table className="adm-table">
                <thead>
                  <tr>
                    <th>Candidate</th>
                    <th>Position</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {data.recentApplications.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <strong>{item.name}</strong>
                        <div className="adm-muted">{formatDateTime(item.created_at)}</div>
                      </td>
                      <td>{item.position_label}</td>
                      <td>
                        <span className={`adm-badge adm-badge--${item.status}`}>{item.status}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

