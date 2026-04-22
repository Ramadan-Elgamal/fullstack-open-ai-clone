require("dotenv").config();
const express = require("express");
const axios = require("axios");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 3000;
const OPENAI_API_KEY = process.env.OPENAI_API_KEY;

app.use(cors());
app.use(express.json());
app.use(express.static("public"));

app.post("/api/chat", async (req, res) => {
  try {
    const { messages, model = "gpt-4o-mini" } = req.body;

    if (messages.length === 0) {
      return res.status(400).json({ error: "Messages array cannot be empty" });
    }

    const validModels = [
      "gpt-4o-mini",
      "gpt-4o",
      "gpt-4-turbo",
      "gpt-3.5-turbo",
    ];
    if (!validModels.includes(model)) {
      return res.status(400).json({ error: `Invalid model: ${model}` });
    }

    const response = await axios.post(
      "https://api.openai.com/v1/chat/completions",
      {
        model: model,
        messages: messages,
        temperature: 0.7,
        max_tokens: 2000,
      },
      {
        headers: {
          Authorization: `Bearer ${OPENAI_API_KEY}`,
          "Content-Type": "application/json",
        },
      },
    );

    const assistantMessage = response.data.choices[0].message.content;
    res.json({ message: assistantMessage });
  } catch (error) {
    console.error(
      "Error calling OpenAI API:",
      error.response?.data || error.message,
    );

    if (error.response?.status === 401) {
      return res.status(401).json({ error: "Invalid API key" });
    }

    res.status(500).json({
      error:
        "Server error: " +
        (error.response?.data?.error?.message || error.message),
    });
  }
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
  console.log("Chat endpoint: POST /api/chat");
});
