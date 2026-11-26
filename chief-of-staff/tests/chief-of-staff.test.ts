import { expect, mock, test } from 'claude-code/testing'
import type { On } from 'claude-code'

const ROOT = '/home/me/notes'

// The world beneath the mod: no file exists yet, every tool call succeeds,
// and every process run is recorded.
function world(on: On, logged = '') {
  const tools: string[] = []
  const runs: (readonly string[])[] = []
  mock.store(on)
  on('turn.complete', () => ({ text: '' }) as never)
  on('session.cwd', () => ({ value: ROOT }) as never)
  on('fs.exists', () => ({ value: false }))
  on('fs.read', () => ({ value: '# Reminders\n- Send invoices\n- Call Sam\ntext\n' }) as never)
  on('process.run', ($, e) => {
    runs.push(e.argv)

    return { value: { exitCode: 0, stdout: e.argv[0] === 'grep' ? logged : '2026-10-07 20:00\n', stderr: '', isStdoutTruncated: false, isStderrTruncated: false } }
  })
  on('tool.call', (_$, e) => {
    tools.push(e.tool)

    return { result: {} as never }
  })

  return { tools, runs }
}

test('a new note needs provenance, and a written one is logged once', async ($, on) => {
  const { tools, runs } = world(on)
  const note = `${ROOT}/Projects/Note.md`

  const bare = await $.tool.call({
    tool: 'Write',
    file_path: note,
    content: '# Note\n\n---\nprovenance: claude\n---',
  })
  expect(bare.deny).toMatch(/provenance/)
  expect(tools).toEqual([])

  await $.tool.call({ tool: 'Write', file_path: note, content: '---\nprovenance: claude\n---\n# Note' })
  await $.tool.call({ tool: 'Write', file_path: '/tmp/elsewhere.md', content: '# Outside' })
  await $.tool.call({ tool: 'Write', file_path: `${ROOT}/.obsidian/x.md`, content: 'x' })
  expect(tools).toEqual(['Write', 'Write', 'Write'])

  const appends = () => runs.filter(argv => argv[0] === '/bin/sh')
  await $.turn.complete({ answer: '' } as never)
  expect(appends()).toHaveLength(1)
  expect(appends()[0]?.[4]).toBe(
    '| 2026-10-07 20:00 | created | Projects/Note.md | auto (chief-of-staff mod): session change |',
  )
  expect(appends()[0]?.[5]).toBe(`${ROOT}/LOG.md`)

  await $.turn.complete({ answer: '' } as never)
  expect(appends()).toHaveLength(1)
})

test('a log entry written today by Claude replaces the automatic one', async ($, on) => {
  const { runs } = world(on, '| 2026-10-07 19:00 | created | Inbox/Idea.md | captured from chat |\n')

  await $.tool.call({ tool: 'Write', file_path: `${ROOT}/Inbox/Idea.md`, content: '---\nprovenance: human\n---\nIdea' })
  await $.turn.complete({ answer: '' } as never)

  expect(runs.filter(argv => argv[0] === '/bin/sh')).toHaveLength(0)
})

test('provenance can be switched off', { options: { requireProvenance: false } }, async ($, on) => {
  const { tools } = world(on)

  const result = await $.tool.call({ tool: 'Write', file_path: `${ROOT}/Plain.md`, content: '# Plain' })

  expect(result.deny).toBeUndefined()
  expect(tools).toEqual(['Write'])
})

test('/cockpit lists reminders and changed notes', async ($, on) => {
  world(on)
  on('command.register', () => ({ value: {} as never }))
  on('session.start', (_$, e) => ({ cwd: e.cwd }) as never)

  await $.session.start({ cwd: ROOT } as never)
  await $.tool.call({ tool: 'Write', file_path: `${ROOT}/A.md`, content: '---\nprovenance: human\n---' })
  const out = await $.command.run({ command: 'cockpit', args: '' } as never)

  expect(out.text).toBe(
    '## Standing reminders\n- Send invoices\n- Call Sam\n\n## Changed this session\n- A.md (created)',
  )
})

test('the band is off by default and draws reminders when on', { options: { band: true } }, async ($, on) => {
  world(on)
  on('command.register', () => ({ value: {} as never }))
  on('session.start', (_$, e) => ({ cwd: e.cwd }) as never)
  await $.session.start({ cwd: ROOT } as never)

  const ui = await $.ui.mount({
    plugin: 'chief-of-staff',
    surface: 'terminal',
    component: 'AbovePrompt',
    props: { hasSurvey: false, isWorking: false, maxRows: 3, bodyColumns: 120 } as never,
  })
  expect(await ui.find({ type: 'Text', text: /! Send invoices · ! Call Sam/ })).toBeDefined()
  await ui.unmount()
})
