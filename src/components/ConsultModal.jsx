"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import EnquiryForm from "./EnquiryForm";

export default function ConsultModal() {
  const pathname = usePathname();
  const dialogRef = useRef(null);
  const openerRef = useRef(null);

  const isContact = pathname === "/contact";

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const onOpenClick = (e) => {
      const btn = e.target.closest("[data-consult-open]");
      if (!btn) return;
      openerRef.current = btn;
      if (typeof dialog.showModal === "function" && !dialog.open) {
        dialog.showModal();
        document.documentElement.classList.add("has-dialog");
        const first = dialog.querySelector("input:not([tabindex='-1']), select, textarea");
        first?.focus();
      }
    };

    const onClose = () => {
      document.documentElement.classList.remove("has-dialog");
      openerRef.current?.focus?.();
    };

    document.addEventListener("click", onOpenClick);
    dialog.addEventListener("close", onClose);
    return () => {
      document.removeEventListener("click", onOpenClick);
      dialog.removeEventListener("close", onClose);
    };
  }, [isContact]);

  return (
    <>
      <a
        className="wa-float"
        href="https://wa.me/97474010088?text=Hi%2C%20I%27m%20interested%20in%20your%20services.%20Please%20share%20more%20details."
        target="_blank"
        rel="noopener"
        aria-label="Chat with Bragyst on WhatsApp"
      >
        <svg className="icon" aria-hidden="true">
          <use href="#i-whatsapp" />
        </svg>
        <span className="wa-float__label">Chat with us</span>
      </a>

      {!isContact && (
        <>
          <button
            className="consult-tab"
            type="button"
            data-consult-open
            aria-haspopup="dialog"
            aria-controls="consult-dialog"
          >
            <svg className="icon" aria-hidden="true">
              <use href="#i-calendar" />
            </svg>
            <span>Book your free consultation</span>
          </button>

          <dialog
            ref={dialogRef}
            className="consult-dialog"
            id="consult-dialog"
            aria-labelledby="m-title"
            onClick={(e) => {
              if (e.target === dialogRef.current) dialogRef.current.close();
            }}
          >
            <button
              className="consult-dialog__close"
              type="button"
              aria-label="Close the consultation form"
              onClick={() => dialogRef.current?.close()}
            >
              <svg className="icon" aria-hidden="true">
                <use href="#i-close" />
              </svg>
            </button>

            <EnquiryForm
              source="consultation"
              idPrefix="m"
              title="Book your free consultation"
              subtitle={
                <>
                  Tell us a little about your business and we will get back to you to arrange a time. Fields marked{" "}
                  <span className="text-red">*</span> are required.
                </>
              }
              submitLabel="Book consultation"
            />
          </dialog>
        </>
      )}
    </>
  );
}

