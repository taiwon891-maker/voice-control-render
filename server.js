const express = require("express");
const cors = require("cors");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

const commandLogs = [];

function resolveCommand(rawText = "") {
  const text = rawText.toLowerCase().trim();

  if (!text) {
    return { action: "UNKNOWN", reply: "কোনো কথা শোনা যায়নি।" };
  }
  if (text.includes("wifi") || text.includes("ওয়াইফাই")) {
    return { action: "OPEN_WIFI", reply: "Wi-Fi কমান্ড শনাক্ত হয়েছে।" };
  }
  if (text.includes("bluetooth") || text.includes("ব্লুটুথ")) {
    return { action: "OPEN_BLUETOOTH", reply: "Bluetooth কমান্ড শনাক্ত হয়েছে।" };
  }
  if (text.includes("camera") || text.includes("ক্যামেরা")) {
    return { action: "OPEN_CAMERA", reply: "Camera কমান্ড শনাক্ত হয়েছে।" };
  }
  if (text.includes("flash") || text.includes("ফ্ল্যাশ") || text.includes("টর্চ")) {
    return { action: "TOGGLE_FLASHLIGHT", reply: "Flashlight কমান্ড শনাক্ত হয়েছে।" };
  }
  if (text.includes("time") || text.includes("সময়")) {
    return {
      action: "TELL_TIME",
      reply: `বর্তমান সময়: ${new Date().toLocaleTimeString("bn-BD", { timeZone: "Asia/Dhaka" })}`
    };
  }

  return {
    action: "CUSTOM_TEXT",
    reply: `কমান্ড সংরক্ষিত হয়েছে: "${rawText}"`
  };
}

app.get("/health", (req, res) => {
  res.status(200).json({ status: "ok", uptime: process.uptime() });
});

app.post("/api/command", (req, res) => {
  const { transcript, source = "web" } = req.body || {};
  if (!transcript || typeof transcript !== "string") {
    return res.status(400).json({ error: "transcript আবশ্যক।" });
  }

  const resolved = resolveCommand(transcript);
  const entry = {
    id: Date.now(),
    transcript: transcript.trim(),
    action: resolved.action,
    reply: resolved.reply,
    source,
    timestamp: new Date().toISOString()
  };

  commandLogs.unshift(entry);
  if (commandLogs.length > 50) commandLogs.pop();

  return res.status(201).json(entry);
});

app.get("/api/logs", (req, res) => {
  res.json({ logs: commandLogs });
});

app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
           
