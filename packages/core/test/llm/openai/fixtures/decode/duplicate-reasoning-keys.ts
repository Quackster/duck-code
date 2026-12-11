import type { OpenAIDecodeFixture } from '../types';

export default {
  name: 'duplicate-reasoning-keys',
  chunks: [
    { choices: [{ delta: { reasoning_content: 'We', reasoning: 'We' } }] },
    { choices: [{ delta: { reasoning_content: ' need', reasoning: ' need' } }] },
    { choices: [{ delta: { content: 'OK' } }] },
    { choices: [{ delta: {}, finish_reason: 'stop' }] },
  ],
  expected: [
    { type: 'part', part: { type: 'think', think: 'We', reasoningKey: 'reasoning_content' } },
    { type: 'part', part: { type: 'think', think: ' need', reasoningKey: 'reasoning_content' } },
    { type: 'part', part: { type: 'text', text: 'OK' } },
    { type: 'finish', finish: { finishReason: 'completed', rawFinishReason: 'stop' } },
  ],
  replay: {
    response: {
      choices: [{
        message: { reasoning_content: 'We need', reasoning: 'We need', content: 'OK' },
        finish_reason: 'stop',
      }],
    },
    expected: [
      { type: 'part', part: { type: 'think', think: 'We need', reasoningKey: 'reasoning_content' } },
      { type: 'part', part: { type: 'text', text: 'OK' } },
      { type: 'finish', finish: { finishReason: 'completed', rawFinishReason: 'stop' } },
    ],
  },
} satisfies OpenAIDecodeFixture;
