const express = require('express');
const cors    = require('cors');
const Anthropic = require('@anthropic-ai/sdk');

const app  = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json({ limit: '10mb' }));

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

app.get('/', (req, res) => {
  res.json({ status: 'VitaCore API funcionando' });
});

app.post('/scanner', async (req, res) => {
  try {
    const { image, mediaType } = req.body;
    if (!image) return res.status(400).json({ error: 'No image provided' });

    const response = await client.messages.create({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 512,
      messages: [{
        role: 'user',
        content: [
          {
            type: 'image',
            source: { type: 'base64', media_type: mediaType || 'image/jpeg', data: image }
          },
          {
            type: 'text',
            text: 'Lee esta tabla nutricional y extrae los valores. Responde SOLO con JSON válido, sin texto adicional, sin backticks. Formato exacto: {"cals":0,"prot":0,"carb":0,"fat":0,"gramos":100} donde los valores son por porción indicada. Si no puedes leer algún valor usa 0. gramos es el tamaño de la porción en gramos.'
          }
        ]
      }]
    });

    const texto = response.content[0].text;
    res.json({ result: texto });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

app.listen(port, () => console.log(`VitaCore API corriendo en puerto ${port}`));
