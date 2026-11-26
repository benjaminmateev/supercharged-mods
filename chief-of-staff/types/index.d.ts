export type Touched = {
  path: string
  action: 'created' | 'updated'
  isLogged: boolean
}

declare module 'claude-code' {
  interface PluginState {
    'chief-of-staff': {
      touched: Touched[]
      reminders: string[]
    }
  }
}
