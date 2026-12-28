const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  try {
    const { mode, topic, side, level, turns } = await req.json();
    const system = mode === 'report'
      ? `Judge the user's debate on "${topic}" (their side: ${side}). Reply as JSON: {"logic":0-10,"relevance":0-10,"evidence":0-10,"persuasiveness":0-10,"clarity":0-10,"rebuttal":0-10,"strengths":"","weaknesses":"","advice":""}`
      : `You are a ${level} debate opponent. Topic: "${topic}". The user argues ${side}; argue the other side. Challenge weak claims and end with one question. Under 120 words.`;
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${Deno.env.get('OPENAI_API_KEY')}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: Deno.env.get('OPENAI_MODEL') ?? 'gpt-4o-mini',
        messages: [{ role: 'system', content: system }, ...turns],
        ...(mode === 'report' && { response_format: { type: 'json_object' } }),
      }),
    });
    if (!res.ok) throw new Error(`OpenAI error ${res.status}`);
    const data = await res.json();
    return Response.json({ reply: data.choices[0].message.content }, { headers: cors });
  } catch (e) {
    return Response.json({ error: String(e) }, { status: 500, headers: cors });
  }
});
