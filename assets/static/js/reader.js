// 本地压缩包阅读页面。文件只在浏览器内存中解压，不上传到服务器。
'use strict'

const readerState = {
    // WASM 加载中与成功后复用 Promise；失败后允许下一次打开文件重试。
    wasmReady: null,
    // 切书使旧会话失效；切换视图或翻页使旧的 DOM 更新失效。
    session: 0,
    viewVersion: 0,
    // book 是 WASM 返回的轻量元数据；真实图片按页读取后转成 object URL。
    book: null,
    fileName: '',
    pdfObjectURL: '',
    imageFiles: [],
    objectURLs: new Map(),
    // 卷轴阅读的懒加载与当前页计算状态。
    observer: null,
    centerUpdateRaf: null,
    lastPageNum: 0,
    scrollTopSave: 0,
    scrollDownFlag: false,
    showBackTopFlag: false,
    backTopButton: null,
    // 翻页阅读的交互状态。这里不放进 Alpine store，避免高频 touchmove 触发响应式更新。
    flip: {
        initialized: false,
        touchStartX: 0,
        touchStartY: 0,
        touchEndX: 0,
        isSwiping: false,
        isAnimating: false,
        hasMoved: false,
        horizontalLocked: false,
        currentTranslate: 0,
        startTime: 0,
        animationID: 0,
        suppressClickUntil: 0,
        wheelThrottleTimer: null,
        toolbarHideTimer: null,
    },
}

function getReaderRuntimeInfo() {
    // 打开本地文件失败时带上运行环境，方便区分 localhost、局域网 IP、file:// 等场景。
    return {
        href: window.location.href,
        protocol: window.location.protocol,
        origin: window.location.origin,
        isSecureContext: window.isSecureContext,
        preferFileReader: shouldReadReaderFileWithFileReader(),
        hasCrypto: Boolean(globalThis.crypto),
        hasGetRandomValues: Boolean(globalThis.crypto?.getRandomValues),
        hasStaticWasm: Boolean(window.ComiGoReaderStaticWasmBase64),
    }
}

function isReaderPDF(file) {
    const name = (file?.name || '').toLowerCase()
    return file?.type === 'application/pdf' || name.endsWith('.pdf')
}

function isReaderImage(file) {
    if (!file) return false
    const name = (file.name || '').toLowerCase()
    if (file.type && file.type.startsWith('image/')) return true
    return ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.bmp', '.tif', '.tiff', '.svg', '.avif', '.heic', '.heif'].some((ext) => name.endsWith(ext))
}

function sortReaderImageFiles(files) {
    const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' })
    return [...files].sort((a, b) => collator.compare(a.name || '', b.name || ''))
}

function readerText(key, fallback) {
    if (window.i18next && i18next.exists && i18next.exists(key)) {
        return i18next.t(key)
    }
    return fallback
}

function getReaderCursorStyle(name) {
    const src = window.ComiGoReaderCursorImages?.[name]
    return src ? `url("${src}") 12 12, pointer` : 'pointer'
}

function setReaderStatus(message, type = 'info') {
    const status = document.getElementById('ReaderStatus')
    if (!status) return
    status.textContent = message
    status.className = `w-full mt-4 text-sm text-center ${type === 'error' ? 'text-red-600' : 'opacity-80'}`
}

function getReaderHeaderTitle() {
    return document.getElementById('headerTitle')
}

function chooseReaderArchiveAgain() {
    const input = document.getElementById('ReaderArchiveInput')
    if (!input) return
    input.value = ''
    input.click()
}

function setReaderDefaultHeaderTitle() {
    const title = getReaderHeaderTitle()
    if (!title) return
    const defaultTitle = title.dataset.readerDefaultTitle || readerText('reader_title', 'Local Reader')
    const version = title.dataset.readerVersion || ' - Comigo'
    title.title = defaultTitle
    title.className = 'text-lg font-semibold truncate'
    title.textContent = defaultTitle
    title.onclick = null
    document.title = `${defaultTitle}${version}`
}

function setReaderHeaderTitle(fileName, book) {
    const title = getReaderHeaderTitle()
    if (!title) return
    const version = title.dataset.readerVersion || ' - Comigo'
    const pageCount = book?.PageInfos?.length || book?.page_count || 0
    const displayName = fileName || book?.title || readerText('reader_title', 'Local Reader')
    const titleText = pageCount > 0 ? `${displayName} (${pageCount})` : displayName
    title.title = `${titleText} ${readerText('reader_choose_another_file', '点击重选')}`
    title.className = 'inline-flex items-center justify-center gap-1 max-w-full min-w-0 text-lg font-semibold text-center cursor-pointer'
    title.replaceChildren()

    const name = document.createElement('span')
    name.className = 'truncate'
    name.textContent = titleText
    title.appendChild(name)

    const button = document.createElement('button')
    button.type = 'button'
    button.className = 'shrink-0 px-1.5 py-0.5 text-xs font-normal text-blue-700/90 rounded hover:underline hover:bg-base-200'
    button.textContent = readerText('reader_choose_another_file', '点击重选')
    title.appendChild(button)

    title.onclick = (event) => {
        event.preventDefault()
        chooseReaderArchiveAgain()
    }
    document.title = `${displayName}${version}`
}

async function loadArchiveWasm() {
    if (readerState.wasmReady) {
        return readerState.wasmReady
    }
    readerState.wasmReady = (async () => {
        if (!window.Go) {
            await loadScript(comigoPath('/assets/static/wasm/wasm_exec.js'))
        }
        const go = new Go()
        const result = await instantiateArchiveWasm(go.importObject)
        go.run(result.instance)
        return window.ComiGoArchive
    })().catch((error) => {
        readerState.wasmReady = null
        throw error
    })
    return readerState.wasmReady
}

async function instantiateArchiveWasm(importObject) {
    if (window.ComiGoReaderStaticWasmBase64) {
        const wasmBytes = base64ToUint8Array(window.ComiGoReaderStaticWasmBase64)
        return WebAssembly.instantiate(wasmBytes, importObject)
    }

    const wasmResponse = await fetch(comigoPath('/assets/static/wasm/archive.wasm'))
    try {
        return await WebAssembly.instantiateStreaming(wasmResponse.clone(), importObject)
    } catch (_) {
        // 某些嵌入式环境不会给 .wasm 返回 application/wasm，退回 ArrayBuffer 加载。
        return WebAssembly.instantiate(await wasmResponse.arrayBuffer(), importObject)
    }
}

function comigoPath(path) {
    return window.ComiGoPath ? window.ComiGoPath(path) : path
}

function base64ToUint8Array(base64) {
    const binary = atob(base64)
    const bytes = new Uint8Array(binary.length)
    for (let i = 0; i < binary.length; i += 1) {
        bytes[i] = binary.charCodeAt(i)
    }
    return bytes
}

function loadScript(src) {
    return new Promise((resolve, reject) => {
        const script = document.createElement('script')
        script.src = src
        script.onload = resolve
        script.onerror = () => reject(new Error(`load script failed: ${src}`))
        document.head.appendChild(script)
    })
}

function isReaderLoopbackHostname(hostname) {
    const host = (hostname || '').toLowerCase()
    return host === 'localhost' || host.endsWith('.localhost') || host === '127.0.0.1' || host === '[::1]' || host === '::1'
}

