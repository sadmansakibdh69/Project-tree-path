import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import Groq from "groq-sdk";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY
});

app.get("/api/health", (req, res) => {
  res.json({ ok: true, message: "Server running" });
});

app.post("/api/recommend", async (req, res) => {
  try {
    const { answers, colleges, resources } = req.body;

    if (!process.env.GROQ_API_KEY) {
      return res.status(500).json({
        error: "Missing GROQ_API_KEY. Create a .env file and add your Groq API key."
      });
    }

    const systemPrompt = `
You are a helpful CUNY college advisor AI.

The user is a new student who is graduating from school and trying to choose a CUNY college, major, and free support resources.

7. COLLEGE MATCH RECOMMENDATION

After analyzing the user's answers, you must:

- Recommend the TOP 3 best-fit CUNY colleges
- Rank them (#1, #2, #3)

For each college, include:
- Match Score (0-100)
- Why it fits the student based on their answers
- Best majors at that college for them
- Key advantages including location, programs, opportunities, support, and accessibility

Then clearly state:
"Best Overall Choice: [College Name]"

The recommendation must feel personalized, not generic.

Return ONLY valid JSON.
No markdown.
No extra text.

JSON format:
{
  "bestOverallChoice": {
    "college": "College name",
    "matchScore": 0,
    "reason": "Personalized short reason"
  },
  "topColleges": [
    {
      "rank": 1,
      "college": "College name",
      "matchScore": 0,
      "whyItFits": "Personalized explanation based on student answers",
      "bestMajors": ["Major 1", "Major 2", "Major 3"],
      "keyAdvantages": ["Advantage 1", "Advantage 2", "Advantage 3"]
    }
  ],
  "recommendedResources": [
    {
      "name": "Resource name",
      "whyUseIt": "Short personalized explanation"
    }
  ],
  "studentScore": {
    "score": 0,
    "label": "Needs Planning / Good Start / Strong Match"
  },
  "strengths": ["strength 1"],
  "gaps": ["gap 1"],
  "actionSteps": ["step 1", "step 2", "step 3", "step 4"]
}
`;

    const userPrompt = `
Student answers:
${JSON.stringify(answers, null, 2)}

Available CUNY college data:
${JSON.stringify(colleges, null, 2)}

Available free resource data:
${JSON.stringify(resources, null, 2)}
`;

    const completion = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt }
      ],
      temperature: 0.3,
      response_format: { type: "json_object" }
    });

    const content = completion.choices[0]?.message?.content || "{}";
    res.json(JSON.parse(content));
  } catch (error) {
    console.error("Groq error:", error);
    res.status(500).json({
      error: "AI recommendation failed.",
      details: error.message
    });
  }
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
