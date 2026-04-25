# CUNY Pathway AI with Groq API

This project recommends the best CUNY college, major, and free resources for a new student.

## How to run in VS Code

### 1. Install dependencies

```bash
npm install
```

### 2. Add your Groq API key

Create a file named `.env` in the main project folder.

Copy this:

```bash
GROQ_API_KEY=your_real_groq_api_key_here
PORT=3001
```

Never upload `.env` to GitHub.

### 3. Run the app

```bash
npm run dev
```

This starts:
- React frontend
- Express backend
- Groq API recommendation route

## Important files

- `server/server.js` = Groq API backend
- `src/main.jsx` = React app
- `src/data/questions.js` = student questions
- `src/data/colleges.js` = college data
- `src/data/resources.js` = free support resources
- `src/logic/recommendColleges.js` = backup scoring if Groq fails

## What the AI does

The Groq prompt requires the AI to:

- Recommend top 3 best-fit CUNY colleges
- Rank them #1, #2, #3
- Give match scores from 0 to 100
- Explain why each college fits
- Suggest best majors
- List key advantages
- Clearly state the best overall choice
- Recommend free resources
- Give strengths, gaps, and action steps
