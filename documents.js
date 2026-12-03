const form = document.querySelector("#upload-form");
const fileInput = document.querySelector("#document-file");
const uploadButton = document.querySelector("#upload-button");
const status = document.querySelector("#upload-status");
const documentList = document.querySelector("#document-list");

async function loadDocument() {
  const response = await fetch("/api/documents");
  if (!response.ok) throw new Error("Could not load the document.");

  const [uploadedDocument] = await response.json();
  if (!uploadedDocument) {
    documentList.textContent = "No document uploaded yet.";
    return;
  }

  const link = document.createElement("a");
  link.className = "document-link";
  link.href = `/uploads/${encodeURIComponent(uploadedDocument.fileName)}`;
  link.textContent = `Open ${uploadedDocument.name}`;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  documentList.replaceChildren(link);
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const selectedFile = fileInput.files[0];
  if (!selectedFile) return;

  uploadButton.disabled = true;
  status.textContent = "Uploading…";

  try {
    const formData = new FormData();
    formData.append("document", selectedFile);

    const response = await fetch("/api/documents", {
      method: "POST",
      body: formData,
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "Upload failed.");

    form.reset();
    status.textContent = "Document uploaded.";
    await loadDocument();
  } catch (error) {
    status.textContent = error.message || "Upload failed.";
  } finally {
    uploadButton.disabled = false;
  }
});

loadDocument().catch((error) => {
  documentList.textContent = error.message;
});
