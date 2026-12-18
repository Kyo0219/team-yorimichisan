import { readFileSync, writeFileSync } from 'node:fs'

// 配信する JavaScript に使われるライブラリのライセンスを1ファイルにまとめる。
// 依存関係を更新したら、新しいライブラリが増えていないか見直す。
function notice(names, filename = 'LICENSE') {
  const packages = names.map(name => {
    const { version, license, homepage } = JSON.parse(readFileSync(`node_modules/${name}/package.json`, 'utf8'))
    return `${name} ${version} (${license})  ${homepage}`
  })
  const license = readFileSync(`node_modules/${names[0]}/${filename}`, 'utf8').trim()
  return packages.join('\n') + '\n\n' + license
}

const output = [
  'Third-party notices',
  notice(['react', 'react-dom', 'scheduler']),
  notice(['lucide-react']),
  notice(['tslib'], 'LICENSE.txt'),
  notice(['loglevel'], 'LICENSE-MIT'),
  'Apache TVM\nCopyright 2019-2023 The Apache Software Foundation\n\nThis product includes software developed at\nThe Apache Software Foundation (http://www.apache.org/).',
  notice(['@mlc-ai/web-llm', '@mlc-ai/web-runtime', '@mlc-ai/web-tokenizers', '@mlc-ai/web-xgrammar']),
]
writeFileSync('public/licenses.txt', output.join('\n\n' + '-'.repeat(72) + '\n\n') + '\n')