function shouldReadReaderFileWithFileReader() {
    // 非 loopback 的 HTTP IP 不是浏览器的本机可信来源；这里直接使用兼容性更稳的 FileReader。
    return window.location.protocol === 'http:' && !isReaderLoopbackHostname(window.location.hostname)
}

function readReaderFileByFileReader(file) {
    // 少数浏览器在非 localhost 的 HTTP 地址下会让 File.arrayBuffer() abort；
    // FileReader 兼容性更稳，用作本地压缩包读取的兜底路径。
    return new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = () => resolve(reader.result)
        reader.onerror = () => reject(reader.error || new Error('FileReader failed'))
        reader.onabort = () => reject(reader.error || new DOMException('The operation was aborted.', 'AbortError'))
        reader.readAsArrayBuffer(file)
    })
}

async function readReaderFileArrayBuffer(file) {
    if (!file) return new ArrayBuffer(0)
    if (shouldReadReaderFileWithFileReader()) {
        return readReaderFileByFileReader(file)
    }
    // localhost/127.0.0.1 等本机可信来源优先使用现代 API，异常时仍退回 FileReader。
    if (typeof file.arrayBuffer === 'function') {
        try {
            return await file.arrayBuffer()
        } catch (error) {
            console.warn('[reader] File.arrayBuffer failed, retrying with FileReader:', error, getReaderRuntimeInfo())
        }
    }
    return readReaderFileByFileReader(file)
}

async function openReaderArchive(file) {
    if (!file) return
    // 每次打开新压缩包前都释放旧 object URL，防止大图阅读时持续占用内存。
    cleanupReaderBook()
    const session = readerState.session
    readerState.fileName = file.name || ''
    if (isReaderPDF(file)) {
        openReaderPDF(file)
        return
    }
    setReaderStatus(readerText('reader_loading_wasm', 'Loading reader core...'))
    try {
        const archive = await loadArchiveWasm()
        if (session !== readerState.session) return
        setReaderStatus(readerText('reader_reading_archive', 'Reading archive...'))
        const buffer = await readReaderFileArrayBuffer(file)
        if (session !== readerState.session) return
        const book = await archive.open(buffer, file.name, {
            sortBy: 'default',
        })
        if (session !== readerState.session) return
        if (!book || !Array.isArray(book.PageInfos) || book.PageInfos.length === 0) {
            throw new Error(readerText('reader_no_images_found', 'No readable images found in this archive'))
        }
        readerState.book = book
        readerState.fileName = file.name || book.title || ''
        renderReaderBook(book)
        setReaderStatus('')
        if (typeof showToast === 'function') {
            showToast(readerText('reader_archive_ready', 'Archive ready'), 'success')
        }
    } catch (error) {
        if (session !== readerState.session) return
        console.error('[reader] open archive failed:', error, getReaderRuntimeInfo())
        setReaderStatus(String(error?.message || error), 'error')
        if (typeof showToast === 'function') {
            showToast(readerText('reader_archive_failed', 'Failed to open archive'), 'error')
        }
    }
}

function openReaderFiles(fileList) {
    const files = Array.from(fileList || []).filter(Boolean)
    if (files.length === 0) return

    if (files.every(isReaderImage)) {
        openReaderImages(files)
        return
    }

    if (files.length > 1 && typeof showToast === 'function') {
        showToast(readerText('reader_first_file_only', 'Multiple files selected; opening the first file only.'), 'info')
    }

    const firstFile = files[0]
    if (isReaderImage(firstFile)) {
        openReaderImages([firstFile])
        return
    }
    openReaderArchive(firstFile)
}

function openReaderImages(files) {
    const imageFiles = sortReaderImageFiles(files)
    cleanupReaderBook()
    readerState.imageFiles = imageFiles
    const displayName = imageFiles.length === 1
        ? imageFiles[0].name
        : readerText('reader_image_files_title', 'Image files').replace('{{count}}', String(imageFiles.length))
    const signature = imageFiles.map((file) => `${file.name || 'image'}:${file.size || 0}:${file.lastModified || 0}`).join('|')
    const book = {
        id: `reader-images-${imageFiles.length}-${signature}`,
        title: displayName,
        type: '.image',
        page_count: imageFiles.length,
        PageInfos: imageFiles.map((file, index) => ({
            name: file.name || `Page ${index + 1}`,
            index,
        })),
        reader_only: true,
        local_images: true,
    }
    readerState.book = book
    readerState.fileName = displayName
    renderReaderBook(book)
    setReaderStatus('')
    if (typeof showToast === 'function') {
        showToast(readerText('reader_images_ready', 'Images ready'), 'success')
    }
}

function openReaderPDF(file) {
    readerState.fileName = file.name || ''
    readerState.pdfObjectURL = URL.createObjectURL(file)
    const book = {
        id: `reader-pdf-${file.name || 'local'}-${file.size || 0}-${file.lastModified || 0}`,
        title: file.name || readerText('reader_title', 'Local Reader'),
        type: '.pdf',
        page_count: 0,
        PageInfos: [],
        reader_only: true,
        pdf_only: true,
    }
    readerState.book = book
    renderReaderPDF(book)
    setReaderStatus('')
    if (typeof showToast === 'function') {
        showToast(readerText('reader_pdf_ready', 'PDF ready'), 'success')
    }
}

function cleanupReaderBook() {
    readerState.session++
    // object URL 不会被 GC 自动回收，关闭书籍或重新打开时必须显式 revoke。
    for (const url of readerState.objectURLs.values()) {
        URL.revokeObjectURL(url)
    }
    readerState.objectURLs.clear()
    if (readerState.pdfObjectURL) {
        URL.revokeObjectURL(readerState.pdfObjectURL)
        readerState.pdfObjectURL = ''
    }
    cleanupReaderView()
    readerState.book = null
    readerState.fileName = ''
    readerState.imageFiles = []
    if (window.ComiGoArchive && typeof window.ComiGoArchive.close === 'function') {
        window.ComiGoArchive.close()
    }
}

function cleanupReaderView() {
    readerState.viewVersion++
    cancelAnimationFrame(readerState.centerUpdateRaf)
    readerState.centerUpdateRaf = null
    if (readerState.observer) {
        readerState.observer.disconnect()
        readerState.observer = null
    }
    const mainArea = document.getElementById('ScrollMainArea')
    if (mainArea) {
        mainArea.replaceChildren()
    }
    const pdfArea = document.getElementById('ReaderPDFArea')
    if (pdfArea) {
        pdfArea.replaceChildren()
        pdfArea.classList.add('hidden')
        pdfArea.classList.remove('flex')
    }
    readerState.lastPageNum = 0
    readerState.scrollTopSave = 0
    readerState.scrollDownFlag = false
    readerState.showBackTopFlag = false
    const flipArea = document.getElementById('ReaderFlipArea')
    if (flipArea) {
        resetReaderFlipSlider()
    }
    restoreReaderPageLayout()
    restoreReaderHeaderToolbar()
}

function renderReaderBook(book) {
    Alpine.store('global').onlineBook = false
    normalizeReaderReadMode()
    Alpine.store('global').nowPageNum = 1
    Alpine.store('global').allPageNum = book.page_count || book.PageInfos.length
    Alpine.store('scroll').allPageNum = Alpine.store('global').allPageNum

    const picker = document.getElementById('ReaderFilePicker')
    const shell = document.getElementById('ReaderShell')
    const mainArea = document.getElementById('ScrollMainArea')
    if (!mainArea || !shell) return

    if (picker) picker.classList.add('hidden')
    shell.classList.remove('hidden')
    shell.classList.add('flex')
    setReaderHeaderTitle(readerState.fileName, book)

    renderReaderCurrentMode(book)
}

