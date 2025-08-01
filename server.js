const express = require('express');
const multer = require('multer');
const fs = require('fs');
const axios = require('axios');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 3000;

const apiKey = "AIzaSyBqAWmQZvgOdYDeAkjI7uNKANTTaSPrqnc";

app.use(express.static('public'));

const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

app.post('/upload', upload.single('image'), async (req, res) => {
  try {
    const base64Image = req.file.buffer.toString('base64');
    const mimeType = req.file.mimetype;

    const geminiResponse = await axios.post(
      'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent',
      {
        contents: [
          {
            parts: [
              {
                text: "You are a gender prediction AI. Predict the gender (male or female) of the person in this image.",
              },
              {
                inlineData: {
                  mimeType: mimeType,
                  data: base64Image,
                },
              },
            ],
          },
        ],
      },
      {
        headers: {
          'Content-Type': 'application/json',
          'X-Goog-Api-Key': apiKey,
        },
      }
    );

    const prediction = geminiResponse.data.candidates?.[0]?.content?.parts?.[0]?.text || "Could not determine gender.";
    res.json({ result: prediction });
  } catch (err) {
    console.error(err.response?.data || err.message);
    res.status(500).json({ error: "Error during gender prediction." });
  }
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
