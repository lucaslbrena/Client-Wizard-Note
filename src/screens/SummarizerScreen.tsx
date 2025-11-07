import React, { useState } from "react";
import {
  View,
  TextInput,
  Button,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import { summarizeText } from "../services/hfSummarizer";

export default function SummarizerScreen() {
  const [input, setInput] = useState("");
  const [summary, setSummary] = useState("");
  const [loading, setLoading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  // ✍️ Resumir texto digitado
  const handleSummarizeText = async () => {
    if (!input.trim()) return;
    setLoading(true);
    const result = await summarizeText(input);
    setSummary(result);
    setLoading(false);
  };

  // 📂 Selecionar arquivo no navegador
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      console.log("📄 Arquivo selecionado:", file.name, file.type);
    }
  };

  // 🚀 Enviar arquivo para o backend
  const handleFileUpload = async () => {
    if (!selectedFile) return alert("Selecione um arquivo primeiro!");

    try {
      setLoading(true);
      const formData = new FormData();
      formData.append("file", selectedFile);

      // ⚠️ No navegador, localhost funciona (usa o mesmo host)
      const response = await fetch("http://localhost:3000/api/upload", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const errText = await response.text();
        throw new Error(`Erro no upload: ${response.status} - ${errText}`);
      }

      const data = await response.json();
      setSummary(data.summary || "Resumo não gerado.");
    } catch (error) {
      console.error("Erro ao resumir arquivo:", error);
      alert("Falha no upload. Verifique o servidor.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>🧠 Wizard Note – Web Upload</Text>

      <TextInput
        style={styles.input}
        placeholder="Digite ou cole seu texto..."
        multiline
        value={input}
        onChangeText={setInput}
      />

      <View style={styles.buttonGroup}>
        <Button
          title={loading ? "Resumindo..." : "Resumir Texto"}
          onPress={handleSummarizeText}
          disabled={loading}
        />
        <View style={{ marginVertical: 8 }} />

        {/* 🌐 Input nativo para Web */}
        <input
          type="file"
          accept=".pdf,.docx"
          onChange={handleFileChange}
          style={{ marginBottom: 10 }}
        />

        <Button
          title={loading ? "Enviando..." : "Enviar PDF / DOCX"}
          onPress={handleFileUpload}
          disabled={loading}
          color="#007AFF"
        />
      </View>

      {loading && <ActivityIndicator size="large" style={{ marginTop: 20 }} />}

      {summary ? (
        <View style={styles.summaryBox}>
          <Text style={styles.label}>Resumo:</Text>
          <Text style={styles.summary}>{summary}</Text>
        </View>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, padding: 20, backgroundColor: "#fff" },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 15,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 10,
    minHeight: 120,
    marginBottom: 10,
    textAlignVertical: "top",
  },
  buttonGroup: {
    marginBottom: 10,
  },
  summaryBox: {
    marginTop: 20,
    backgroundColor: "#f7f7f7",
    borderRadius: 8,
    padding: 10,
  },
  label: { fontWeight: "bold", marginBottom: 5 },
  summary: { fontStyle: "italic", color: "#333" },
});