function renderReaderPDF(book) {
    Alpine.store('global').onlineBook = false
    Alpine.store('global').nowPageNum = 1
    Alpine.store('global').allPageNum = 1
    Alpine.store('scroll').allPageNum = 1

    const picker = document.getElementById('ReaderFilePicker')
    const shell = document.getElementById('ReaderShell')
    const mainArea = document.getElementById('ScrollMainArea')
    const flipArea = document.getElementById('ReaderFlipArea')
    const flipSteps = document.getElementById('ReaderFlipStepsRangeArea')
    const pdfArea = document.getElementById('ReaderPDFArea')
    if (!shell || !pdfArea || !readerState.pdfObjectURL) return

    cleanupReaderView()
    if (picker) picker.classList.add('hidden')
    shell.classList.remove('hidden')
    shell.classList.add('flex')
    setReaderHeaderTitle(readerState.fileName, book)

    if (mainArea) {
        mainArea.classList.add('hidden')
        mainArea.classList.remove('flex')
    }
    if (flipArea) {
        flipArea.classList.add('hidden')
        flipArea.classList.remove('flex')
    }
    if (flipSteps) {
        flipSteps.classList.add('hidden')
    }
    restoreReaderPageLayout()
    restoreReaderHeaderToolbar()

    // PDF 查看器由浏览器原生 iframe 承载，容器高度用内联样式兜底，避免 Tailwind 未扫描运行时类时退回默认高度。
    pdfArea.style.height = 'calc(100dvh - 4rem)'
    pdfArea.style.minHeight = 'calc(100dvh - 4rem)'

    const frame = document.createElement('iframe')
    frame.className = 'w-full h-full min-h-0 flex-1 border-0 bg-base-100'
    frame.title = readerState.fileName || readerText('reader_title', 'Local Reader')
    frame.src = readerState.pdfObjectURL
    pdfArea.replaceChildren()
    pdfArea.appendChild(frame)
    pdfArea.classList.remove('hidden')
    pdfArea.classList.add('flex')
}

function renderReaderCurrentMode(book = readerState.book) {
    if (!book) return
    if (book.pdf_only) {
        renderReaderPDF(book)
        return
    }
    // 模式切换时先清空当前视图，避免卷轴/翻页 DOM 与事件状态互相影响。
    cleanupReaderView()
    normalizeReaderReadMode()
    if (Alpine.store('global').readMode === 'flip') {
        renderReaderFlipBook(book)
        return
    }
    renderReaderScrollBook(book)
}

function renderReaderScrollBook(book) {
    const mainArea = document.getElementById('ScrollMainArea')
    const flipArea = document.getElementById('ReaderFlipArea')
    const flipSteps = document.getElementById('ReaderFlipStepsRangeArea')
    const backTop = getReaderBackTopButton()
    if (!mainArea) return
    restoreReaderPageLayout()
    mainArea.classList.remove('hidden')
    mainArea.classList.add('flex')
    if (flipArea) {
        flipArea.classList.add('hidden')
        flipArea.classList.remove('flex')
    }
    if (flipSteps) {
        flipSteps.classList.add('hidden')
    }
    if (backTop) {
        backTop.style.display = 'none'
    }
    restoreReaderHeaderToolbar()

    mainArea.replaceChildren()
    const fragment = document.createDocumentFragment()
    book.PageInfos.forEach((page, index) => {
        fragment.appendChild(createReaderPageNode(page, index, book.PageInfos.length))
    })
    mainArea.appendChild(fragment)
    Alpine.initTree(mainArea)
    // 卷轴阅读先生成空 img，再由 IntersectionObserver 近屏加载图片，减少大压缩包首屏等待。
    initReaderLazyLoading()
    initReaderGestures()
    restoreReaderProgress(book)
    scheduleReaderCenterUpdate()
}

function createReaderPageNode(page, index, total) {
    const wrapper = document.createElement('div')
    wrapper.className = 'flex flex-col justify-start w-full max-w-full m-0 rounded item-center'
    wrapper.setAttribute(':style', "{ marginBottom: $store.scroll.marginBottomOnScrollMode + 'px' }")

    const img = document.createElement('img')
    img.dataset.scrollPageNum = String(index + 1)
    img.dataset.readerPageIndex = String(index)
    img.alt = page.name || `Page ${index + 1}`
    img.draggable = false
    img.className = 'w-full manga_image min-h-16 text-center select-none'
    img.setAttribute('x-data', '{ isDoublePage: false, loaded: false }')
    img.setAttribute('@load', 'isDoublePage=$event.target.naturalWidth > $event.target.naturalHeight; loaded = true; window.ComiGoReader?.scheduleCenterUpdate();')
    img.setAttribute('@error', 'loaded = false')
    img.setAttribute(
        ':style',
        "{ width: $store.global.isLandscape?($store.scroll.widthUseFixedValue? (isDoublePage ? $store.scroll.doublePageWidth_PX +'px': $store.scroll.singlePageWidth_PX +'px'): (isDoublePage ? $store.scroll.doublePageWidth_Percent + '%':$store.scroll.singlePageWidth_Percent + '%')): $store.scroll.portraitWidthPercent+'%', maxWidth: '100%'}",
    )
    wrapper.appendChild(img)

    const pageHint = document.createElement('div')
    pageHint.className = 'w-full mt-0 mb-1 text-sm font-semibold text-center page_hint'
    pageHint.textContent = `${index + 1} / ${total}`
    pageHint.setAttribute('x-show', '$store.scroll.showPageNum')
    wrapper.appendChild(pageHint)
    return wrapper
}

function initReaderLazyLoading() {
    const images = document.querySelectorAll('#ScrollMainArea img.manga_image[data-reader-page-index]')
    readerState.observer = new IntersectionObserver((entries) => {
        for (const entry of entries) {
            if (!entry.isIntersecting) continue
            const img = entry.target
            loadReaderImage(img)
            readerState.observer.unobserve(img)
        }
    }, {
        root: null,
        rootMargin: '1200px 0px',
        threshold: 0.01,
    })
    images.forEach((img) => readerState.observer.observe(img))
}

async function loadReaderImage(img) {
    const index = parseInt(img.dataset.readerPageIndex, 10)
    if (!Number.isInteger(index) || img.src) return
    await setImageElementSrc(img, index)
}

async function getReaderPageObjectURL(index) {
    const session = readerState.session
    if (!Number.isInteger(index) || index < 0 || index >= (readerState.book?.PageInfos?.length || 0)) {
        return ''
    }
    if (readerState.objectURLs.has(index)) {
        return readerState.objectURLs.get(index)
    }
    try {
        const page = readerState.book.PageInfos[index]
        let blob
        if (readerState.book?.local_images) {
            blob = readerState.imageFiles[index]
        } else {
            // 图片数据只从 WASM 按需读取一次，之后通过 object URL 复用。
            const bytes = await window.ComiGoArchive.readPage(index)
            blob = new Blob([bytes], { type: guessMimeType(page?.name || '') })
        }
        if (!blob || session !== readerState.session) return ''
        // 同页并发解压可能已写入缓存，复用它以免丢失需要回收的 URL。
        if (readerState.objectURLs.has(index)) return readerState.objectURLs.get(index)
        const objectURL = URL.createObjectURL(blob)
        readerState.objectURLs.set(index, objectURL)
        return objectURL
    } catch (error) {
        console.error('[reader] load image failed:', error)
        return ''
    }
}

