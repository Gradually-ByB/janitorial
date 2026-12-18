export interface ZoneResultItem {
  name: string
  count: number
  iconPath: string
  badgeBg: string
  badgeFg: string
  members: string[]
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const radius = Math.min(r, w / 2, h / 2)
  ctx.beginPath()
  ctx.moveTo(x + radius, y)
  ctx.lineTo(x + w - radius, y)
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius)
  ctx.lineTo(x + w, y + h - radius)
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h)
  ctx.lineTo(x + radius, y + h)
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius)
  ctx.lineTo(x, y + radius)
  ctx.quadraticCurveTo(x, y, x + radius, y)
  ctx.closePath()
}

function drawSvgIcon(
  ctx: CanvasRenderingContext2D,
  pathData: string,
  x: number,
  y: number,
  size: number,
  color: string,
  strokeWidth = 1.65,
) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(size / 24, size / 24)
  ctx.strokeStyle = color
  ctx.lineWidth = strokeWidth
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.stroke(new Path2D(pathData))
  ctx.restore()
}

function formatDateLabels(date: Date) {
  const pad = (n: number) => String(n).padStart(2, '0')
  const yyyy = date.getFullYear()
  const mm = pad(date.getMonth() + 1)
  const dd = pad(date.getDate())
  const hh = pad(date.getHours())
  const min = pad(date.getMinutes())
  return {
    display: `${yyyy}.${mm}.${dd} ${hh}:${min}`,
    file: `${yyyy}${mm}${dd}_${hh}${min}`,
  }
}

