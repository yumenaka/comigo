// EPUB 独立阅读器：只接收浏览器文件或本站原文件接口，不复用 ZIP 漫画的状态与 WASM。
(() => {
  const root = document.getElementById('EpubReader')
  if (!root) return
  const element = (name) => document.getElementById(`Epub${name}`)
  const t = (key, values) => i18next.t(`epub_${key}`, values)
  let book, rendition, progressKey, opening = false
  const palettes = { light: ['#fffdf8', '#252525'], sepia: ['#f3e7cf', '#453a2b'], dark: ['#202329', '#e5e7eb'] }

  // 隐私模式可能禁用存储，不能因此阻止阅读。
  function recall(key) {
    try { return localStorage.getItem(key) } catch { return null }
  }

  // 写入失败时提示读者，当前阅读会话仍可继续。
  function remember(key, value) {
    try { localStorage.setItem(key, value) } catch { showToast(t('storage_unavailable'), 'warning') }
  }

  // 状态提示也保留翻译键，以便在加载失败后切换语言。
  function status(key) {
    const node = element('Status')
    if (key) node.dataset.i18n = 'epub_' + key
    else delete node.dataset.i18n
    node.textContent = key ? t(key) : ''
  }

  // 在章节进入 iframe 之前限制资源来源；书内脚本、表单和外部跟踪资源都不执行。
  function isolateChapter(doc) {
    doc.querySelectorAll('script, iframe, frame, object, embed, form, meta[http-equiv], link:not([rel="stylesheet"])').forEach(node => node.remove())
    const policy = doc.createElementNS('http://www.w3.org/1999/xhtml', 'meta')
    policy.setAttribute('http-equiv', 'Content-Security-Policy')
    policy.setAttribute('content', "default-src 'none'; img-src blob: data:; style-src 'unsafe-inline' blob: data:; font-src blob: data:; media-src blob: data:; form-action 'none'; frame-src 'none'")
    doc.querySelector('head').prepend(policy)
    doc.querySelectorAll('a[href]').forEach(link => {
      // 仅允许包内章节和锚点跳转，书中链接不能把本地内容带到外部网站。
      if (/^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(link.getAttribute('href').trim())) link.removeAttribute('href')
    })
  }

  const drawer = document.getElementById('drawer-right')
  const settings = document.getElementById('OpenSettingButton')
  const viewport = element('Viewport')
  let lastLocation, hideTimer, wheelTime = 0

  // 切换语言不刷新页面，本地文件、章节和选择的字号都保留。
  function translate() {
    document.documentElement.lang = i18next.resolvedLanguage
    element('Language').value = { en: 'en-US', zh: 'zh-CN', ja: 'ja' }[i18next.resolvedLanguage.split('-')[0]]
    root.querySelectorAll('[data-i18n]').forEach(node => { node.textContent = i18next.t(node.dataset.i18n) })
    root.querySelectorAll('[data-label]').forEach(node => {
      node.title = i18next.t(node.dataset.label)
      node.setAttribute('aria-label', node.title)
    })
    drawer.querySelectorAll('[name=theme] option').forEach(option => {
      option.textContent = i18next.t('theme_option_' + option.value.replaceAll('-', '_'))
    })
    if (!book?.navigation?.toc.length) {
      Array.from(element('TOC').options).forEach((option, i) => { option.textContent = t('chapter', { number: i + 1 }) })
    }
    if (lastLocation) updatePosition(lastLocation.start)
  }

  // 工具栏临时浮现；关闭自动隐藏时改为常驻并为正文留出空间。
  function showTools() {
    root.classList.add('tools')
    clearTimeout(hideTimer)
    hideTimer = setTimeout(() => root.classList.remove('tools'), 2200)
  }

  // 同步阅读区域与页码显示，常驻工具栏由布局自动分配空间。
  function updateTools() {
    root.classList.toggle('immersive', !viewport.hidden && element('autoHideToolbar').checked)
    element('Position').hidden = !element('showPageNum').checked
    showTools()
  }

  // 纸张默认取全站主题计算后的颜色，跨 iframe 传递时不依赖父页面 CSS 变量。
  function applyAppearance() {
    const theme = element('Theme').value
    const font = element('Font').value
    const style = getComputedStyle(root)
    const [paper, ink] = palettes[theme] || [style.getPropertyValue('--base-100'), style.color]
    viewport.style.backgroundColor = paper
    if (rendition) {
      rendition.themes.default({
        body: { 'background-color': paper + ' !important', color: ink + ' !important', 'line-height': '1.7 !important' },
        'img, svg': { 'max-width': '100% !important', 'object-fit': 'contain' },
        a: { color: 'inherit !important', 'text-decoration': 'underline' }
      })
      rendition.themes.fontSize(font + '%')
    }
    remember('epub.theme', theme)
    remember('epub.fontSize', font)
  }

  // 方向只改变操作映射，章节仍按书籍 spine 顺序排列。
  function rtl() {
    const dir = element('Direction').value
    return (dir === 'auto' ? book.package.metadata.direction : dir) === 'rtl'
  }

  // iframe 内的坐标需要换算到主视口，尤其是同一章节跨多页时。
  function bindChapter(contents) {
    const doc = contents.document
    const frame = contents.window.frameElement
    doc.documentElement.lang = book.package.metadata.language || 'en'
    frame.title = element('Title').textContent
    let touch
    const selecting = () => !contents.window.getSelection().isCollapsed
    doc.addEventListener('click', event => {
      if (event.defaultPrevented || event.target.closest('a,button,input,select,textarea,video,audio') || selecting()) return
      const rect = frame.getBoundingClientRect()
      const x = event.clientX + rect.left, y = event.clientY + rect.top
      if (ComiGoInteraction.isInSetArea(x, y, innerWidth, innerHeight)) settings.click()
      else turn((x >= innerWidth / 2) !== rtl())
    })
    doc.addEventListener('touchstart', event => {
      touch = event.touches.length === 1 ? event.touches[0] : null
    }, { passive: true })
    doc.addEventListener('touchend', event => {
      if (!touch || selecting() || !element('swipeTurn').checked) return
      const dx = event.changedTouches[0].clientX - touch.clientX
      const dy = event.changedTouches[0].clientY - touch.clientY
      touch = null
      if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 2) turn((dx < 0) !== rtl())
    }, { passive: true })
    doc.addEventListener('wheel', event => {
      if (!element('wheelFlip').checked || event.ctrlKey || !event.deltaY) return
      event.preventDefault()
      const now = Date.now()
      if (now - wheelTime > 250) turn(event.deltaY > 0)
      wheelTime = now
    }, { passive: false })
    doc.addEventListener('mousemove', event => {
      const y = frame.getBoundingClientRect().top + event.clientY
      if (y < 32 || y > innerHeight - 32) showTools()
    })
  }

  // 目录用文本节点构建，书籍标题和章节名不作为 HTML 插入。
  function fillContents(items, depth = 0) {
    for (const item of items) {
      const option = new Option(`${'　'.repeat(depth)}${item.label.trim()}`, item.href)
      element('TOC').add(option)
      if (item.subitems?.length) fillContents(item.subitems, depth + 1)
    }
  }

  // 以 CFI 保存文本位置，翻页尺寸或字号变化不会把记录变成错误的图片页码。
  function relocated(location) {
    const { start, atStart, atEnd } = location
    lastLocation = location
    remember(progressKey, start.cfi)
    element('Previous').disabled = atStart
    element('Next').disabled = atEnd
    const options = Array.from(element('TOC').options)
    const match = options.find(option => option.value.split('#')[0] === start.href)
    if (match) element('TOC').value = match.value
    else element('TOC').selectedIndex = -1
    updatePosition(start)
  }

  // 翻页或切换语言时刷新当前章节与页码。
  function updatePosition(start) {
    element('Position').textContent = t('position', {
      chapter: start.index + 1, chapters: book.spine.length,
      page: start.displayed.page, pages: start.displayed.total
    })
  }

  // 章节内和工具栏外的方向键都按书本方向翻页，不拦截文字选择与输入控件。
  function onKey(event) {
    if (!drawer.inert) {
      if (event.key === 'Escape') element('Close').click()
      return
    }
    if (!rendition || event.altKey || event.ctrlKey || event.metaKey || /INPUT|SELECT|TEXTAREA/.test(event.target.tagName)) return
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault()
      turn((event.key === 'ArrowRight') !== rtl())
    }
  }

  // 所有翻页手势和按钮共用同一入口。
  async function turn(next) {
    if (!rendition || opening) return
    root.classList.remove('tools')
    try { await (next ? rendition.next() : rendition.prev()) }
    catch { showToast(t('chapter_error'), 'error') }
  }

  // 每次打开都销毁上一册的 iframe 和资源 URL，选择新文件不会沿用旧章节。
  async function openBook(input, name, key) {
    if (opening) return
    opening = true
    lastLocation = null
    if (!drawer.inert) element('Close').click()
    if (element('Download')) element('Download').hidden = key !== root.dataset.source
    delete element('Title').dataset.i18n
    element('File').disabled = true
    status('loading')
    element('Welcome').hidden = true
    for (const name of ['Controls', 'Navigation', 'Viewport']) element(name).hidden = true
    book?.destroy()
    rendition = null
    element('TOC').replaceChildren()
    element('Position').textContent = ''
    element('Previous').disabled = element('Next').disabled = true
    element('Viewport').replaceChildren()
    element('Title').textContent = name
    progressKey = `epub.progress.${key}`
    try {
      const data = await input()
      book = ePub({ replacements: 'blobUrl' })
      book.spine.hooks.content.register(isolateChapter)
      await book.open(data, 'binary')
      await book.ready
      if (!book.spine.length) throw new Error('Empty EPUB spine')
      element('Title').textContent = book.package.metadata.title || name
      document.title = `${element('Title').textContent} - Comigo`
      fillContents(book.navigation.toc)
      // 部分 EPUB 没有目录，仍可按 spine 阅读全部章节。
      if (!element('TOC').options.length) fillContents(book.spine.spineItems.map((item, i) => ({ href: item.href, label: t('chapter', { number: i + 1 }) })))
      for (const name of ['Controls', 'Navigation', 'Viewport']) element(name).hidden = false
      updateTools()
      rendition = book.renderTo(element('Viewport'), {
        width: '100%', height: '100%', spread: 'none', flow: 'paginated',
        allowScriptedContent: false, allowPopups: false
      })
      rendition.on('relocated', relocated)
      rendition.on('keydown', onKey)
      rendition.hooks.content.register(bindChapter)
      applyAppearance()
      const saved = recall(progressKey)
      try { await rendition.display(saved || undefined) }
      catch (error) {
        if (!saved) throw error
        await rendition.display()
      }
      status()
    } catch (error) {
      console.error('EPUB:', error)
      book?.destroy()
      book = rendition = null
      for (const name of ['Controls', 'Navigation', 'Viewport']) element(name).hidden = true
      updateTools()
      element('Title').dataset.i18n = 'epub_reader'
      element('Title').textContent = t('reader')
      element('Welcome').hidden = false
      status('open_error')
    } finally {
      opening = false
      element('File').disabled = false
    }
  }

  // 本地文件只在浏览器解包，以文件属性区分阅读进度。
  function openFile(file) {
    if (!file) return
    if (!/\.epub$/i.test(file.name)) { showToast(t('select_epub'), 'warning'); return }
    return openBook(() => file.arrayBuffer(), file.name, `${file.name}:${file.size}:${file.lastModified}`)
  }

  element('File').addEventListener('change', event => {
    openFile(event.target.files[0])
    event.target.value = ''
  })
  root.addEventListener('dragover', event => event.preventDefault())
  root.addEventListener('drop', event => { event.preventDefault(); openFile(event.dataTransfer.files[0]) })
  element('Previous').addEventListener('click', () => turn(false))
  element('Next').addEventListener('click', () => turn(true))
  element('TOC').addEventListener('change', async event => {
    try { await rendition.display(event.target.value); element('Close').click() }
    catch { showToast(t('chapter_error'), 'error') }
  })
  // 独立保存交互偏好，默认滑动开启、滚轮关闭。
  for (const input of drawer.querySelectorAll('[data-pref]')) {
    const key = 'epub.' + input.dataset.pref
    input.checked = (recall(key) ?? String(input.dataset.pref !== 'wheelFlip')) === 'true'
    input.addEventListener('change', () => {
      remember(key, input.checked)
      updateTools()
    })
  }
  element('Theme').value = recall('epub.theme') || 'inherit'
  element('Font').value = recall('epub.fontSize') || '100'
  element('Direction').value = recall('epub.direction') || 'auto'
  element('Direction').onchange = event => remember('epub.direction', event.target.value)
  element('Font').onchange = element('Theme').onchange = applyAppearance
  element('Language').onchange = async event => {
    await i18next.changeLanguage(event.target.value)
    translate()
  }
  root.querySelectorAll('[data-i18n="epub_open"]').forEach(button => {
    button.onclick = () => element('File').click()
  })
  element('Fullscreen').onclick = window.ComiGoToggleFullscreen
  // 共用抽屉控制器处理遮罩关闭，隐藏后禁止焦点进入抽屉。
  drawer.addEventListener('comigo-drawer-shown', () => {
    drawer.inert = false
    element('Close').focus({ preventScroll: true })
    showTools()
  })
  new MutationObserver(() => {
    drawer.inert = drawer.hasAttribute('aria-hidden')
    if (drawer.inert) showTools()
  }).observe(drawer, { attributes: true, attributeFilter: ['aria-hidden'] })
  new MutationObserver(applyAppearance).observe(document.body, { attributes: true, attributeFilter: ['data-theme'] })
  new ResizeObserver(() => {
    if (rendition && !opening && !viewport.hidden) rendition.resize(viewport.clientWidth, viewport.clientHeight)
  }).observe(viewport)
  document.addEventListener('keydown', onKey)
  translate()
  applyAppearance()
  if (root.dataset.source) {
    openBook(async () => {
      const response = await fetch(root.dataset.source, { credentials: 'same-origin' })
      if (!response.ok) throw new Error(`HTTP ${response.status}`)
      return response.arrayBuffer()
    }, t('reader'), root.dataset.source)
  }
})()
