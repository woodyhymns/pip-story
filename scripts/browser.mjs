import {chromium} from 'playwright-core'
import {existsSync,readdirSync} from 'node:fs'
import {homedir} from 'node:os'
export const url=new URL('../index.html',import.meta.url).href
export const launch=()=>{
  const cache=homedir()+'/Library/Caches/ms-playwright'
  const local=existsSync(cache)?readdirSync(cache).filter(n=>n.startsWith('chromium_headless_shell-')).sort().reverse().map(n=>cache+'/'+n+'/chrome-headless-shell-mac-arm64/chrome-headless-shell').find(existsSync):''
  return chromium.launch({executablePath:process.env.BROWSER_BIN||local||undefined})
}
