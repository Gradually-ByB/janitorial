import { type ClipboardEvent, useEffect, useRef, useState } from 'react'
import jdcLogo from './img/jdcpartners.png'
import sjaLogo from './img/sja_logo.png'
import heroBg from './img/bg.png'
import { saveResultAsImage } from './saveResultImage'

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

const paths = {
  shuffle: 'M3 6h2c5 0 7 12 12 12h4m-4-4 4 4-4 4M3 18h2c1.8 0 3.2-1.5 4.5-3.6m5-5C15.5 7.3 16.8 6 18 6h3m-4-4 4 4-4 4',
  people: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2m20 0v-2a4 4 0 0 0-3-3.9M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0Zm3-3.9a4 4 0 0 1 0 7.8',
  pin: 'M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Zm-5.5 0a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Z',
  grid: 'M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z',
  office: 'M3 21h18M5 21V8h14v13M3 8l9-5 9 5M9 11v6m6-6v6',
  pac: 'M4 21V5h11v16m0-10h5v10M2 21h20M8 9h3m-3 4h3m-3 4h3',
  school: 'M3 21h18M5 21V10l7-4 7 4v11M12 6V2h5m-7 19v-5h4v5m-3-10h2',
  sun: 'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5m-2 7a5 5 0 1 1-10 0 5 5 0 0 1 10 0Z',
  book: 'M12 20c-2.6-2-6-2.6-10-2V5c4-.6 7.4 0 10 2 2.6-2 6-2.6 10-2v13c-4-.6-7.4 0-10 2Zm0-13v13',
  cap: 'm2 9 10-5 10 5-10 5-10-5Zm4 2v5c3.5 3 8.5 3 12 0v-5m4-2v7',
  ball: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM5.6 5.6l12.8 12.8m0-12.8L5.6 18.4M11 3a9 9 0 0 0 10 10M3 11a9 9 0 0 1 10 10',
  bed: 'M3 19V6m18 13v-7a2 2 0 0 0-2-2h-7v6M3 16h18M6 13V9h3v4H6Z',
  wash: 'M5 3h14v18H5zm0 5h14m-11-2h.1m3 0h.1m4.8 8.5a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
  list: 'M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01',
  arrow: 'M4 12h15m-6-6 6 6-6 6',
  check: 'm5 12 4 4L19 6',
  download: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3',
  plusSquare: 'M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm7 5v8m-4-4h8',
  fullscreen: 'M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3',
  trash: 'M3 6h18M8 6V4h8v2m-9 0 1 14h8l1-14m-7 4v6m4-6v6',
}

type IconName = keyof typeof paths
const zonePalette = {
  green: { cls: 'bg-[#e8f0eb] text-[#275743]', bg: '#e8f0eb', fg: '#275743' },
  blue: { cls: 'bg-[#e8f0eb] text-[#275743]', bg: '#e8f0eb', fg: '#275743' },
  amber: { cls: 'bg-[#e8f0eb] text-[#275743]', bg: '#e8f0eb', fg: '#275743' },
  coral: { cls: 'bg-[#e8f0eb] text-[#275743]', bg: '#e8f0eb', fg: '#275743' },
  purple: { cls: 'bg-[#e8f0eb] text-[#275743]', bg: '#e8f0eb', fg: '#275743' },
} as const

type ZoneColor = keyof typeof zonePalette
const zones: { name: string; count: number; icon: IconName; theme: ZoneColor }[] = [
  { name: '행정동', count: 1, icon: 'office', theme: 'green' },
  { name: 'PAC동', count: 3, icon: 'pac', theme: 'blue' },
  { name: '초등학교', count: 2, icon: 'school', theme: 'amber' },
  { name: '유치원', count: 3, icon: 'sun', theme: 'coral' },
  { name: '중학교', count: 3, icon: 'book', theme: 'green' },
  { name: '고등학교', count: 3, icon: 'cap', theme: 'blue' },
  { name: '체육관', count: 2, icon: 'ball', theme: 'amber' },
  { name: '기숙사 A', count: 1, icon: 'bed', theme: 'purple' },
  { name: '기숙사 B', count: 1, icon: 'bed', theme: 'purple' },
  { name: '기숙사 C', count: 1, icon: 'bed', theme: 'purple' },
  { name: '빨래방', count: 1, icon: 'wash', theme: 'green' },
]
const total = 21
const capacity = zones.reduce((sum, zone) => sum + zone.count, 0)
const initialRoster = Array.from({ length: total }, (_, index) => `참가자 ${String(index + 1).padStart(2, '0')}`).join('\n')
const sample = '양일선 엄선경 윤미옥 정은향 허미숙 김미화 문덕임 이미화 현성열 황성희 오영림 송진영 안영이 김혜경 이영숙 김미숙 현옥희 이근숙 윤복경 우효순 정순선'.split(' ').join('\n')
const emptyRoster = '대상 없음'

