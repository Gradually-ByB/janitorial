import { useEffect, useRef, useState } from 'react'
import jdcLogo from './img/jdcpartners.png'
import sjaLogo from './img/sja_logo.png'
import heroBg from './img/bg.jpeg'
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
}

type IconName = keyof typeof paths
const zonePalette = {
  green: { cls: 'bg-[#e7f3ee] text-[#285d50]', bg: '#e7f3ee', fg: '#285d50' },
  blue: { cls: 'bg-[#e8eef9] text-[#355485]', bg: '#e8eef9', fg: '#355485' },
  amber: { cls: 'bg-[#fcf0dc] text-[#79501b]', bg: '#fcf0dc', fg: '#79501b' },
  coral: { cls: 'bg-[#fbebe7] text-[#904d42]', bg: '#fbebe7', fg: '#904d42' },
  purple: { cls: 'bg-[#efedf9] text-[#5d4d8b]', bg: '#efedf9', fg: '#5d4d8b' },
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
const sample = '양일선 엄선경 윤미옥 정은향 허미숙 김미화 문덕임 이미화 현성열 황성희 오영림 송진영 안영이 김혜경 정순선 이영숙 김미숙 현옥희 이근숙 윤복경 우효순'.split(' ').join('\n')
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

const panel = 'min-w-0 rounded-3xl border border-line bg-white shadow-[0_4px_18px_#28194908]'
const secondaryButton = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-2.5 text-sm font-bold text-accent hover:bg-[#efebfc]'

export default function App() {
  const [roster, setRoster] = useState(initialRoster)
  const [result, setResult] = useState<string[][] | null>(null)
  const [notice, setNotice] = useState('')
  const [saveNotice, setSaveNotice] = useState('')
  const [round, setRound] = useState(0)
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null)
  const [showInstallHelp, setShowInstallHelp] = useState(false)
  const [isStandalone, setIsStandalone] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const heading = useRef<HTMLHeadingElement>(null)
  const field = useRef<HTMLTextAreaElement>(null)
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
  const names = roster.split('\n').map((line) => line.trim()).filter((name) => name && name !== emptyRoster)
  const remaining = total - names.length
  const valid = remaining === 0

  function update(value: string) {
    setRoster(value)
    setResult(null)
    setNotice('')
    setSaveNotice('')
  }

  function clearRoster() {
    update(emptyRoster)
    field.current?.focus()
    requestAnimationFrame(() => {
      if (field.current?.value === emptyRoster) field.current.select()
    })
  }

  function draw() {
    if (!valid) {
      field.current?.focus()
      return
    }
    const pool = shuffle(names)
    let offset = 0
    const assignments = zones.map(({ count }) => {
      const group = pool.slice(offset, offset + count)
      offset += count
      return group
    })
    setResult(assignments)
    setRound((previous) => previous + 1)
    setSaveNotice('')
    setNotice(`추첨 완료: ${capacity}명 배치`)
    requestAnimationFrame(() => heading.current?.focus())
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
      <header className="border-b border-line bg-white">
        <div className="mx-auto flex min-h-16 max-w-[1184px] flex-wrap items-center justify-between gap-x-3 gap-y-2 px-3 py-2 sm:px-8">
          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
            <div className="flex shrink-0 items-center gap-2 rounded-xl border border-line bg-white px-2.5 py-1.5 shadow-[0_1px_3px_#2819490a]">
              <img
                src={jdcLogo}
                alt="JDC partners"
                className="h-6 w-auto object-contain sm:h-7"
              />
              <span aria-hidden="true" className="h-5 w-px bg-line" />
              <img
                src={sjaLogo}
                alt="St. Johnsbury Academy Jeju"
                className="h-7 w-auto object-contain sm:h-8"
              />
            </div>
            <span className="text-[18px] font-extrabold tracking-[-.045em] sm:text-[20px]">환경팀 인원배치</span>
          </div>
          {!isStandalone && (
            <div className="flex items-center gap-1.5">
              {canUseFullscreen && (
                <button
                  type="button"
                  onClick={toggleFullscreen}
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-line bg-white px-2.5 py-1.5 text-xs font-bold text-muted hover:bg-[#f6f4f9] sm:hidden"
                >
                  <Icon name="fullscreen" size={14} />
                  {isFullscreen ? '창 모드' : '전체 화면'}
                </button>
              )}
              <button
                type="button"
                onClick={addShortcut}
                aria-expanded={installPrompt ? undefined : showInstallHelp}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-[#d8ccf2] bg-[#f4f0fc] px-2.5 py-1.5 text-xs font-bold text-accent hover:bg-[#eae2fa]"
              >
                <Icon name="plusSquare" size={14} />
                단축아이콘 추가
              </button>
            </div>
          )}
        </div>
        {showInstallHelp && !isStandalone && (
          <div className="border-t border-line bg-[#f9f7fd] px-3 py-3 text-xs leading-5 text-[#3e3257] sm:px-8">
            <div className="mx-auto flex max-w-[1184px] items-start justify-between gap-3">
              <div className="space-y-1 break-keep">
                <p className="font-bold text-accent">홈 화면에 단축아이콘을 추가하면 앱처럼 전체 화면으로 실행됩니다.</p>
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

      <main className="mx-auto max-w-[1184px] px-3 pt-3 sm:px-8 sm:pt-8">
        <section className="relative isolate overflow-hidden rounded-[28px] bg-[#22163d] text-white shadow-[0_12px_28px_#35216724]">
          <img src={heroBg} alt="" aria-hidden="true" className="pointer-events-none absolute inset-0 -z-20 size-full object-cover object-center" />
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-r from-[#1d1236]/88 via-[#1d1236]/60 to-[#1d1236]/20" />
          <div className="flex min-h-[180px] items-center px-5 py-7 sm:min-h-[220px] sm:px-9 sm:py-8 lg:min-h-[268px] lg:px-11">
            <div className="min-w-0">
              <h1 className="text-[clamp(1.875rem,6vw,3.6rem)] leading-[1.16] font-extrabold tracking-[-.065em]">구역별 <br className="sm:hidden" />인원 추첨</h1>
              <p className="mt-3 text-sm leading-6 font-medium break-keep text-[#ede4ff] sm:text-base">한 번의 추첨으로 {total}명을<br className="hidden sm:block" /> {zones.length}개 구역에 배치하세요.</p>
            </div>
          </div>
        </section>

        <dl className={`${panel} mt-4 grid grid-cols-3 divide-x divide-line sm:mt-5`}>
          {([
            ['people', '참가 인원', total, '명', 'bg-[#eee9ff] text-accent'],
            ['pin', '배치 구역', zones.length, '곳', 'bg-[#eef1fc] text-[#3f537e]'],
            ['grid', '전체 정원', capacity, '명', 'bg-[#edf5dc] text-[#465725]'],
          ] as const).map(([icon, label, value, unit, color]) => (
            <div key={label} className="flex min-w-0 flex-col items-start gap-2 px-2.5 py-3 min-[360px]:px-3 sm:flex-row sm:items-center sm:gap-3.5 sm:px-5 sm:py-4">
              <div className={`grid size-8 shrink-0 place-items-center rounded-[11px] sm:size-11 ${color}`}><Icon name={icon} size={18} /></div>
              <div className="min-w-0">
                <dt className="text-sm leading-snug font-semibold break-keep text-muted">{label}</dt>
                <dd className="mt-0.5 flex items-baseline gap-1 text-[25px] leading-none font-extrabold tracking-tight tabular-nums sm:text-[30px]">{value}<span className="text-sm font-bold text-muted">{unit}</span></dd>
              </div>
            </div>
          ))}
        </dl>

        <div className="mt-4 grid items-start gap-4 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.35fr)] lg:mt-5 lg:gap-5">
          <section className={`${panel} p-4 sm:p-5 lg:p-6`} aria-labelledby="roster-heading">
            <div className="flex items-center justify-between gap-2">
              <div>
                <span className="text-xs font-extrabold tracking-[.13em] text-accent">STEP 01</span>
                <h2 id="roster-heading" className="mt-1 text-[22px] leading-tight font-extrabold tracking-[-.045em]">참가자 명단</h2>
              </div>
              <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-[#eee9ff] text-accent"><Icon name="list" /></span>
            </div>
            <p id="roster-help" className="mt-2 text-sm leading-6 break-keep text-muted">팀원이름 넣기를 누르거나, 한 줄에 한 명씩 직접 입력하세요.</p>
            <div className="mt-1 flex flex-wrap items-center justify-between gap-x-2">
              <label htmlFor="roster" className="text-sm font-bold">이름 입력</label>
              <div className="flex flex-wrap items-center gap-0.5">
                <button type="button" className={secondaryButton} onClick={() => { update(sample); field.current?.focus() }}>팀원이름 넣기</button>
                <button type="button" className={secondaryButton} onClick={clearRoster}>비우기</button>
              </div>
            </div>
            <textarea ref={field} id="roster" value={roster} onChange={(event) => update(event.target.value)} aria-describedby={valid ? 'roster-help roster-count' : 'roster-help roster-count roster-warning'} aria-invalid={!valid || undefined} rows={4} spellCheck={false} placeholder={'김민준\n이서연\n박지우'} className="block w-full rounded-2xl border border-[#b5aac9] bg-[#f9f7fd] px-3.5 py-2.5 text-sm leading-[1.65rem] font-medium outline-accent placeholder:text-muted aria-invalid:border-[#ac4b42]" />
            <div id="roster-count" className="mt-3 flex flex-wrap items-center justify-between gap-1 text-sm text-muted">
              <span className={valid ? 'inline-flex items-center gap-1 font-bold text-[#3b5320]' : ''}>{valid && <Icon name="check" size={16} />}{valid ? '추첨 준비 완료' : '입력 인원'}</span>
              <span className="tabular-nums"><strong className="text-accent">{names.length}</strong> / {total}명</span>
            </div>
            <progress aria-label="명단 입력 진행률" value={Math.min(names.length, total)} max={total} className="mt-2 block h-1.5 w-full overflow-hidden rounded-full appearance-none bg-[#eee9f7] [&::-moz-progress-bar]:rounded-full [&::-moz-progress-bar]:bg-accent [&::-webkit-progress-bar]:bg-[#eee9f7] [&::-webkit-progress-value]:rounded-full [&::-webkit-progress-value]:bg-accent" />
            <div id="roster-warning" role="status" aria-atomic="true">
              {!valid && (
                <p className="mt-3 rounded-xl border border-[#e8bdb7] bg-[#fff2ef] px-3 py-2 text-sm leading-5 break-keep text-[#842e28]">
                  <strong>{remaining > 0 ? `참가자가 ${remaining}명 부족합니다.` : `참가자가 ${-remaining}명 초과되었습니다.`}</strong>{' '}
                  {remaining > 0 ? `이름을 ${remaining}명 더 입력하면 추첨할 수 있습니다.` : `이름을 ${-remaining}명 삭제하면 추첨할 수 있습니다.`}
                </p>
              )}
            </div>
            <button type="button" onClick={draw} aria-describedby={valid ? undefined : 'roster-warning'} className="relative mt-4 flex min-h-13 w-full items-center justify-center gap-2 rounded-[14px] bg-accent px-10 py-2.5 text-base font-extrabold text-white shadow-[0_4px_10px_#5633bc3d] outline-accent hover:bg-[#47289d]">
              <Icon name="shuffle" size={19} />{result ? '다시 추첨하기' : '랜덤 추첨하기'}<span className="absolute right-3 grid size-7 place-items-center rounded-lg bg-[#ffffff24]"><Icon name="arrow" size={16} /></span>
            </button>
            <p className="mt-3 text-center text-sm leading-5 font-semibold text-accent">추첨 방식: 피셔–예이츠 셔플 <span lang="en">(Fisher–Yates)</span></p>
            <p role="status" className="mt-1.5 text-center text-sm leading-5 text-muted">{notice || '명단과 결과는 새로고침하면 초기화됩니다.'}</p>
          </section>

          <section className={`${panel} p-4 sm:p-5 lg:p-6`} aria-labelledby="zones-heading">
            <div className="mb-4 flex flex-wrap items-end justify-between gap-x-3 gap-y-2">
              <div>
                <span className="text-xs font-extrabold tracking-[.13em] text-accent">STEP 02</span>
                <h2 id="zones-heading" tabIndex={-1} ref={heading} className="mt-1 rounded text-[22px] leading-tight font-extrabold tracking-[-.045em] outline-offset-4 focus:outline-2 focus:outline-accent">{result ? '구역별 추첨 결과' : '구역별 배치 현황'}</h2>
              </div>
              {result
                ? <button type="button" className={`${secondaryButton} border border-line`} onClick={saveImage}><Icon name="download" size={16} /> 저장</button>
                : <span className="rounded-full bg-[#f0ebfc] px-2.5 py-1.5 text-xs font-bold text-accent">총 {zones.length}개 구역</span>}
            </div>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-1.5 rounded-xl border border-[#e0eacb] bg-[#f2f8e7] px-3 py-2 text-sm font-bold text-[#3b5320]">
              <span className="inline-flex items-center gap-1.5"><Icon name="check" size={16} />{result ? `${total}명 전원 배치 완료` : `${total}명 전원 배치 · 대기 없음`}</span>
              {result && <span className="tabular-nums">{round}회차</span>}
            </div>
            {result && <p role="status" className={saveNotice ? 'mb-3 text-sm font-semibold text-accent' : 'sr-only'}>{saveNotice}</p>}
            <ul className="grid gap-2 min-[360px]:grid-cols-2 lg:grid-cols-3 lg:gap-2.5">
              {zones.map(({ name, count, icon, theme }, index) => (
                <li key={name} className="min-w-0 rounded-2xl border border-line bg-[#fbfafc] p-2.5 sm:p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className={`grid size-8 shrink-0 place-items-center rounded-[10px] ${zonePalette[theme].cls}`}><Icon name={icon} size={17} /></span>
                    <span className="shrink-0 rounded-full bg-[#eeeaf5] px-2 py-1 text-xs font-extrabold text-[#4f3e6a] tabular-nums">{count}명</span>
                  </div>
                  <p className="mt-1.5 text-sm leading-5 font-bold break-keep">{name}</p>
                  {result && <ul className="mt-2 space-y-1 border-t border-line pt-2 text-sm font-medium text-muted [overflow-wrap:anywhere]">{result[index].map((person, i) => <li key={i}>{person}</li>)}</ul>}
                </li>
              ))}
            </ul>
          </section>
        </div>
      </main>
      <footer className="mx-auto mt-6 max-w-[1184px] px-4 pb-8 text-sm text-muted sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-2 border-t border-line pt-4">
          <p className="break-keep">&copy; 2026 국제학교 지원처. All rights reserved. </p>
        </div>
      </footer>
    </div>
  )
}
