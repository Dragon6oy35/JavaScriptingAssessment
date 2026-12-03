import { file } from "bun";
import { randomUUID } from "node:crypto";
import { readdir, mkdir, unlink } from "node:fs/promises";
import { extname } from "node:path";

const PORT = 3000;
const MAX_DOCUMENT_SIZE = 20 * 1024 * 1024;
const allowedDocumentTypes = new Set([".pdf", ".doc", ".docx", ".ppt", ".pptx", ".txt"]);
// MIME type mapping
const mimeTypes: Record<string, string> = {
  ".ts": "application/javascript",
  ".js": "application/javascript",
  ".json": "application/json",
  ".html": "text/html",
  ".css": "text/css",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
  ".wav": "audio/wav",
  ".pdf": "application/pdf",
  ".txt": "text/plain; charset=utf-8",
};

await mkdir("./uploads", { recursive: true });

Bun.serve({
  port: PORT,
  maxRequestBodySize: MAX_DOCUMENT_SIZE + 1024 * 1024,
  async fetch(req) {
    const url = new URL(req.url);
    let path = url.pathname;

    if (path === "/") {
      path = "/index.html";
    } else if (path.endsWith("/")) {
      path = path + "index.html";
    }

    if (path === "/api/documents") {
      if (req.method === "GET") {
        const files = await readdir("./uploads", { withFileTypes: true });
        const documents = files
          .filter((entry) => entry.isFile() && /^[0-9a-f-]{36}--[a-z0-9][a-z0-9._-]*$/i.test(entry.name))
          .map((entry) => {
            const fileName = entry.name;
            return {
              fileName,
              name: fileName.slice(fileName.indexOf("--") + 2),
            };
          })
          .sort((a, b) => a.name.localeCompare(b.name));

        return Response.json(documents);
      }

      if (req.method === "POST") {
        const contentLength = Number(req.headers.get("content-length") || 0);
        if (contentLength > MAX_DOCUMENT_SIZE + 1024 * 1024) {
          return Response.json({ error: "The upload is larger than 20 MB." }, { status: 413 });
        }

        const formData = await req.formData();
        const document = formData.get("document");
        if (!(document instanceof File)) {
          return Response.json({ error: "Choose a document to upload." }, { status: 400 });
        }
        if (document.size === 0 || document.size > MAX_DOCUMENT_SIZE) {
          return Response.json({ error: "Documents must be between 1 byte and 20 MB." }, { status: 413 });
        }

        const originalName = document.name.split(/[\\/]/).pop() || "document";
        const extension = extname(originalName).toLowerCase();
        if (!allowedDocumentTypes.has(extension)) {
          return Response.json({ error: "Use a PDF, Word, PowerPoint, or text document." }, { status: 415 });
        }

        const safeName = originalName
          .normalize("NFKC")
          .replace(/[^a-zA-Z0-9._-]+/g, "-")
          .replace(/^-+|-+$/g, "")
          .slice(0, 100) || `document${extension}`;
        const fileName = `${randomUUID()}--${safeName}`;
        await Bun.write(`./uploads/${fileName}`, document);
        const previousDocuments = (await readdir("./uploads", { withFileTypes: true }))
          .filter((entry) =>
            entry.isFile() &&
            /^[0-9a-f-]{36}--[a-z0-9][a-z0-9._-]*$/i.test(entry.name) &&
            entry.name !== fileName
          );
        await Promise.all(previousDocuments.map((entry) => unlink(`./uploads/${entry.name}`)));
        return Response.json({ fileName, name: safeName }, { status: 201 });
      }

      return new Response("Method not allowed", { status: 405, headers: { Allow: "GET, POST" } });
    }

    if (path.startsWith("/uploads/")) {
      const fileName = path.slice("/uploads/".length);
      if (!/^[0-9a-f-]{36}--[a-z0-9][a-z0-9._-]*$/i.test(fileName)) {
        return new Response("File not found", { status: 404 });
      }
    }

    const filePath = `.${path}`;
    const targetFile = file(filePath);

    if (await targetFile.exists()) {
      // Get file extension
      const ext = path.substring(path.lastIndexOf("."));
      
      // Handle TypeScript transpilation for browser modules
      if (ext === ".ts") {
        const result = await Bun.build({
          entrypoints: [filePath],
          format: "esm",
        });
        
        if (!result.success) {
          return new Response(`Build error: ${result.logs.join('\n')}`, { status: 500 });
        }
        
        const transpiled = await result.outputs[0]!.text();
        
        return new Response(transpiled, {
          headers: { "Content-Type": "application/javascript" }
        });
      }
      
      // Serve other file types normally
      const contentType = mimeTypes[ext] || "application/octet-stream";
      return new Response(targetFile, {
        headers: { "Content-Type": contentType }
      });
    }

    return new Response("File not found", { status: 404 });
  },
});

console.log(`Babylon.js server running at http://localhost:${PORT}`);