function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" className="shrink-0"><path d={paths[name]} /></svg>
}

function shuffle(names: string[]) {
  const pool = [...names]
  const random = new Uint32Array(1)
  for (let i = pool.length - 1; i > 0; i--) {
    const cap = 2 ** 32 - (2 ** 32 % (i + 1))
    do { crypto.getRandomValues(random) } while (random[0] >= cap)
    const j = random[0] % (i + 1)
      ;[pool[i], pool[j]] = [pool[j], pool[i]]
  }
  return pool
}

const panel = 'min-w-0 rounded-2xl border border-line bg-white shadow-[0_2px_8px_#26352d08]'
const secondaryButton = 'inline-flex min-h-10 items-center justify-center gap-2 rounded-lg px-2.5 text-sm font-semibold text-accent hover:bg-[#edf3ef]'
const rosterButton = 'inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg border px-2.5 text-[13px] font-semibold shadow-[0_1px_2px_#26352d12] transition-colors active:translate-y-px disabled:cursor-wait disabled:opacity-50'

export default function App() {
  const [roster, setRoster] = useState(initialRoster)
  const [result, setResult] = useState<string[][] | null>(null)
  const [isDrawing, setIsDrawing] = useState(false)
  const [notice, setNotice] = useState('')
  const [saveNotice, setSaveNotice] = useState('')
  const [round, setRound] = useState(0)
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null)
  const [showInstallHelp, setShowInstallHelp] = useState(false)
  const [isStandalone, setIsStandalone] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const heading = useRef<HTMLHeadingElement>(null)
  const field = useRef<HTMLInputElement>(null)
  const canUseFullscreen = typeof document !== 'undefined' && typeof document.documentElement.requestFullscreen === 'function'

  useEffect(() => {
    const standalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      window.matchMedia('(display-mode: fullscreen)').matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true
    setIsStandalone(standalone)

    const onBeforeInstall = (event: Event) => {
      event.preventDefault()
      setInstallPrompt(event as BeforeInstallPromptEvent)
    }
    const onInstalled = () => {
      setInstallPrompt(null)
      setShowInstallHelp(false)
      setIsStandalone(true)
    }
    const onFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement))
    }

    window.addEventListener('beforeinstallprompt', onBeforeInstall)
    window.addEventListener('appinstalled', onInstalled)
    document.addEventListener('fullscreenchange', onFullscreenChange)
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall)
      window.removeEventListener('appinstalled', onInstalled)
      document.removeEventListener('fullscreenchange', onFullscreenChange)
    }
  }, [])

  async function addShortcut() {
    if (installPrompt) {
      await installPrompt.prompt()
      const choice = await installPrompt.userChoice
      if (choice.outcome === 'accepted') {
        setInstallPrompt(null)
        setShowInstallHelp(false)
      }
      return
    }
    setShowInstallHelp((prev) => !prev)
  }

  async function toggleFullscreen() {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen()
      } else {
        await document.exitFullscreen()
      }
    } catch {
      setShowInstallHelp(true)
    }
  }
  const rosterEntries = roster === emptyRoster ? [] : roster.split('\n')
  const rosterSlotCount = Math.max(total, rosterEntries.length)
  const rosterColumns = 3
  const rosterRows = Math.ceil(rosterSlotCount / rosterColumns)
  const names = rosterEntries.map((line) => line.trim()).filter((name) => name && name !== emptyRoster)
  const remaining = total - names.length
  const valid = remaining === 0

  function update(value: string) {
    setRoster(value)
    setResult(null)
    setNotice('')
    setSaveNotice('')
  }

  function updateRosterEntry(index: number, value: string) {
    const entries = roster === emptyRoster ? [] : roster.split('\n')
    while (entries.length <= index) entries.push('')
    entries[index] = value
    update(entries.join('\n'))
  }

  function pasteRoster(event: ClipboardEvent<HTMLInputElement>, startIndex: number) {
    const pasted = event.clipboardData.getData('text')
    if (!/[\r\n\t]/.test(pasted)) return
    event.preventDefault()

    const pastedNames = pasted.split(/[\r\n\t]+/).map((name) => name.trim()).filter((name) => name && name !== emptyRoster)
    const entries = roster === emptyRoster ? [] : roster.split('\n')
    pastedNames.forEach((name, offset) => {
      const index = startIndex + offset
      while (entries.length <= index) entries.push('')
      entries[index] = name
    })
    update(entries.join('\n'))
  }

  function clearRoster() {
    update(emptyRoster)
    field.current?.focus()
  }

  function draw() {
    if (!valid) {
      field.current?.focus()
      return
    }
    if (isDrawing) return

    const pool = shuffle(names)
    let offset = 0
    const assignments = zones.map(({ count }) => {
      const group = pool.slice(offset, offset + count)
      offset += count
      return group
    })
    setIsDrawing(true)
    setResult(null)
    setSaveNotice('')
    setNotice('참가자를 구역별로 나누고 있습니다.')
    window.setTimeout(() => {
      setResult(assignments)
      setRound((previous) => previous + 1)
      setIsDrawing(false)
      setNotice(`추첨 완료: ${capacity}명 배치`)
      requestAnimationFrame(() => {
        heading.current?.focus({ preventScroll: true })
        heading.current?.scrollIntoView({
          behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
          block: 'start',
        })
      })
    }, 2700)
  }

  async function saveImage() {
    if (!result) return
    try {
      await saveResultAsImage({
        items: zones.map(({ name, count, icon, theme }, index) => ({
          name,
          count,
          iconPath: paths[icon],
          badgeBg: zonePalette[theme].bg,
          badgeFg: zonePalette[theme].fg,
          members: result[index],
        })),
        total,
        round,
        checkIconPath: paths.check,
      })
      setSaveNotice('추첨 결과를 이미지로 저장했습니다.')
    } catch {
      setSaveNotice('이미지 저장에 실패했습니다. 잠시 후 다시 시도해 주세요.')
    }
  }

  return (
    <div className="min-h-dvh">
      <header className="border-b border-line bg-[#fbfaf7]">
        <div className="mx-auto flex min-h-[68px] max-w-[1280px] flex-wrap items-center justify-between gap-x-3 gap-y-2 px-4 py-2 sm:px-7 lg:px-10">
          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
            <div className="flex shrink-0 items-center gap-2.5 rounded-lg border border-[#e5e3dc] bg-white px-2.5 py-1.5">
              <img
                src={jdcLogo}
                alt="JDC partners"
                className="h-5 w-auto object-contain sm:h-6"
              />
              <span aria-hidden="true" className="h-5 w-px bg-[#e5e3dc]" />
              <img
                src={sjaLogo}
                alt="St. Johnsbury Academy Jeju"
                className="h-6 w-auto object-contain sm:h-7"
              />
            </div>
          </div>
          {!isStandalone && (
            <div className="flex items-center gap-1.5">
              {canUseFullscreen && (
                <button
                  type="button"
                  onClick={toggleFullscreen}
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-line bg-white px-2.5 py-1.5 text-xs font-semibold text-muted hover:bg-[#f3f3ef] sm:hidden"
                >
                  <Icon name="fullscreen" size={14} />
                  {isFullscreen ? '창 모드' : '전체 화면'}
                </button>
              )}
              <button
                type="button"
                onClick={addShortcut}
                aria-expanded={installPrompt ? undefined : showInstallHelp}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-[#cad9ce] bg-[#eef4ef] px-2.5 py-1.5 text-xs font-semibold text-accent hover:bg-[#e4eee6]"
              >
                <Icon name="plusSquare" size={14} />
                단축아이콘 추가
              </button>
            </div>
          )}
        </div>
        {showInstallHelp && !isStandalone && (
          <div className="border-t border-line bg-[#f4f5f0] px-4 py-3 text-xs leading-5 text-[#3e5147] sm:px-7 lg:px-10">
            <div className="mx-auto flex max-w-[1280px] items-start justify-between gap-3">
              <div className="space-y-1 break-keep">
                <p className="font-bold text-accent">홈 화면에 추가하면 앱처럼 바로 열 수 있습니다.</p>
                <p>• <strong>갤럭시 / 안드로이드</strong>: 브라우저 메뉴(⋮ 또는 ≡) → <strong>현재 페이지 추가 / 앱 설치 → 홈 화면</strong></p>
                <p>• <strong>아이폰 (Safari)</strong>: 화면 아래/위 공유 버튼(□↑) → <strong>홈 화면에 추가</strong></p>
              </div>
              <button
                type="button"
                onClick={() => setShowInstallHelp(false)}
                className="shrink-0 rounded-lg px-2 py-1 font-bold text-muted hover:bg-white"
              >
                닫기
              </button>
            </div>
          </div>
        )}
      </header>

      <main className="mx-auto max-w-[1280px] px-4 pb-10 pt-7 sm:px-7 sm:pt-9 lg:px-10">
        <section className="relative isolate overflow-hidden rounded-2xl border border-[#dfe1da] bg-[#dce7dd]">
          <img src={heroBg} alt="" aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 size-full object-cover object-center" />
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-r from-[#f5f6f2]/78 via-[#f5f6f2]/56 to-[#f5f6f2]/25" />
          <div className="relative z-20 flex min-h-[230px] flex-col justify-between gap-5 px-4 py-5 sm:min-h-[200px] sm:flex-row sm:items-end sm:px-6 sm:py-6">
            <div>
              <h1 className="text-[30px] leading-tight font-bold tracking-[-.04em] text-[#25332c] sm:text-[36px]">환경팀 인원 배치</h1>
              <p className="mt-2 max-w-[620px] text-sm leading-6 break-keep text-[#4f6256] sm:text-[15px]">참가자 이름을 확인하고, 각 구역 정원에 맞춰 배치해 주세요.</p>
            </div>
            <dl className="grid grid-cols-3 divide-x divide-[#dfe1da] rounded-xl border border-[#dce1da] bg-[#fbfcf9]/90 sm:min-w-[370px]">
              {([
                ['참가 인원', total, '명'],
                ['배치 구역', zones.length, '곳'],
                ['전체 정원', capacity, '명'],
              ] as const).map(([label, value, unit]) => (
                <div key={label} className="flex min-w-0 flex-col items-start gap-1.5 px-3 py-2.5 sm:px-4 sm:py-3">
                  <div className="min-w-0">
                    <dt className="text-xs leading-snug font-medium break-keep text-muted sm:text-[13px]">{label}</dt>
                    <dd className="mt-1 flex items-baseline gap-1 text-[22px] leading-none font-bold tracking-tight tabular-nums text-[#26352d] sm:text-[24px]">{value}<span className="text-xs font-semibold text-muted">{unit}</span></dd>
                  </div>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <div className="mt-5 grid items-start gap-4 md:grid-cols-[minmax(310px,0.76fr)_minmax(0,1.4fr)] lg:mt-6 lg:gap-5">
          <section className={`${panel} p-4 sm:p-5 lg:p-6`} aria-labelledby="roster-heading">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-xs font-semibold text-muted">명단 입력</p>
                <h2 id="roster-heading" className="mt-1 text-[21px] leading-tight font-bold tracking-[-.035em] text-[#26352d]">참가자 명단</h2>
              </div>
              <span className="rounded-lg bg-[#eef4ef] px-3 py-2 text-sm font-bold tabular-nums text-accent">{names.length} / {total}명</span>
            </div>
            <p id="roster-help" className="mt-2 text-sm leading-6 break-keep text-muted">각 칸에 한 명씩 입력하거나, 여러 줄 명단을 붙여넣으세요. 7명씩 3열로 표시됩니다.</p>
            <div className="mt-1 flex items-center">
              <div className="flex w-full flex-wrap items-center justify-between gap-1.5">
                <button type="button" disabled={isDrawing} className={`${rosterButton} border-[#b9cdbf] bg-[#eef4ef] text-accent hover:bg-[#e2ece4]`} onClick={() => { update(sample); field.current?.focus() }}><Icon name="list" size={15} />팀원 명단 불러오기</button>
                <button type="button" disabled={isDrawing} className={`${rosterButton} border-[#d5ddd7] bg-white text-[#536157] hover:bg-[#f3f6f3]`} onClick={clearRoster}><Icon name="trash" size={15} />비우기</button>
              </div>
            </div>
            <div className="relative mt-2 rounded-lg border border-[#d5d9d2] bg-[#f7f9f6] p-1.5">
              <div
                aria-hidden={isDrawing || undefined}
                className={`grid grid-flow-col grid-cols-3 gap-1.5 transition-[filter,opacity] duration-300 ${isDrawing ? 'blur-[3px] opacity-45' : ''}`}
                style={{ gridTemplateRows: `repeat(${rosterRows}, minmax(0, auto))` }}
              >
                {Array.from({ length: rosterSlotCount }, (_, index) => {
                  const number = String(index + 1).padStart(2, '0')
                  const value = rosterEntries[index] ?? ''
                  return (
                    <label key={index} className="flex min-w-0 items-center gap-1.5 rounded-md border border-[#e2e8e2] bg-white px-1.5 py-1 focus-within:border-accent focus-within:ring-1 focus-within:ring-[#20563f26]">
                      <span aria-hidden="true" className="grid size-5 shrink-0 place-items-center rounded bg-[#eef4ef] text-[9px] font-bold tabular-nums text-accent">{number}</span>
                      <input
                        ref={index === 0 ? field : undefined}
                        type="text"
                        value={value}
                        disabled={isDrawing}
                        onChange={(event) => updateRosterEntry(index, event.target.value)}
                        onPaste={(event) => pasteRoster(event, index)}
                        aria-label={`참가자 ${number} 이름`}
                        aria-describedby={valid ? 'roster-help roster-count' : 'roster-help roster-count roster-warning'}
                        aria-invalid={!value.trim() || undefined}
                        placeholder="이름 입력"
                        autoComplete="off"
                        className="min-w-0 w-full border-0 bg-transparent py-1 text-[12px] font-medium text-[#26352d] outline-none placeholder:text-[#9aa39c]"
                      />
                    </label>
                  )
                })}
              </div>
              {isDrawing && (
                <div aria-hidden="true" className="absolute inset-1.5 z-10 flex items-center justify-center rounded-md bg-white/35">
                  <div className="flex items-center gap-2.5 rounded-full border border-[#c9d9cd] bg-white/95 px-4 py-2.5 text-sm font-bold text-accent shadow-[0_4px_16px_#26352d18]">
                    <span className="grid size-8 place-items-center rounded-full bg-[#e8f0eb]">
                      <span className="draw-shuffle"><Icon name="shuffle" size={18} /></span>
                    </span>
                    <span>이름을 섞고 있어요</span>
                  </div>
                </div>
              )}
            </div>
            <div id="roster-count" className="mt-3 flex flex-wrap items-center justify-between gap-1 text-sm text-muted">
              <span className={valid ? 'inline-flex items-center gap-1 font-semibold text-[#275743]' : ''}>{valid && <Icon name="check" size={16} />}{valid ? '추첨할 수 있습니다' : '현재 입력 인원'}</span>
              <span className="tabular-nums"><strong className="text-[#26352d]">{names.length}</strong> / {total}명</span>
            </div>
            <progress aria-label="명단 입력 진행률" value={Math.min(names.length, total)} max={total} className="mt-2 block h-1.5 w-full overflow-hidden rounded-full appearance-none bg-[#e9ece7] [&::-moz-progress-bar]:rounded-full [&::-moz-progress-bar]:bg-accent [&::-webkit-progress-bar]:bg-[#e9ece7] [&::-webkit-progress-value]:rounded-full [&::-webkit-progress-value]:bg-accent" />
            <div id="roster-warning" role="status" aria-atomic="true">
              {!valid && (
                <p className="mt-3 rounded-lg border border-[#efd4cd] bg-[#fff7f4] px-3 py-2 text-sm leading-5 break-keep text-[#7d4034]">
                  <strong>{remaining > 0 ? `참가자가 ${remaining}명 부족합니다.` : `참가자가 ${-remaining}명 초과되었습니다.`}</strong>{' '}
                  {remaining > 0 ? `이름을 ${remaining}명 더 입력하면 추첨할 수 있습니다.` : `이름을 ${-remaining}명 삭제하면 추첨할 수 있습니다.`}
                </p>
              )}
            </div>
            <button type="button" onClick={draw} disabled={isDrawing} aria-busy={isDrawing || undefined} aria-describedby={valid ? undefined : 'roster-warning'} className={`mt-4 flex min-h-12 w-full items-center justify-center gap-2 rounded-lg px-5 py-2.5 text-[15px] font-bold text-white outline-accent disabled:cursor-wait ${isDrawing ? 'draw-gradient-button' : 'bg-accent hover:bg-[#194632]'}`}>
              <span className={isDrawing ? 'draw-shuffle' : ''}><Icon name="shuffle" size={18} /></span>{isDrawing ? '참가자를 섞는 중…' : result ? '다시 추첨하기' : '인원 배치 추첨'}
            </button>
            <p className="mt-3 text-center text-xs leading-5 text-muted">{isDrawing ? '잠시만 기다려 주세요. 각 구역에 이름을 배치하고 있습니다.' : '각 구역의 정원에 맞춰 무작위로 배치합니다.'}</p>
            <p role="status" className="mt-1 text-center text-xs leading-5 text-muted">{notice || '새로 고침하면 입력 내용이 초기화됩니다.'}</p>
          </section>

          <section className={`${panel} p-4 sm:p-5 lg:p-6`} aria-labelledby="zones-heading">
            <div className="mb-4 flex flex-wrap items-end justify-between gap-x-3 gap-y-2">
              <div>
                <p className="text-xs font-semibold text-muted">배치 현황</p>
                <h2 id="zones-heading" tabIndex={-1} ref={heading} className="mt-1 scroll-mt-4 rounded text-[21px] leading-tight font-bold tracking-[-.035em] text-[#26352d] outline-offset-4 focus:outline-2 focus:outline-accent">{isDrawing ? '구역별 배치 중' : result ? '구역별 추첨 결과' : '구역별 배치 현황'}</h2>
              </div>
              {result
                ? <button type="button" className={`${secondaryButton} border border-line`} onClick={saveImage}><Icon name="download" size={16} /> 결과 이미지 저장</button>
                : <span className="text-sm font-medium text-muted">{isDrawing ? '이름을 섞고 있습니다' : `총 ${zones.length}개 구역 · 정원 ${capacity}명`}</span>}
            </div>
            <div aria-live="polite" className={`mb-4 flex flex-wrap items-center justify-between gap-1.5 rounded-lg px-3 py-2.5 text-sm text-[#3d5547] ${isDrawing ? 'draw-gradient-status' : 'bg-[#f2f5f0]'}`}>
              <span className="inline-flex items-center gap-1.5 font-semibold">{isDrawing ? <span className="draw-shuffle"><Icon name="shuffle" size={16} /></span> : <Icon name="check" size={16} />}{isDrawing ? '참가자를 구역별로 배치하고 있습니다' : result ? `${total}명 배치 완료` : `${total}명 배치 예정`}</span>
              {result && <span className="tabular-nums text-xs font-medium text-muted">{round}회차</span>}
            </div>
            {result && <p role="status" className={saveNotice ? 'mb-3 text-sm font-semibold text-accent' : 'sr-only'}>{saveNotice}</p>}
            <ul className="grid gap-2 min-[480px]:grid-cols-2 xl:grid-cols-3 lg:gap-2.5">
              {zones.map(({ name, count, icon, theme }, index) => (
                <li key={name} className={`min-w-0 rounded-xl border p-3 transition-colors ${isDrawing ? 'border-[#d1ded4] bg-[#fbfcfa]' : 'border-[#e2e5df] bg-white hover:border-[#c8d6cc]'}`}>
                  <div className="flex items-center justify-between gap-2">
                    <span className={`grid size-8 shrink-0 place-items-center rounded-lg ${zonePalette[theme].cls}`}><Icon name={icon} size={17} /></span>
                    <span className="shrink-0 rounded-md bg-[#f1f3ef] px-2 py-1 text-xs font-semibold text-[#536157] tabular-nums">정원 {count}명</span>
                  </div>
                  <p className="mt-2 text-sm leading-5 font-semibold break-keep text-[#2c3932]">{name}</p>
                  {isDrawing && (
                    <ul aria-hidden="true" className="mt-2 grid gap-1 border-t border-[#e9ebe6] pt-2" style={{ gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))` }}>
                      {Array.from({ length: count }, (_, slot) => (
                        <li key={slot} className="draw-gradient-tile h-8 rounded-md border border-[#b9cdbf]" style={{ animationDelay: `${((index * 70) + (slot * 120)) % 800}ms` }} />
                      ))}
                    </ul>
                  )}
                  {result && (
                    <ul className="mt-2 grid gap-1 border-t border-[#e9ebe6] pt-2" style={{ gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))` }}>
                      {result[index].map((person, i) => (
                        <li key={i} className="min-w-0 rounded-md border border-[#b9cdbf] bg-[#dce8df] px-1.5 py-1.5 text-center text-[13px] font-bold leading-5 text-[#183a2b] [overflow-wrap:anywhere]">{person}</li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
            </ul>
          </section>
        </div>
      </main>
      <footer className="mx-auto max-w-[1280px] px-4 pb-8 pt-2 text-xs text-muted sm:px-7 lg:px-10">
        <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-2 border-t border-[#dfe1da] pt-4">
          <p className="break-keep">&copy; 2026 국제학교 지원처</p>
        </div>
      </footer>
    </div>
  )
}
