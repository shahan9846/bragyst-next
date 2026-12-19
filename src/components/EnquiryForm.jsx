"use client";

import { useEffect, useState } from "react";
import { POSITION_OPTIONS, SERVICE_OPTIONS } from "@/lib/validation";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^\+?[0-9\s\-().]{7,20}$/;

function validateClient(values, isApp) {
  const errors = {};
  if (!values.name.trim()) errors.name = "Please enter your full name.";
  else if (values.name.trim().length < 2) errors.name = "Please enter at least 2 characters.";

  if (!values.email.trim()) errors.email = "Please enter your email address.";
  else if (!EMAIL_RE.test(values.email.trim())) errors.email = "Please enter a valid email, e.g. name@company.com.";

  if (values.phone.trim() && !PHONE_RE.test(values.phone.trim())) {
    errors.phone = "Please enter a valid phone number, including the country code.";
  }

  if (!values.service) {
    errors.service = isApp
      ? "Please choose the position you are applying for."
      : "Please choose the service you're interested in.";
  }

  if (isApp) {
    if (!values.portfolio.trim()) {
      errors.portfolio = "Please add a link to your CV, portfolio or LinkedIn profile.";
    } else if (!/^https?:\/\/\S+\.\S+/i.test(values.portfolio.trim())) {
      errors.portfolio = "Please enter a full link starting with https://";
    }
  }

  if (!values.message.trim()) {
    errors.message = isApp ? "Please tell us a little about yourself." : "Please tell us a little about your project.";
  } else if (values.message.trim().length < 10) {
    errors.message = "Please add a few more details (at least 10 characters).";
  }

  return errors;
}

