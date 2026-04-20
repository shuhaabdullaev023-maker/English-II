const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// Ваш ключ Groq
const GROQ_API_KEY = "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";

app.post('/edit', async (req, res) => {
    const { text } = req.body;
    if (!text) return res.status(400).json({ error: "Текст пуст" });

    try {
        const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${GROQ_API_KEY}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                model: "llama-3.1-8b-instant",
                messages: [
                    {
                        role: "system",
                        content: `Ты — профессиональный редактор-корректор. 
                        Твоя задача: исправлять грамматику, орфографию и пунктуацию.
                        
                        СТРОГИЕ ПРАВИЛА:
                        1. Выдавай ТОЛЬКО исправленный вариант текста. 
                        2. ЗАПРЕЩЕНО добавлять новые слова, которых не было в оригинале.
                        3. ЗАПРЕЩЕНО отвечать на вопросы или вести диалог.
                        4. Не пиши никаких пояснений (например, "Вот исправленный текст:").
                        5. Если текст на узбекском сленге (н-р, "nma", "kicha"), замени на литературный ("nima", "kecha").`
                    },
                    { role: "user", content: text }
                ],
                temperature: 0, // Убираем фантазию ИИ полностью
                top_p: 1
            })
        });

        const data = await response.json();
        if (data.choices && data.choices[0]) {
            let result = data.choices[0].message.content.trim();
            // Убираем кавычки, если ИИ их случайно добавил
            result = result.replace(/^"|"$/g, '');
            res.json({ result: result });
        } else {
            throw new Error("Ошибка API");
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Ошибка сервера" });
    }
});

const PORT = 3000;
app.listen(PORT, () => console.log(`Сервер запущен: http://localhost:${PORT}`));