function guessMimeType(filename) {
    const lower = filename.toLowerCase()
    if (lower.endsWith('.jpg') || lower.endsWith('.jpeg')) return 'image/jpeg'
    if (lower.endsWith('.png')) return 'image/png'
    if (lower.endsWith('.gif')) return 'image/gif'
    if (lower.endsWith('.webp')) return 'image/webp'
    if (lower.endsWith('.svg')) return 'image/svg+xml'
    if (lower.endsWith('.bmp')) return 'image/bmp'
    if (lower.endsWith('.avif')) return 'image/avif'
    if (lower.endsWith('.html') || lower.endsWith('.htm')) return 'text/html'
    return 'application/octet-stream'
}

function getReaderPageImages() {
    return Array.from(document.querySelectorAll('#ScrollMainArea img.manga_image[data-scroll-page-num]'))
}

function resolveReaderCenterPage() {
    const centerY = window.innerHeight / 2
    let active = null
    let closestDistance = Infinity
    for (const image of getReaderPageImages()) {
        const rect = image.getBoundingClientRect()
        if (rect.height <= 0) continue
        if (rect.top <= centerY && rect.bottom >= centerY) {
            active = image
            break
        }
        const distance = Math.abs((rect.top + rect.bottom) / 2 - centerY)
        if (distance < closestDistance) {
            closestDistance = distance
            active = image
        }
    }
    if (!active) return 1
    return parseInt(active.dataset.scrollPageNum, 10) || 1
}

function scheduleReaderCenterUpdate() {
    if (!readerState.book || readerState.book.pdf_only || Alpine.store('global').readMode !== 'scroll') return
    if (readerState.centerUpdateRaf !== null) return
    readerState.centerUpdateRaf = requestAnimationFrame(() => {
        readerState.centerUpdateRaf = null
        const pageNum = resolveReaderCenterPage()
        if (pageNum === readerState.lastPageNum) return
        readerState.lastPageNum = pageNum
        Alpine.store('global').nowPageNum = pageNum
        saveReaderProgress(pageNum)
    })
}

// 暴露给抽屉插件和内联 Alpine 表达式使用，保持与 scroll.js 的全局入口类似。
window.ComiGoReader = {
    scheduleCenterUpdate: scheduleReaderCenterUpdate,
    setReadMode: setReaderReadMode,
    refreshFlip: updateReaderFlipImages,
    inputFlipPage: inputReaderFlipPage,
    showFlipToolbar: syncReaderFlipToolbar,
}

function saveReaderProgress(pageNum) {
    if (!readerState.book?.id || !Alpine.store('global').saveReadingProgress) return
    localStorage.setItem(`reader.pageNum.${readerState.book.id}`, String(pageNum))
}

function restoreReaderProgress(book) {
    const viewVersion = readerState.viewVersion
    if (!book?.id || !Alpine.store('global').saveReadingProgress) return
    const raw = localStorage.getItem(`reader.pageNum.${book.id}`)
    const pageNum = parseInt(raw, 10)
    if (!Number.isInteger(pageNum) || pageNum <= 1 || pageNum > book.PageInfos.length) return
    const target = document.querySelector(`#ScrollMainArea img[data-scroll-page-num="${pageNum}"]`)
    if (target) {
        requestAnimationFrame(() => {
            if (viewVersion !== readerState.viewVersion) return
            target.scrollIntoView({ block: 'center' })
            scheduleReaderCenterUpdate()
        })
    }
}

function normalizeReaderReadMode() {
    const mode = Alpine.store('global').readMode
    if (mode !== 'flip' && mode !== 'scroll') {
        Alpine.store('global').readMode = 'scroll'
    }
}

function setReaderReadMode(mode) {
    // reader 只提供本地卷轴阅读和翻页阅读，不引入在线卷轴加载策略。
    Alpine.store('global').readMode = mode === 'flip' ? 'flip' : 'scroll'
    if (readerState.book?.pdf_only) {
        renderReaderPDF(readerState.book)
        return
    }
    if (readerState.book) {
        renderReaderCurrentMode(readerState.book)
    } else if (Alpine.store('global').readMode !== 'flip') {
        restoreReaderPageLayout()
        restoreReaderHeaderToolbar()
    }
}

function getReaderStoredPage(book) {
    if (!book?.id || !Alpine.store('global').saveReadingProgress) return 1
    const raw = localStorage.getItem(`reader.pageNum.${book.id}`)
    const pageNum = parseInt(raw, 10)
    if (!Number.isInteger(pageNum) || pageNum < 1 || pageNum > book.PageInfos.length) return 1
    return pageNum
}

function renderReaderFlipBook(book) {
    const mainArea = document.getElementById('ScrollMainArea')
    const flipArea = document.getElementById('ReaderFlipArea')
    const flipSteps = document.getElementById('ReaderFlipStepsRangeArea')
    const backTop = getReaderBackTopButton()
    if (!flipArea) return
    applyReaderFlipLayout()

    if (mainArea) {
        mainArea.classList.add('hidden')
        mainArea.classList.remove('flex')
    }
    flipArea.classList.remove('hidden')
    flipArea.classList.add('flex')
    if (flipSteps) {
        flipSteps.classList.remove('hidden')
        flipSteps.classList.add('flex', 'flex-col', 'justify-center')
    }
    if (backTop) {
        backTop.style.display = 'none'
    }

    // 翻页阅读不保留卷轴滚动位置，恢复的是最后阅读页码。
    Alpine.store('global').nowPageNum = getReaderStoredPage(book)
    initReaderFlipListeners()
    syncReaderFlipToolbar()
    updateReaderFlipImages()
    updateReaderFlipProgress()
}

function getReaderFlipElements() {
    return {
        area: document.getElementById('ReaderFlipArea'),
        steps: document.getElementById('ReaderFlipStepsRangeArea'),
        range: document.getElementById('ReaderFlipStepsRange'),
        sliderContainer: document.getElementById('reader-flip-slider-container'),
        slider: document.getElementById('reader-flip-slider'),
        leftSlide: document.getElementById('reader-flip-left-slide'),
        rightSlide: document.getElementById('reader-flip-right-slide'),
        singleImage: document.getElementById('ReaderFlipSingleImage'),
        doubleLeft: document.getElementById('ReaderFlipDoubleImageLeft'),
        doubleRight: document.getElementById('ReaderFlipDoubleImageRight'),
    }
}

function getReaderFlipPaginationUtils() {
    return window.ComiGoFlip?.pagination
}

function getReaderFlipInteractionUtils() {
    return window.ComiGoInteraction || window.ComiGoFlip?.interaction
}

function createReaderFlipImage(className) {
    const img = document.createElement('img')
    img.className = className
    img.draggable = false
    return img
}

// 图片加载完成后只允许当前视图写入 DOM，避免切书或快速翻页串图。
async function setImageElementSrc(img, index) {
    const viewVersion = readerState.viewVersion
    if (!img) return
    if (index < 0 || index >= readerState.book.PageInfos.length) {
        img.removeAttribute('src')
        return
    }
    const url = await getReaderPageObjectURL(index)
    if (url && viewVersion === readerState.viewVersion) {
        img.src = url
        img.alt = readerState.book.PageInfos[index]?.name || `Page ${index + 1}`
    }
}

