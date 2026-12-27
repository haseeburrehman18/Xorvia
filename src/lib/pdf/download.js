"use client";

const slug = (value) =>
  String(value || "xorvia")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "xorvia";

async function render(element, filename) {
  const { pdf } = await import("@react-pdf/renderer");
  const blob = await pdf(element).toBlob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  // Give the browser a moment to start the download before releasing the blob.
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

const logoUrl = () => `${window.location.origin}/images/logo-mark.png`;

/** Builds and downloads the idea validation report. The PDF engine is loaded on first use. */
export async function downloadValidationPdf({ report, startupName }) {
  const { IdeaValidationDocument } = await import("./ideaValidationReport");
  const { default: React } = await import("react");
  await render(
    React.createElement(IdeaValidationDocument, { report, startupName, logoUrl: logoUrl() }),
    `${slug(startupName)}-idea-validation.pdf`,
  );
}

/** `money` formats a USD amount in the user's chosen currency. */
export async function downloadBusinessPlanPdf({ plan, startupName, money }) {
  const { BusinessPlanDocument } = await import("./businessPlanReport");
  const { default: React } = await import("react");
  await render(
    React.createElement(BusinessPlanDocument, { plan, startupName, money, logoUrl: logoUrl() }),
    `${slug(startupName)}-business-plan.pdf`,
  );
}
