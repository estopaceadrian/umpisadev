import express from "express";
const app = express();
const PORT = process.env.PORT ? Number(process.env.PORT) : 4000;
app.get("/health", (_req, res) => res.json({ ok: true }));
app.listen(PORT, () => {
  console.log(`Server ready at http://localhost:${PORT}/health`);
});       