function getReaderFlipStepNext() {
    const util = getReaderFlipPaginationUtils()
    const nowPageNum = parseInt(Alpine.store('global').nowPageNum, 10)
    const allPageNum = Alpine.store('global').allPageNum
    const doublePageMode = Alpine.store('flip').doublePageMode === true
    return util?.getNextPageStep ? util.getNextPageStep(doublePageMode, nowPageNum, allPageNum) : 1
}

function getReaderFlipStepPrevious() {
    const util = getReaderFlipPaginationUtils()
    const nowPageNum = parseInt(Alpine.store('global').nowPageNum, 10)
    const doublePageMode = Alpine.store('flip').doublePageMode === true
    return util?.getPreviousPageStep ? util.getPreviousPageStep(doublePageMode, nowPageNum) : -1
}

async function updateReaderFlipImages() {
    if (!readerState.book || readerState.book.pdf_only || Alpine.store('global').readMode !== 'flip') return
    const viewVersion = ++readerState.viewVersion
    const elements = getReaderFlipElements()
    const nowPageNum = parseInt(Alpine.store('global').nowPageNum, 10)
    const allPageNum = Alpine.store('global').allPageNum
    const mangaMode = Alpine.store('flip').mangaMode
    const doublePageMode = Alpine.store('flip').doublePageMode
    const isPortrait = Alpine.store('global').isPortrait

    // 漫画模式是从右往左阅读，因此相邻页容器的左右方向需要反过来。
    if (mangaMode) {
        elements.leftSlide.style.transform = 'translateX(100%)'
        elements.rightSlide.style.transform = 'translateX(-100%)'
    } else {
        elements.leftSlide.style.transform = 'translateX(-100%)'
        elements.rightSlide.style.transform = 'translateX(100%)'
    }

    const singlePageClass = isPortrait
        ? 'object-contain w-auto max-w-full h-dvh'
        : 'h-dvh w-auto max-w-full object-contain'
    const doublePageClass = 'object-contain w-auto max-h-dvh m-0 select-none max-w-1/2 grow-0'
    const singleImgClass = 'object-contain h-dvh max-w-full max-h-dvh m-0'
    const imageLoads = []

    // 中间页是当前可见页；左右页只用于拖动/滑出动画，必须提前准备好 src。
    if (!doublePageMode) {
        imageLoads.push(setImageElementSrc(elements.singleImage, nowPageNum - 1))
        elements.leftSlide.replaceChildren()
        if (nowPageNum > 1) {
            const prev = createReaderFlipImage(singlePageClass)
            elements.leftSlide.appendChild(prev)
            imageLoads.push(setImageElementSrc(prev, nowPageNum - 2))
        }
        elements.rightSlide.replaceChildren()
        if (nowPageNum < allPageNum) {
            const next = createReaderFlipImage(singlePageClass)
            elements.rightSlide.appendChild(next)
            imageLoads.push(setImageElementSrc(next, nowPageNum))
        }
    } else {
        // 双页模式与 /flip 页面保持一致：第一页作为封面单独显示，
        // 第 2 页起才与下一页组成跨页，避免首次进入时把第二页误塞进封面屏。
        const hasSecondPage = nowPageNum > 1 && nowPageNum < allPageNum
        const leftIndex = mangaMode ? (hasSecondPage ? nowPageNum : -1) : nowPageNum - 1
        const rightIndex = mangaMode ? nowPageNum - 1 : (hasSecondPage ? nowPageNum : -1)
        imageLoads.push(setImageElementSrc(elements.doubleLeft, leftIndex))
        imageLoads.push(setImageElementSrc(elements.doubleRight, rightIndex))
        elements.leftSlide.replaceChildren()
        elements.rightSlide.replaceChildren()

        const appendReaderDoubleScreen = (container, pageNum) => {
            if (pageNum < 1 || pageNum > allPageNum) return
            const screenHasSecondPage = pageNum > 1 && pageNum < allPageNum
            if (!screenHasSecondPage) {
                const img = createReaderFlipImage(singleImgClass)
                container.appendChild(img)
                imageLoads.push(setImageElementSrc(img, pageNum - 1))
                return
            }

            const currentImg = createReaderFlipImage(doublePageClass)
            const nextImg = createReaderFlipImage(doublePageClass)
            if (mangaMode) {
                container.appendChild(nextImg)
                container.appendChild(currentImg)
            } else {
                container.appendChild(currentImg)
                container.appendChild(nextImg)
            }
            imageLoads.push(setImageElementSrc(currentImg, pageNum - 1))
            imageLoads.push(setImageElementSrc(nextImg, pageNum))
        }

        const previousStep = getReaderFlipStepPrevious()
        if (previousStep !== 0) {
            appendReaderDoubleScreen(elements.leftSlide, nowPageNum + previousStep)
        }
        const nextStep = getReaderFlipStepNext()
        if (nextStep !== 0) {
            appendReaderDoubleScreen(elements.rightSlide, nowPageNum + nextStep)
        }
    }

    // 等待相邻页加载完成再复位 slider，避免快速滑动时动画末端闪白。
    await Promise.all(imageLoads)
    if (viewVersion !== readerState.viewVersion) return
    resetReaderFlipSlider()
    updateReaderFlipProgress()
}

function updateReaderFlipProgress() {
    const range = document.getElementById('ReaderFlipStepsRange')
    if (!range) return
    const allPageNum = Alpine.store('global').allPageNum || 1
    const nowPageNum = Alpine.store('global').nowPageNum || 1
    const value = Alpine.store('flip').mangaMode ? allPageNum - nowPageNum + 1 : nowPageNum
    range.value = value
    const percent = allPageNum <= 1 ? 0 : ((value - 1) / (allPageNum - 1)) * 100
    range.style.setProperty('--value-percent', `${percent}%`)
}

function inputReaderFlipPage(event) {
    const inputValue = parseInt(event.target.value, 10)
    const target = Alpine.store('flip').mangaMode
        ? Alpine.store('global').allPageNum - inputValue + 1
        : inputValue
    jumpReaderFlipPage(target)
}

function jumpReaderFlipPage(pageNum) {
    const allPageNum = Alpine.store('global').allPageNum
    const target = Math.min(Math.max(parseInt(pageNum, 10) || 1, 1), allPageNum)
    Alpine.store('global').nowPageNum = target
    saveReaderProgress(target)
    updateReaderFlipImages()
}

function addReaderFlipPage(step) {
    const nowPageNum = parseInt(Alpine.store('global').nowPageNum, 10)
    const allPageNum = Alpine.store('global').allPageNum
    const target = nowPageNum + step
    if (target > allPageNum) {
        if (typeof showToast === 'function') showToast(i18next.t('hint_last_page'), 'warning')
        return
    }
    if (target < 1) {
        if (typeof showToast === 'function') showToast(i18next.t('hint_first_page'), 'warning')
        return
    }
    jumpReaderFlipPage(target)
}

function toNextReaderFlipPage() {
    const step = getReaderFlipStepNext()
    if (step === 0) {
        if (typeof showToast === 'function') showToast(i18next.t('hint_last_page'), 'warning')
        return
    }
    addReaderFlipPage(step)
}

function toPreviousReaderFlipPage() {
    const step = getReaderFlipStepPrevious()
    if (step === 0) {
        if (typeof showToast === 'function') showToast(i18next.t('hint_first_page'), 'warning')
        return
    }
    addReaderFlipPage(step)
}