export async function saveResultAsImage(options: {
  items: ZoneResultItem[]
  total: number
  round: number
  checkIconPath: string
}): Promise<void> {
  const { items, total, round, checkIconPath } = options
  const fontFamily = "'Pretendard', 'Apple SD Gothic Neo', 'Malgun Gothic', sans-serif"

  try {
    await document.fonts?.ready
  } catch {
    // Fallback to system font if document.fonts is unavailable
  }

  const columns = 3
  const outerPad = 28
  const cardPad = 32
  const cardWidth = 960
  const innerWidth = cardWidth - cardPad * 2
  const gap = 14
  const cellWidth = (innerWidth - gap * (columns - 1)) / columns

  const headerHeight = 68
  const bannerHeight = 46
  const bannerGap = 20

  // Compute row heights dynamically based on maximum member count in each row
  const rowCount = Math.ceil(items.length / columns)
  const rowHeights: number[] = []
  for (let r = 0; r < rowCount; r++) {
    let maxMembers = 1
    for (let c = 0; c < columns; c++) {
      const item = items[r * columns + c]
      if (item && item.members.length > maxMembers) {
        maxMembers = item.members.length
      }
    }
    // Top row (34) + name (28) + divider gap (18) + members (24 each) + bottom pad (14)
    rowHeights.push(96 + maxMembers * 25)
  }

  const gridHeight =
    rowHeights.reduce((sum, h) => sum + h, 0) + Math.max(0, rowCount - 1) * gap
  const footerHeight = 32
  const cardHeight =
    cardPad * 2 + headerHeight + bannerHeight + bannerGap + gridHeight + footerHeight

  const canvasWidth = cardWidth + outerPad * 2
  const canvasHeight = cardHeight + outerPad * 2
  const scale = 2

  const canvas = document.createElement('canvas')
  canvas.width = canvasWidth * scale
  canvas.height = canvasHeight * scale
  const ctx = canvas.getContext('2d')
  if (!ctx) {
    throw new Error('Canvas 2D context is not available')
  }

  ctx.scale(scale, scale)

  // Page backdrop
  ctx.fillStyle = '#f5f6f2'
  ctx.fillRect(0, 0, canvasWidth, canvasHeight)

  // Main result card
  const cardX = outerPad
  const cardY = outerPad
  ctx.save()
  ctx.shadowColor = 'rgba(38, 53, 45, 0.06)'
  ctx.shadowBlur = 20
  ctx.shadowOffsetY = 6
  drawRoundedRect(ctx, cardX, cardY, cardWidth, cardHeight, 24)
  ctx.fillStyle = '#ffffff'
  ctx.fill()
  ctx.restore()

  drawRoundedRect(ctx, cardX, cardY, cardWidth, cardHeight, 24)
  ctx.strokeStyle = '#e2e5df'
  ctx.lineWidth = 1.5
  ctx.stroke()

  const contentX = cardX + cardPad
  let cursorY = cardY + cardPad

  // Header
  ctx.fillStyle = '#69766e'
  ctx.font = `600 12px ${fontFamily}`
  ctx.textBaseline = 'top'
  ctx.fillText('환경팀 인원 배치', contentX, cursorY)

  ctx.fillStyle = '#26352d'
  ctx.font = `700 26px ${fontFamily}`
  ctx.fillText('구역별 추첨 결과', contentX, cursorY + 20)

  const now = formatDateLabels(new Date())
  ctx.font = `700 13px ${fontFamily}`
  const dateTextWidth = ctx.measureText(now.display).width
  const pillW = dateTextWidth + 24
  const pillH = 30
  const pillX = contentX + innerWidth - pillW
  const pillY = cursorY + 12

  drawRoundedRect(ctx, pillX, pillY, pillW, pillH, 999)
  ctx.fillStyle = '#eef4ef'
  ctx.fill()
  ctx.fillStyle = '#20563f'
  ctx.textBaseline = 'middle'
  ctx.fillText(now.display, pillX + 12, pillY + pillH / 2)

  cursorY += headerHeight

  // Status banner
  drawRoundedRect(ctx, contentX, cursorY, innerWidth, bannerHeight, 12)
  ctx.fillStyle = '#f2f5f0'
  ctx.fill()
  ctx.strokeStyle = '#dfe6dd'
  ctx.lineWidth = 1
  ctx.stroke()

  drawSvgIcon(ctx, checkIconPath, contentX + 14, cursorY + 14, 18, '#275743', 2)
  ctx.fillStyle = '#275743'
  ctx.font = `700 15px ${fontFamily}`
  ctx.textBaseline = 'middle'
  ctx.fillText(`${total}명 전원 배치 완료`, contentX + 40, cursorY + bannerHeight / 2)

  const roundText = `${round}회차`
  const roundWidth = ctx.measureText(roundText).width
  ctx.fillText(roundText, contentX + innerWidth - roundWidth - 16, cursorY + bannerHeight / 2)

  cursorY += bannerHeight + bannerGap

  // Zone cards grid
  let rowY = cursorY
  for (let r = 0; r < rowCount; r++) {
    const rowH = rowHeights[r]
    for (let c = 0; c < columns; c++) {
      const item = items[r * columns + c]
      if (!item) continue

      const x = contentX + c * (cellWidth + gap)
      const y = rowY
      const cellPad = 14

      drawRoundedRect(ctx, x, y, cellWidth, rowH, 16)
      ctx.fillStyle = '#ffffff'
      ctx.fill()
      ctx.strokeStyle = '#e2e5df'
      ctx.lineWidth = 1
      ctx.stroke()

      // Icon badge
      drawRoundedRect(ctx, x + cellPad, y + cellPad, 34, 34, 10)
      ctx.fillStyle = item.badgeBg
      ctx.fill()
      drawSvgIcon(ctx, item.iconPath, x + cellPad + 8.5, y + cellPad + 8.5, 17, item.badgeFg, 1.65)

      // Capacity pill
      const countText = `${item.count}명`
      ctx.font = `800 12px ${fontFamily}`
      const countTextW = ctx.measureText(countText).width
      const countPillW = countTextW + 18
      const countPillH = 24
      const countPillX = x + cellWidth - cellPad - countPillW
      const countPillY = y + cellPad + 5

      drawRoundedRect(ctx, countPillX, countPillY, countPillW, countPillH, 999)
      ctx.fillStyle = '#f1f3ef'
      ctx.fill()
      ctx.fillStyle = '#536157'
      ctx.textBaseline = 'middle'
      ctx.fillText(countText, countPillX + 9, countPillY + countPillH / 2)

      // Zone name
      ctx.fillStyle = '#2c3932'
      ctx.font = `600 16px ${fontFamily}`
      ctx.textBaseline = 'top'
      ctx.fillText(item.name, x + cellPad, y + cellPad + 44)

      // Divider
      const dividerY = y + cellPad + 72
      ctx.beginPath()
      ctx.moveTo(x + cellPad, dividerY)
      ctx.lineTo(x + cellWidth - cellPad, dividerY)
      ctx.strokeStyle = '#e9ebe6'
      ctx.lineWidth = 1
      ctx.stroke()

      // Assigned members
      ctx.fillStyle = '#69766e'
      ctx.font = `600 15px ${fontFamily}`
      ctx.textBaseline = 'top'
      item.members.forEach((member, idx) => {
        ctx.fillText(member, x + cellPad, dividerY + 12 + idx * 25, cellWidth - cellPad * 2)
      })
    }
    rowY += rowH + gap
  }

  // Subtle footer line
  ctx.fillStyle = '#69766e'
  ctx.font = `500 12px ${fontFamily}`
  ctx.textBaseline = 'bottom'
  ctx.fillText('환경팀 인원 배치 · 국제학교 지원처', contentX, cardY + cardHeight - cardPad + 8)

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((result) => {
      if (result) resolve(result)
      else reject(new Error('이미지 생성에 실패했습니다.'))
    }, 'image/png')
  })

  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `환경팀_구역배정_${round}회차_${now.file}.png`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
