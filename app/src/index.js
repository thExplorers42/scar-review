export { handler } from './resolvers';
import api, { route } from '@forge/api';
import { chat } from '@forge/llm';

// Probe: log the comment event shape and test Forge LLM access.
export const onComment = async (event) => {
  const c = event.comment || {};
  console.log('comment event', JSON.stringify({
    issue: event.issue?.key, commentId: c.id, authorType: c.author?.accountType,
    jsdPublic: c.jsdPublic, visibility: c.visibility, bodyType: typeof c.body,
  }));
  console.log('comment body sample', JSON.stringify(c.body).slice(0, 600));
  try {
    const t0 = Date.now();
    const r = await chat({
      model: 'claude-haiku-5-5',
      messages: [{ role: 'user', content: 'Reply with the single word: ready' }],
      max_completion_tokens: 20,
    });
    console.log('llm ok', Date.now() - t0, 'ms', JSON.stringify(r.choices?.[0]?.message?.content), JSON.stringify(r.usage));
  } catch (err) {
    console.error('llm failed', err?.message, JSON.stringify(err?.context || {}).slice(0, 500));
  }
};