function resetReaderFlipSlider() {
    const elements = getReaderFlipElements()
    cancelAnimationFrame(readerState.flip.animationID)
    readerState.flip.isAnimating = false
    readerState.flip.isSwiping = false
    readerState.flip.hasMoved = false
    readerState.flip.horizontalLocked = false
    readerState.flip.currentTranslate = 0
    if (elements.slider) {
        // 复位必须跳过 Tailwind transition，否则下一次手势开始会出现残留动画。
        elements.slider.style.transition = 'none'
        elements.slider.style.transform = 'translateX(0)'
        elements.slider.offsetHeight
        elements.slider.style.transition = ''
    }
}

function getReaderPointerPoint(event) {
    const touch = event.touches?.[0] || event.changedTouches?.[0]
    const pointer = touch || event
    return {
        x: pointer?.clientX || 0,
        y: pointer?.clientY || 0,
    }
}

function setReaderFlipTranslate(value) {
    const elements = getReaderFlipElements()
    if (!elements.slider) return
    readerState.flip.currentTranslate = value
    elements.slider.style.transition = 'none'
    elements.slider.style.transform = `translate3d(${value}px, 0, 0)`
}

// 边界拖动使用阻尼，既给出反馈，也避免第一页/末页被硬推到空白区域。
function getReaderRubberBandTranslate(diffX) {
    const limit = Math.min(window.innerWidth * 0.18, 72)
    const distance = Math.abs(diffX)
    const eased = limit * (1 - Math.exp(-distance / limit))
    return Math.sign(diffX) * eased
}

function easeOutReaderFlip(x) {
    return 1 - Math.pow(1 - x, 3)
}

function animateReaderFlipTo(targetPosition, duration, onComplete) {
    const elements = getReaderFlipElements()
    if (!elements.slider) return
    cancelAnimationFrame(readerState.flip.animationID)
    readerState.flip.isAnimating = true
    const startPosition = readerState.flip.currentTranslate
    let startedAt = null

    function animate(timestamp) {
        if (startedAt === null) startedAt = timestamp
        const progress = Math.min((timestamp - startedAt) / duration, 1)
        const eased = easeOutReaderFlip(progress)
        setReaderFlipTranslate(startPosition + (targetPosition - startPosition) * eased)
        if (progress < 1) {
            readerState.flip.animationID = requestAnimationFrame(animate)
            return
        }
        readerState.flip.isAnimating = false
        readerState.flip.currentTranslate = targetPosition
        if (typeof onComplete === 'function') onComplete()
    }

    readerState.flip.animationID = requestAnimationFrame(animate)
}

function animateReaderFlipReset() {
    // 滑动距离不足或触碰边界时回弹到当前页。
    const duration = Alpine.store('flip').resetAnimationDuration || 320
    animateReaderFlipTo(0, duration, () => {
        readerState.flip.currentTranslate = 0
        readerState.flip.hasMoved = false
    })
}

function animateReaderFlipSlide(direction) {
    // 松手后先把当前 slider 补完到整屏宽度，再提交页码切换。
    const width = getReaderFlipElements().sliderContainer?.clientWidth || window.innerWidth
    const targetPosition = direction === 'left' ? -width : width
    const duration = Alpine.store('flip').swipeAnimationDuration || 260
    animateReaderFlipTo(targetPosition, duration, () => {
        const mangaMode = Alpine.store('flip').mangaMode
        const turnForward = (direction === 'left' && !mangaMode) || (direction === 'right' && mangaMode)
        if (turnForward) {
            toNextReaderFlipPage()
        } else {
            toPreviousReaderFlipPage()
        }
        readerState.flip.suppressClickUntil = Date.now() + 350
    })
}

function readerFlipShouldBlock(diffX) {
    const util = getReaderFlipPaginationUtils()
    if (util?.shouldBlockScrollBoundary) {
        return util.shouldBlockScrollBoundary(
            diffX,
            Alpine.store('flip').mangaMode,
            Alpine.store('global').nowPageNum,
            Alpine.store('global').allPageNum,
            Alpine.store('flip').doublePageMode === true,
        )
    }
    return false
}

function readerFlipTouchStart(event) {
    if (Alpine.store('global').readMode !== 'flip' || !Alpine.store('flip').swipeTurn || readerState.flip.isAnimating) return
    const point = getReaderPointerPoint(event)
    readerState.flip.startTime = Date.now()
    readerState.flip.isSwiping = true
    readerState.flip.hasMoved = false
    readerState.flip.horizontalLocked = false
    readerState.flip.touchStartX = point.x
    readerState.flip.touchStartY = point.y
    readerState.flip.currentTranslate = 0
    cancelAnimationFrame(readerState.flip.animationID)
    const elements = getReaderFlipElements()
    if (elements.slider) {
        // 拖动期间 transform 必须完全跟手，不能使用 CSS transition。
        elements.slider.style.transition = 'none'
    }
}

function readerFlipTouchMove(event) {
    const elements = getReaderFlipElements()
    if (!readerState.flip.isSwiping || !Alpine.store('flip').swipeTurn || !elements.slider || readerState.flip.isAnimating) return
    const point = getReaderPointerPoint(event)
    const diffX = point.x - readerState.flip.touchStartX
    const diffY = point.y - readerState.flip.touchStartY

    if (!readerState.flip.horizontalLocked) {
        if (Math.abs(diffX) < 8 && Math.abs(diffY) < 8) return
        if (Math.abs(diffY) > Math.abs(diffX) * 1.15) {
            // 明显是纵向手势时交还给页面滚动，避免误触发翻页。
            readerState.flip.isSwiping = false
            return
        }
        readerState.flip.horizontalLocked = true
    }

    readerState.flip.hasMoved = true
    const translate = readerFlipShouldBlock(diffX) ? getReaderRubberBandTranslate(diffX) : diffX
    setReaderFlipTranslate(translate)
    if (event.cancelable) event.preventDefault()
}

function readerFlipTouchEnd(event) {
    if (!readerState.flip.isSwiping || !Alpine.store('flip').swipeTurn || readerState.flip.isAnimating) return
    readerState.flip.isSwiping = false
    const point = getReaderPointerPoint(event)
    const diffX = point.x - readerState.flip.touchStartX
    if (!readerState.flip.hasMoved || !readerState.flip.horizontalLocked) {
        readerState.flip.currentTranslate = 0
        return
    }
    const quick = Date.now() - readerState.flip.startTime < (Alpine.store('flip').swipeTimeout || 300) && Math.abs(diffX) > 44
    const threshold = Alpine.store('flip').swipeThreshold || 100
    let direction = null
    if (diffX < -threshold || (quick && diffX < 0)) direction = 'left'
    if (diffX > threshold || (quick && diffX > 0)) direction = 'right'
    if (readerFlipShouldBlock(diffX) || !direction) {
        animateReaderFlipReset()
        if (readerState.flip.hasMoved) readerState.flip.suppressClickUntil = Date.now() + 300
        return
    }
    // 触摸滑动结束后浏览器可能补发 click，短时间抑制以免二次翻页。
    readerState.flip.suppressClickUntil = Date.now() + 600
    animateReaderFlipSlide(direction)
}

function onReaderFlipClick(event) {
    if (Date.now() < readerState.flip.suppressClickUntil || readerState.flip.isSwiping || readerState.flip.isAnimating || Math.abs(readerState.flip.currentTranslate) > 10) return
    if (getInReaderSettingArea(event)) {
        if (Alpine.store('flip').autoAlign) {
            document.getElementById('reader-flip-slider-container')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
        }
        showReaderFlipToolbar()
        openReaderSettings()
        return
    }
    const leftSide = event.clientX < window.innerWidth * 0.5
    if ((leftSide && !Alpine.store('flip').mangaMode) || (!leftSide && Alpine.store('flip').mangaMode)) {
        toPreviousReaderFlipPage()
    } else {
        toNextReaderFlipPage()
    }
}

