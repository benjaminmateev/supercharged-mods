import { expect, test } from 'claude-code/testing'

test('the band shows context and rate limits after a turn', async ($, on) => {
  on('turn.complete', () => ({ text: '' }) as never)
  on('session.usage', () => ({
    value: {
      startedAt: 0,
      context: { window: 200000, tokens: 160000, percent: 80 },
      rateLimits: [{ kind: 'seven_day', percentUsed: 30 }],
    },
  }))

  await $.turn.complete({ answer: '' } as never)

  for (const surface of ['terminal', 'desktop'] as const) {
    const ui = await $.ui.mount({
      plugin: 'context-band',
      surface,
      component: 'AbovePrompt',
      props: { hasSurvey: false, isWorking: false, maxRows: 3, bodyColumns: 120 } as never,
    })
    expect(await ui.find({ type: 'Text', text: /Context 80%/ })).toBeDefined()
    expect(await ui.find({ type: 'Text', text: /7d 30% · start a fresh session soon/ })).toBeDefined()
    await ui.unmount()
  }
})
