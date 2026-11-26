import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import type { Usage } from '../types'

const usage = atom({ plugin: 'context-band', key: 'usage' } as const, null)

async function refresh($: EngineInterface): Promise<void> {
  const { context, rateLimits } = await $.session.usage()
  const limit = (kind: string) =>
    rateLimits.find(one => one.kind === kind)?.percentUsed
  const next: Usage = {
    percent: Math.round(context.percent ?? 0),
    fiveHour: limit('five_hour'),
    sevenDay: limit('seven_day'),
  }
  await update($, usage, () => next)
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await refresh($)

    return next(e)
  })

  on('turn.complete', async ($, e, next) => {
    await refresh($)

    return next(e)
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    const now = await read($, usage)

    if (e.props.hasSurvey || now === null) {
      return next(e)
    }

    const { Box, Text } = $.ui.resolve(e)
    const limits = [
      now.fiveHour === undefined ? '' : ` · 5h ${Math.round(now.fiveHour)}%`,
      now.sevenDay === undefined ? '' : ` · 7d ${Math.round(now.sevenDay)}%`,
      now.percent >= 75 ? ' · start a fresh session soon' : '',
    ].join('')

    return (
      <Box>
        <Text color={now.percent >= 75 ? 'red' : now.percent >= 50 ? 'yellow' : 'green'}>
          Context {now.percent}%
        </Text>
        <Text dimColor>{limits}</Text>
      </Box>
    )
  })
}