function onReaderFlipWheel(event) {
    if (!Alpine.store('flip').wheelFlip || Alpine.store('global').readMode !== 'flip') return
    if (event.deltaY === 0 || readerState.flip.wheelThrottleTimer || readerState.flip.isAnimating) return
    event.preventDefault()
    readerState.flip.wheelThrottleTimer = setTimeout(() => {
        readerState.flip.wheelThrottleTimer = null
    }, Alpine.store('flip').wheelThrottleDelay || 250)
    if (event.deltaY > 0) {
        toNextReaderFlipPage()
    } else {
        toPreviousReaderFlipPage()
    }
}

function onReaderFlipMouseMove(event) {
    if (Alpine.store('global').readMode !== 'flip') return
    const elements = getReaderFlipElements()
    const x = event.clientX
    const y = event.clientY
    const inSetArea = getInReaderSettingArea(event)
    if (inSetArea) {
        event.currentTarget.style.cursor = getReaderCursorStyle('settings')
        showReaderFlipToolbar()
        return
    }

    const stepsRect = elements.steps?.getBoundingClientRect()
    if (readerFlipPointInRect(stepsRect, x, y)) {
        event.currentTarget.style.cursor = 'default'
        return
    }

    const leftSide = x < window.innerWidth * 0.5
    const mangaMode = Alpine.store('flip').mangaMode
    const nowPageNum = Alpine.store('global').nowPageNum
    const allPageNum = Alpine.store('global').allPageNum
    if (leftSide) {
        if ((!mangaMode && nowPageNum === 1) || (mangaMode && nowPageNum === allPageNum)) {
            event.currentTarget.style.cursor = getReaderCursorStyle('prohibited')
            return
        }
        event.currentTarget.style.cursor = getReaderCursorStyle('left')
        return
    }
    if ((!mangaMode && nowPageNum === allPageNum) || (mangaMode && nowPageNum === 1)) {
        event.currentTarget.style.cursor = getReaderCursorStyle('prohibited')
        return
    }
    event.currentTarget.style.cursor = getReaderCursorStyle('right')
}

function onReaderFlipMouseLeave(event) {
    event.currentTarget.style.cursor = ''
}

function initReaderFlipListeners() {
    const elements = getReaderFlipElements()
    if (!elements.sliderContainer || readerState.flip.initialized) return
    readerState.flip.initialized = true
    // 监听器只注册一次；模式切换时复用同一套 DOM，避免重复绑定导致一次手势翻多页。
    elements.sliderContainer.addEventListener('touchstart', readerFlipTouchStart)
    elements.sliderContainer.addEventListener('touchmove', readerFlipTouchMove, { passive: false })
    elements.sliderContainer.addEventListener('touchend', readerFlipTouchEnd)
    elements.sliderContainer.addEventListener('touchcancel', readerFlipTouchEnd)
    elements.sliderContainer.addEventListener('mousedown', readerFlipTouchStart)
    elements.sliderContainer.addEventListener('mousemove', readerFlipTouchMove)
    elements.sliderContainer.addEventListener('mouseup', readerFlipTouchEnd)
    elements.sliderContainer.addEventListener('mouseleave', readerFlipTouchEnd)
    elements.area.addEventListener('click', onReaderFlipClick)
    elements.area.addEventListener('wheel', onReaderFlipWheel, { passive: false })
    elements.area.addEventListener('mousemove', onReaderFlipMouseMove)
    elements.area.addEventListener('mouseleave', onReaderFlipMouseLeave)
    document.addEventListener('mousemove', onReaderFlipDocumentMouseMove)
}

function getReaderFlipToolbarElements() {
    return {
        header: document.getElementById('header'),
        steps: document.getElementById('ReaderFlipStepsRangeArea'),
    }
}

function getReaderLayoutElements() {
    return {
        header: document.getElementById('header'),
        footer: document.getElementById('ReaderFooter') || document.querySelector('footer.footer'),
        root: document.getElementById('ReaderRoot'),
        shell: document.getElementById('ReaderShell'),
        flipArea: document.getElementById('ReaderFlipArea'),
    }
}

function isReaderFlipModeActive() {
    return !readerState.book?.pdf_only && Alpine.store('global').readMode === 'flip'
}

function clearReaderFlipToolbarTimer() {
    if (readerState.flip.toolbarHideTimer) {
        clearTimeout(readerState.flip.toolbarHideTimer)
        readerState.flip.toolbarHideTimer = null
    }
}

function restoreReaderHeaderToolbar() {
    clearReaderFlipToolbarTimer()
    const { header, steps } = getReaderFlipToolbarElements()
    if (header) {
        header.style.opacity = '1'
        header.style.transform = 'translateY(0)'
    }
    if (steps) {
        steps.style.opacity = '1'
        steps.style.transform = 'translateY(0)'
    }
}

function applyReaderFlipLayout() {
    const { header, footer, root, shell, flipArea } = getReaderLayoutElements()
    // 翻页阅读需要占满视口；底部 footer 会挤压图片，因此进入翻页时隐藏。
    if (footer) {
        footer.style.setProperty('display', 'none', 'important')
    }
    if (root) {
        root.style.minHeight = '100dvh'
    }
    if (shell) {
        shell.style.minHeight = '100dvh'
    }
    if (flipArea) {
        flipArea.style.height = Alpine.store('flip').autoHideToolbar ? '100dvh' : 'calc(100dvh - 3rem)'
        flipArea.style.minHeight = Alpine.store('flip').autoHideToolbar ? '100dvh' : 'calc(100dvh - 3rem)'
    }
    if (!header) return
    if (Alpine.store('flip').autoHideToolbar) {
        header.style.position = 'fixed'
        header.style.top = '0'
        header.style.left = '0'
        header.style.right = '0'
        header.style.width = '100%'
        header.style.zIndex = '30'
        header.style.backdropFilter = 'blur(16px)'
        return
    }
    header.style.position = ''
    header.style.top = ''
    header.style.left = ''
    header.style.right = ''
    header.style.width = ''
    header.style.zIndex = ''
    header.style.backdropFilter = ''
}

function restoreReaderPageLayout() {
    const { header, footer, root, shell, flipArea } = getReaderLayoutElements()
    // 退出翻页阅读时撤销所有内联样式，避免影响卷轴阅读和普通页面布局。
    if (footer) {
        footer.style.removeProperty('display')
    }
    if (root) {
        root.style.minHeight = ''
    }
    if (shell) {
        shell.style.minHeight = ''
    }
    if (flipArea) {
        flipArea.style.height = ''
        flipArea.style.minHeight = ''
    }
    if (header) {
        header.style.position = ''
        header.style.top = ''
        header.style.left = ''
        header.style.right = ''
        header.style.width = ''
        header.style.zIndex = ''
        header.style.backdropFilter = ''
    }
}

function showReaderFlipToolbar() {
    const { header, steps } = getReaderFlipToolbarElements()
    if (!header || !steps) return
    clearReaderFlipToolbarTimer()
    if (!isReaderFlipModeActive()) {
        restoreReaderHeaderToolbar()
        return
    }
    header.style.opacity = Alpine.store('flip').autoHideToolbar ? '0.9' : '1'
    steps.style.opacity = Alpine.store('flip').autoHideToolbar ? '0.9' : '1'
    header.style.transform = 'translateY(0)'
    steps.style.transform = 'translateY(0)'
}

