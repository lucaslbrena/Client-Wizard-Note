
const API_URL = "http://localhost:3000/api/summarize";

export async function summarizeText(inputText: string): Promise<string> {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text: inputText }),
  });
  const data = await response.json();
  return data.summary || "No summary generated.";
}
