import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import type { Touched } from '../types'

// Frontmatter only: lines from the opening --- up to the first closing one.
const PROVENANCE =
  /^---\r?\n(?:(?!---)[^\n]*\n)*?provenance:\s*["']?(human|claude|mixed|external)\b/

const touched = atom({ plugin: 'chief-of-staff', key: 'touched' } as const, [])
const reminders = atom({ plugin: 'chief-of-staff', key: 'reminders' } as const, [])

async function loadReminders($: EngineInterface, file: string): Promise<void> {
  const root = await $.session.cwd()
  const text = await $.fs.read(`${root}/${file}`).catch(() => '')
  const list = text
    .split('\n')
    .filter(line => line.startsWith('- '))
    .map(line => line.slice(2).trim())
  await update($, reminders, () => list)
}

export const register: Register = (on, options) => {
  const logFile = String(options.logFile ?? 'LOG.md')
  const remindersFile = String(options.remindersFile ?? 'REMINDERS.md')
  const showBand = options.band === true
  const needsProvenance = options.requireProvenance !== false
  let lastPrompt = ''

  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'cockpit',
      description: `Standing reminders (${remindersFile}) and the notes changed this session`,
    })
    await loadReminders($, remindersFile)

    return next(e)
  })

  on('prompt.submit', ($, e, next) => {
    lastPrompt = e.text

    return next(e)
  })

  on('tool.call', async ($, e, next) => {
    if (e.tool !== 'Write' && e.tool !== 'Edit') {
      return next(e)
    }

    const root = await $.session.cwd()

    if (!e.file_path.startsWith(`${root}/`)) {
      return next(e)
    }

    const path = e.file_path.slice(root.length + 1)
    const written = e.tool === 'Write' ? e.content : e.new_string

    // Dotfolders (.obsidian, .claude), the log and the reminders file are not notes.
    if (/(^|\/)\./.test(path) || path === logFile || path === remindersFile) {
      return next(e)
    }

    const isNew = !(await $.fs.exists(e.file_path))

    if (needsProvenance && isNew && path.endsWith('.md') && !PROVENANCE.test(written)) {
      return {
        deny: `chief-of-staff: ${path} is a new note without \`provenance:\` (human | claude | mixed | external) in its frontmatter. Add it and write again.`,
      }
    }

    const ran = await next(e)

    if (ran.deny === undefined && ran.isError !== true) {
      const entry: Touched = { path, action: isNew ? 'created' : 'updated', isLogged: false }
      await update($, touched, list =>
        list.some(one => one.path === path)
          ? list.map(one => (one.path === path ? { ...one, isLogged: false } : one))
          : [...list, entry],
      )
    }

    return ran
  })

  on('turn.complete', async ($, e, next) => {
    // A subagent's turn ends inside the main one; the main turn logs for both.
    if (e.agentId !== undefined) {
      return next(e)
    }

    const open = (await read($, touched)).filter(one => !one.isLogged)

    if (open.length > 0) {
      const log = `${await $.session.cwd()}/${logFile}`
      const stamp = (await $.process.run(['date', '+%Y-%m-%d %H:%M'])).stdout.trim()
      // One line per file and day: whatever today's log already names is skipped.
      const today = (await $.process.run(['grep', '-F', `| ${stamp.slice(0, 10)} `, log])).stdout
      const reason = lastPrompt.replace(/[|\r\n]+/g, ' ').trim().slice(0, 80)
      const lines = open
        .filter(one => !today.includes(`| ${one.path} |`))
        .map(one => `| ${stamp} | ${one.action} | ${one.path} | auto (chief-of-staff mod): ${reason || 'session change'} |`)
        .join('\n')
      // Appends, never rewrites: the log may be synced or edited from elsewhere.
      const appended =
        lines === ''
          ? { exitCode: 0, stderr: '' }
          : await $.process.run([
              '/bin/sh',
              '-c',
              '[ ! -s "$2" ] || [ -z "$(tail -c1 "$2")" ] || echo >> "$2"; printf "%s\\n" "$1" >> "$2"',
              'sh',
              lines,
              log,
            ])

      if (appended.exitCode === 0) {
        await update($, touched, list =>
          list.map(one => (open.some(done => done.path === one.path) ? { ...one, isLogged: true } : one)),
        )
      } else {
        $.ui.toast(`chief-of-staff: ${logFile} not written (${appended.stderr.trim()})`)
      }
    }

    await loadReminders($, remindersFile)

    return next(e)
  })

  on('command.run', { command: 'cockpit' }, async $ => {
    await loadReminders($, remindersFile)
    const standing = await read($, reminders)
    const files = await read($, touched)

    return {
      text: [
        '## Standing reminders',
        ...(standing.length === 0 ? [`None. Add "- ..." lines to ${remindersFile}.`] : standing.map(one => `- ${one}`)),
        '',
        '## Changed this session',
        ...(files.length === 0 ? ['Nothing yet.'] : files.map(one => `- ${one.path} (${one.action})`)),
      ].join('\n'),
    }
  })

  if (showBand) {
    on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
      const open = await read($, reminders)

      if (e.props.hasSurvey || open.length === 0) {
        return next(e)
      }

      const { Box, Text } = $.ui.resolve(e)
      const text = open.map(one => `! ${one}`).join(' · ')

      return (
        <Box>
          <Text color="yellow">
            {text.length > e.props.bodyColumns ? `${text.slice(0, Math.max(0, e.props.bodyColumns - 1))}…` : text}
          </Text>
        </Box>
      )
    })
  }
}
