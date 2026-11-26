export type Usage = { percent: number; fiveHour?: number; sevenDay?: number }

declare module 'claude-code' {
  interface PluginState {
    'context-band': { usage: Usage | null }
  }
}
