export async function summarizeFile(file: any): Promise<string> {
  try {
    const uri = file.uri.startsWith("file://") ? file.uri : `file://${file.uri}`;
    const name = file.name || "document.pdf";
    const type =
      file.mimeType ||
      (name.endsWith(".pdf")
        ? "application/pdf"
        : "application/vnd.openxmlformats-officedocument.wordprocessingml.document");

    console.log("📤 Enviando arquivo:", { uri, name, type });

    const formData = new FormData();
    formData.append("file", {
      uri,
      name,
      type,
    } as any);

    // ⚠️ MUITO IMPORTANTE: substitua pelo seu IP local!
    const response = await fetch("http://localhost:3000/api/upload", {
      method: "POST",
      body: formData,
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Upload failed: ${response.status} - ${errText}`);
    }

    const data = await response.json();
    return data.summary || "Resumo não gerado.";
  } catch (error) {
    console.error("File summarization error:", error);
    return "Erro ao resumir documento.";
  }
}
