import { meta, htmlTop } from "@/data/pages/careers";
import EnquiryForm from "@/components/EnquiryForm";

export const metadata = {
  title: meta.title,
  description: meta.description,
};

export default function CareersPage() {
  return (
    <>
      <div dangerouslySetInnerHTML={{ __html: htmlTop }} suppressHydrationWarning />
      <section className="section on-cream" id="apply" aria-labelledby="apply-intro-title">
        <div className="container svc-enquiry">
          <div className="svc-enquiry__intro" data-reveal>
            <p className="eyebrow">Apply now</p>
            <h2 className="h2" id="apply-intro-title">
              Tell us about yourself.
            </h2>
            <p className="lead">
              Fill in the form and share a link to your CV, portfolio or LinkedIn profile. We read every application.
            </p>
            <ul className="check-list svc-enquiry__list">
              <li>Takes about two minutes</li>
              <li>We reply to every applicant</li>
              <li>
                Prefer email? Write to <a href="mailto:info@bragyst.com">info@bragyst.com</a>
              </li>
            </ul>
          </div>
          <div data-reveal>
            <EnquiryForm
              type="application"
              idPrefix="a"
              title="Job application"
              submitLabel="Send application"
            />
          </div>
        </div>
      </section>
    </>
  );
}