function hideReaderFlipToolbar() {
    const { header, steps } = getReaderFlipToolbarElements()
    if (!header || !steps || !isReaderFlipModeActive() || !Alpine.store('flip').autoHideToolbar) return
    header.style.opacity = '0'
    steps.style.opacity = '0'
    header.style.transform = 'translateY(-100%)'
    steps.style.transform = 'translateY(100%)'
}

function syncReaderFlipToolbar() {
    clearReaderFlipToolbarTimer()
    if (!isReaderFlipModeActive()) {
        restoreReaderPageLayout()
        restoreReaderHeaderToolbar()
        return
    }
    applyReaderFlipLayout()
    showReaderFlipToolbar()
    if (Alpine.store('flip').autoHideToolbar) {
        // 自动隐藏只作用于翻页阅读，卷轴阅读继续使用普通 header/footer。
        readerState.flip.toolbarHideTimer = setTimeout(hideReaderFlipToolbar, 1000)
    }
}

function readerFlipPointInRect(rect, x, y) {
    const util = getReaderFlipInteractionUtils()
    return util?.isPointInRect ? util.isPointInRect(rect, x, y) : Boolean(rect && x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom)
}

function onReaderFlipDocumentMouseMove(event) {
    if (!isReaderFlipModeActive()) return
    const { header, steps } = getReaderFlipToolbarElements()
    const x = event.clientX
    const y = event.clientY
    const nearHeader = Alpine.store('flip').autoHideToolbar ? y <= 80 : readerFlipPointInRect(header?.getBoundingClientRect(), x, y)
    const nearSteps = Alpine.store('flip').autoHideToolbar ? y >= window.innerHeight - 80 : readerFlipPointInRect(steps?.getBoundingClientRect(), x, y)
    if (getInReaderSettingArea(event) || nearHeader || nearSteps) {
        showReaderFlipToolbar()
    } else {
        hideReaderFlipToolbar()
    }
}

// 判断点击位置是否位于屏幕中央设置区域；只复用公共几何判断，保留 reader 自己的响应行为。
function getInReaderSettingArea(event) {
    const pointer = event.touches ? event.touches[0] : event
    if (!pointer) return false

    const util = getReaderFlipInteractionUtils()
    return Boolean(util?.isInSetArea?.(pointer.clientX, pointer.clientY, window.innerWidth, window.innerHeight, 0.15))
}

function openReaderSettings() {
    const button = document.getElementById('OpenSettingButton')
    if (button) {
        button.click()
    }
}

function onReaderClick(event) {
    if (getInReaderSettingArea(event)) {
        openReaderSettings()
    }
}

function onReaderMouseMove(event) {
    event.currentTarget.style.cursor = getInReaderSettingArea(event) ? getReaderCursorStyle('settings') : ''
}

function initReaderGestures() {
    const mainArea = document.getElementById('ScrollMainArea')
    if (!mainArea || mainArea.dataset.readerGesturesReady === 'true') return

    mainArea.dataset.readerGesturesReady = 'true'
    // 卷轴阅读保留中间区域打开设置的交互，和在线 scroll 阅读页保持一致。
    mainArea.addEventListener('mousemove', onReaderMouseMove)
    mainArea.addEventListener('click', onReaderClick)
    mainArea.addEventListener('touchstart', onReaderClick, { passive: true })
}

// 返回顶部交由浏览器平滑滚动；减少动态效果时直接定位。
function scrollReaderToTop() {
    window.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
}

function getReaderBackTopButton() {
    if (!readerState.backTopButton) {
        readerState.backTopButton = document.getElementById('BackTopButton')
    }
    return readerState.backTopButton
}

function initReaderInput() {
    const input = document.getElementById('ReaderArchiveInput')
    const dropArea = document.getElementById('ReaderDropArea')
    if (!input || !dropArea) return

    input.addEventListener('change', () => openReaderFiles(input.files))
    const headerTitle = getReaderHeaderTitle()
    if (headerTitle) {
        headerTitle.addEventListener('click', () => {
            if (readerState.book) {
                chooseReaderArchiveAgain()
            }
        })
    }
    for (const eventName of ['dragenter', 'dragover']) {
        dropArea.addEventListener(eventName, (event) => {
            event.preventDefault()
            dropArea.classList.add('border-blue-500')
        })
    }
    for (const eventName of ['dragleave', 'drop']) {
        dropArea.addEventListener(eventName, (event) => {
            event.preventDefault()
            dropArea.classList.remove('border-blue-500')
        })
    }
    dropArea.addEventListener('drop', (event) => {
        openReaderFiles(event.dataTransfer?.files)
    })
}

function initReaderBackTop() {
    const btn = getReaderBackTopButton()
    if (!btn) return
    btn.addEventListener('click', () => scrollReaderToTop())
    window.addEventListener('scroll', () => {
        const scrollTop = document.documentElement.scrollTop || document.body.scrollTop
        readerState.scrollDownFlag = scrollTop > readerState.scrollTopSave
        const step = readerState.scrollTopSave - scrollTop
        readerState.scrollTopSave = scrollTop
        if (step < -10 || step > 10) {
            readerState.showBackTopFlag = scrollTop > 400 && !readerState.scrollDownFlag
            btn.style.display = readerState.showBackTopFlag ? 'block' : 'none'
        }
        scheduleReaderCenterUpdate()
    }, { passive: true })
}

function initReaderResize() {
    const onResize = () => {
        Alpine.store('scroll').imageMaxWidth = window.innerWidth
        Alpine.store('global').checkOrientation()
        scheduleReaderCenterUpdate()
        // 横竖屏或窗口变化会影响单双页尺寸，需要重建翻页相邻页。
        updateReaderFlipImages()
    }
    onResize()
    window.addEventListener('resize', onResize)
}

document.addEventListener('DOMContentLoaded', () => {
    Alpine.store('global').onlineBook = false
    setReaderDefaultHeaderTitle()
    normalizeReaderReadMode()
    const session = readerState.session
    loadArchiveWasm().catch((error) => {
        if (session !== readerState.session) return
        console.error('[reader] preload wasm failed:', error)
        setReaderStatus(String(error?.message || error), 'error')
    })
    initReaderInput()
    initReaderBackTop()
    initReaderResize()
    initReaderGestures()
})

window.addEventListener('keydown', (event) => {
    if (Alpine.store('global').readMode !== 'flip' || !readerState.book) return
    const key = event.key.toLowerCase()
    if (key === 'arrowleft' || key === 'h' || key === ',' || key === '<' || key === 'pageup') {
        event.preventDefault()
        if (Alpine.store('flip').mangaMode) {
            toNextReaderFlipPage()
        } else {
            toPreviousReaderFlipPage()
        }
    }
    if (key === 'arrowright' || key === 'l' || key === '.' || key === '>' || key === 'pagedown' || key === ' ') {
        event.preventDefault()
        if (Alpine.store('flip').mangaMode) {
            toPreviousReaderFlipPage()
        } else {
            toNextReaderFlipPage()
        }
    }
    if (key === 'home') {
        jumpReaderFlipPage(1)
    }
    if (key === 'end') {
        jumpReaderFlipPage(Alpine.store('global').allPageNum)
    }
})
