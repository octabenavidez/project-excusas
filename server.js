const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 3000;

// Middleware para JSON
app.use(express.json());

// Ruta del archivo JSON
const quotesPath = path.join(__dirname, "quotes.json");

// Leer todas las excusas
app.get("/api/quotes", (req, res) => {
  fs.readFile(quotesPath, "utf8", (err, data) => {
    if (err) return res.status(500).json({ error: "Error leyendo el archivo" });
    res.json(JSON.parse(data));
  });
});

// Agregar una nueva excusa
app.post("/api/quotes", (req, res) => {
  const { text, author } = req.body;
  if (!text || !author) {
    return res.status(400).json({ error: "Faltan campos (text, author)" });
  }

  fs.readFile(quotesPath, "utf8", (err, data) => {
    if (err) return res.status(500).json({ error: "Error leyendo el archivo" });

    let quotes = JSON.parse(data);
    quotes.push({ text, author });

    fs.writeFile(quotesPath, JSON.stringify(quotes, null, 2), (err) => {
      if (err)
        return res.status(500).json({ error: "Error guardando el archivo" });
      res.json({ success: true, quotes });
    });
  });
});

// Sobrescribir todo el JSON
app.put("/api/quotes", (req, res) => {
  const newQuotes = req.body;
  if (!Array.isArray(newQuotes)) {
    return res.status(400).json({ error: "Debe enviar un array de excusas" });
  }

  fs.writeFile(quotesPath, JSON.stringify(newQuotes, null, 2), (err) => {
    if (err)
      return res.status(500).json({ error: "Error guardando el archivo" });
    res.json({ success: true, quotes: newQuotes });
  });
});

app.listen(PORT, () => {
  console.log(`✅ API corriendo en http://localhost:${PORT}`);
});