export default function EnquiryForm({
  type = "contact",
  source = "contact",
  idPrefix = "f",
  title = "Tell us about your project",
  subtitle,
  submitLabel = "Send enquiry",
}) {
  const isApp = type === "application";
  const endpoint = isApp ? "/api/careers" : "/api/contact";
  const options = isApp ? POSITION_OPTIONS : SERVICE_OPTIONS;

  const [values, setValues] = useState({
    name: "",
    email: "",
    phone: "",
    company: "",
    service: "",
    portfolio: "",
    message: "",
    website: "",
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState(null); // { type: "success" | "error", message }

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const wanted = isApp ? params.get("role") : params.get("service");
    if (wanted && options.some((o) => o.value === wanted)) {
      setValues((prev) => ({ ...prev, service: wanted }));
    }
  }, [isApp, options]);

  function handleChange(e) {
    const { name, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setStatus(null);
    const clientErrors = validateClient(values, isApp);
    if (Object.keys(clientErrors).length) {
      setErrors(clientErrors);
      setStatus({ type: "error", message: "Please check the highlighted fields and try again." });
      return;
    }

    setSubmitting(true);
    try {
      const payload = isApp
        ? {
            name: values.name,
            email: values.email,
            phone: values.phone,
            service: values.service,
            portfolio: values.portfolio,
            message: values.message,
            website: values.website,
          }
        : {
            source,
            name: values.name,
            email: values.email,
            phone: values.phone,
            company: values.company,
            service: values.service,
            message: values.message,
            website: values.website,
          };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();

      if (!res.ok || !json.ok) {
        if (json.errors) setErrors(json.errors);
        setStatus({
          type: "error",
          message: json.message || "Something went wrong. Please try again.",
        });
        return;
      }

      setStatus({
        type: "success",
        message: json.message || (isApp ? "Application submitted!" : "Enquiry submitted!"),
      });
      setErrors({});
      setValues({
        name: "",
        email: "",
        phone: "",
        company: "",
        service: "",
        portfolio: "",
        message: "",
        website: "",
      });
    } catch {
      setStatus({
        type: "error",
        message: "Network error while sending. Please try email or WhatsApp below.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  const labelText = options.find((o) => o.value === values.service)?.label || "-";
  const fallbackText = encodeURIComponent(
    `${isApp ? "Job application" : "Website enquiry"} from Bragyst\nName: ${values.name}\nEmail: ${values.email}\n${isApp ? "Position" : "Service"}: ${labelText}\n${values.message}`
  );

  return (
    <form
      className="form-card"
      data-enquiry-form
      data-form-type={isApp ? "application" : "enquiry"}
      onSubmit={handleSubmit}
      noValidate
      aria-labelledby={`${idPrefix}-title`}
    >
      <h2 className="form-card__title" id={`${idPrefix}-title`}>
        {title}
      </h2>
      <p className="form-card__sub">
        {subtitle || (
          <>
            Fields marked <span className="text-red">*</span> are required.
          </>
        )}
      </p>

      <div className="form-grid">
        <div className={`field${errors.name ? " has-error" : values.name.trim().length >= 2 ? " is-valid" : ""}`}>
          <label htmlFor={`${idPrefix}-name`}>
            Full name <span className="req" aria-hidden="true">*</span>
          </label>
          <input
            id={`${idPrefix}-name`}
            name="name"
            type="text"
            autoComplete="name"
            required
            value={values.name}
            onChange={handleChange}
            aria-invalid={Boolean(errors.name)}
            placeholder="Your full name"
          />
          <p className="field__error">
            <svg className="icon" aria-hidden="true">
              <use href="#i-alert" />
            </svg>
            <span>{errors.name || ""}</span>
          </p>
        </div>

        <div className={`field${errors.email ? " has-error" : values.email.trim() && EMAIL_RE.test(values.email.trim()) ? " is-valid" : ""}`}>
          <label htmlFor={`${idPrefix}-email`}>
            Email address <span className="req" aria-hidden="true">*</span>
          </label>
          <input
            id={`${idPrefix}-email`}
            name="email"
            type="email"
            autoComplete="email"
            required
            value={values.email}
            onChange={handleChange}
            aria-invalid={Boolean(errors.email)}
            placeholder={isApp ? "name@email.com" : "name@company.com"}
          />
          <p className="field__error">
            <svg className="icon" aria-hidden="true">
              <use href="#i-alert" />
            </svg>
            <span>{errors.email || ""}</span>
          </p>
        </div>

        <div className={`field${errors.phone ? " has-error" : ""}`}>
          <label htmlFor={`${idPrefix}-phone`}>
            Phone number <span className="opt">(optional)</span>
          </label>
          <input
            id={`${idPrefix}-phone`}
            name="phone"
            type="tel"
            autoComplete="tel"
            inputMode="tel"
            value={values.phone}
            onChange={handleChange}
            aria-invalid={Boolean(errors.phone)}
            placeholder="+974 0000 0000"
          />
          <p className="field__error">
            <svg className="icon" aria-hidden="true">
              <use href="#i-alert" />
            </svg>
            <span>{errors.phone || ""}</span>
          </p>
        </div>

        {!isApp ? (
          <>
            <div className="field">
              <label htmlFor={`${idPrefix}-company`}>
                Company name <span className="opt">(optional)</span>
              </label>
              <input
                id={`${idPrefix}-company`}
                name="company"
                type="text"
                autoComplete="organization"
                value={values.company}
                onChange={handleChange}
                placeholder="Your company"
              />
            </div>

            <div className={`field field--full${errors.service ? " has-error" : values.service ? " is-valid" : ""}`}>
              <label htmlFor={`${idPrefix}-service`}>
                Service interested in <span className="req" aria-hidden="true">*</span>
              </label>
              <select
                id={`${idPrefix}-service`}
                name="service"
                required
                value={values.service}
                onChange={handleChange}
                aria-invalid={Boolean(errors.service)}
              >
                <option value="">Select a service</option>
                {options.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <p className="field__error">
                <svg className="icon" aria-hidden="true">
                  <use href="#i-alert" />
                </svg>
                <span>{errors.service || ""}</span>
              </p>
            </div>
          </>
        ) : (
          <>
            <div className={`field${errors.service ? " has-error" : values.service ? " is-valid" : ""}`}>
              <label htmlFor={`${idPrefix}-service`}>
                Position <span className="req" aria-hidden="true">*</span>
              </label>
              <select
                id={`${idPrefix}-service`}
                name="service"
                required
                value={values.service}
                onChange={handleChange}
                aria-invalid={Boolean(errors.service)}
              >
                <option value="">Select a position</option>
                {options.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <p className="field__error">
                <svg className="icon" aria-hidden="true">
                  <use href="#i-alert" />
                </svg>
                <span>{errors.service || ""}</span>
              </p>
            </div>

            <div className={`field field--full${errors.portfolio ? " has-error" : ""}`}>
              <label htmlFor={`${idPrefix}-portfolio`}>
                CV, portfolio or LinkedIn link <span className="req" aria-hidden="true">*</span>
              </label>
              <input
                id={`${idPrefix}-portfolio`}
                name="portfolio"
                type="url"
                required
                value={values.portfolio}
                onChange={handleChange}
                aria-invalid={Boolean(errors.portfolio)}
                placeholder="https://"
              />
              <p className="field__error">
                <svg className="icon" aria-hidden="true">
                  <use href="#i-alert" />
                </svg>
                <span>{errors.portfolio || ""}</span>
              </p>
            </div>
          </>
        )}

        <div className={`field field--full${errors.message ? " has-error" : ""}`}>
          <label htmlFor={`${idPrefix}-message`}>
            {isApp ? "Why you'd like to join" : "Message"} <span className="req" aria-hidden="true">*</span>
          </label>
          <textarea
            id={`${idPrefix}-message`}
            name="message"
            required
            value={values.message}
            onChange={handleChange}
            aria-invalid={Boolean(errors.message)}
            placeholder={
              isApp
                ? "A few lines about your experience and what you'd bring to the team"
                : source === "consultation"
                  ? "What would you like to discuss?"
                  : "Your goals, timeline and anything else we should know"
            }
          />
          <p className="field__error">
            <svg className="icon" aria-hidden="true">
              <use href="#i-alert" />
            </svg>
            <span>{errors.message || ""}</span>
          </p>
        </div>

        <div className="hp-field" aria-hidden="true">
          <label htmlFor={`${idPrefix}-website`}>Leave this field empty</label>
          <input
            id={`${idPrefix}-website`}
            name="website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={values.website}
            onChange={handleChange}
          />
        </div>
      </div>

      <div className="form-actions">
        <small>
          {isApp ? "We use your details only to review your application." : "We use your details only to reply to your enquiry."}
        </small>
        <button className="btn btn--primary" type="submit" disabled={submitting}>
          {submitting ? "Sending..." : submitLabel}{" "}
          <span className="btn__icon">
            <svg className="icon" aria-hidden="true">
              <use href="#i-arrow-up-right" />
            </svg>
          </span>
        </button>
      </div>

      {status && (
        <div
          className={`form-status form-status--${status.type} is-visible`}
          role="status"
          aria-live="polite"
        >
          <p>{status.message}</p>
          {status.type === "error" && (
            <div className="form-status__actions">
              <a href={`mailto:info@bragyst.com?body=${fallbackText}`}>
                <svg className="icon" aria-hidden="true">
                  <use href="#i-mail" />
                </svg>
                Send by email
              </a>
              <a href={`https://wa.me/97474010088?text=${fallbackText}`} target="_blank" rel="noopener">
                <svg className="icon" aria-hidden="true">
                  <use href="#i-whatsapp" />
                </svg>
                Send on WhatsApp
              </a>
            </div>
          )}
        </div>
      )}
    </form>
  );
}

