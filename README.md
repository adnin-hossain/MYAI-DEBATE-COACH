# AI Debate Coach
CSE 327 project: practise debates against an AI and get scored feedback.

## Run
1. `npm install`
2. Copy `.env.example` to `.env` and add your Supabase URL and anon key.
3. `supabase secrets set OPENAI_API_KEY=...` then `supabase functions deploy debate`
4. `npm run dev`

## Still to do
Testing and deployment. Run `supabase/migrations/001_sessions.sql` in the Supabase SQL editor before saving reports.

## Features
- Choose a topic, side and difficulty level
- Debate an AI opponent that challenges weak claims
- Type your argument or speak it
- See word count, speaking speed and filler words
- Get scores for logic, relevance, evidence, persuasiveness and rebuttal

## Tech stack
- React, TypeScript and Vite
- Supabase Edge Functions and PostgreSQL
- OpenAI API
- Web Speech API

## Project structure
- `src/App.tsx`: debate screen
- `src/lib`: API, speech and metrics helpers
- `supabase/functions/debate`: AI opponent and evaluation
- `supabase/migrations`: database schema
