const db = chrome.storage.local
if (!self.document) {
  // Reuse the same crescent silhouette for all toolbar states.
  const ctx = new OffscreenCanvas(32,32).getContext('2d')
  const icons = ['#4d627d','#ffbf47','#88888880'].map(color => {
    ctx.clearRect(0,0,32,32)
    ctx.fillStyle = color
    ctx.fill(new Path2D('M12.3 2.2A14.4 14.4 0 1 0 29.5 19.4A12.25 12.25 0 0 1 12.3 2.2'))
    return ctx.getImageData(0,0,32,32)
  })
  chrome.action.setIcon({imageData:icons[2]})
  chrome.runtime.onMessage.addListener((active,{tab}) => {
    if (tab && typeof active==='boolean' && !restricted(tab.url)) {
      chrome.action.enable(tab.id).catch(()=>{})
      chrome.action.setIcon({tabId:tab.id,imageData:icons[+active]}).catch(()=>{})
    }
  })
  function restricted(url) {
    return /^https?:\/\/(chromewebstore\.google\.com\/|chrome\.google\.com\/webstore)/.test(url)
  }
  let queue = Promise.resolve()
  chrome.action.onClicked.addListener(({url}) => {
    if (!/^https?:/.test(url) || restricted(url)) return
    const key = '@' + new URL(url).hostname
    queue = queue.then(async () => {
      if ((await db.get(key))[key]===0) await db.remove(key)
      else await db.set({[key]:0})
    }).catch(console.error)
  })
} else {
  // Embedded documents follow the outer site, including nested frames.
  const origins = location.ancestorOrigins
  const outer = origins[origins.length-1]
  const key = '@' + (outer ? (/^https?:/.test(outer) ? new URL(outer).hostname : '') : location.hostname)
  let stop, revision = 0

  function start() {
    if (!/(^|\.)youtube\.com$/.test(location.hostname)) return stylePage()
    // YouTube can set html[dark] after document_end and between SPA navigations.
    const root=document.documentElement
    let undo
    function update() {
      if(root.hasAttribute('dark')) {
        undo?.()
        undo=null
      } else undo??=stylePage()
    }
    const observer=new MutationObserver(update)
    observer.observe(root,{attributeFilter:['dark']})
    update()
    return ()=>{observer.disconnect();undo?.()}
  }

  function stylePage() {
    // Use MediaWiki's own assets and colors without changing account preferences.
    const classes = document.documentElement.classList
    const old = [...classes].find(x => x.startsWith('skin-theme-clientpref-'))
    const night = 'skin-theme-clientpref-night'
    if (old && /(^|\.)wikipedia\.org$/.test(location.hostname)) {
      classes.replace(old, night)
      return () => classes.replace(night, old)
    }

    // Prefer a site's own palette. Verify the result before keeping a theme switch.
    let ctx
    const html=document.documentElement, body=document.body
    function nativeDark() {
      function level(c) {
        const [r,g,b]=rgbOf(c)
        return .3*r+.59*g+.11*b
      }
      const main=document.querySelector('main,[role=main]')
      for(const el of [main,body,html]) {
        if(!el) continue
        const s=getComputedStyle(el), bg=background(el,s)
        if(!bg.startsWith('rgb(')) continue
        if(level(bg)>110) return false
        if(el!==main) {
          const ink=body.getAnimations().find(a=>a.transitionProperty==='color')?.effect.getKeyframes().at(-1).color
          return level(ink||getComputedStyle(body).color)>140
        }
      }
      return false
    }
    if(body && nativeDark()) return ()=>{}
    if(body) {
      // CSS light-dark() follows color-scheme without changing browser preferences.
      if(getComputedStyle(html).colorScheme.includes('dark')) {
        const styles=document.adoptedStyleSheets, theme=new CSSStyleSheet()
        theme.replaceSync(':root{color-scheme:dark!important}')
        styles.push(theme)
        function undo() {
          const i=styles.indexOf(theme)
          if(i>=0) styles.splice(i,1)
        }
        if(nativeDark()) return undo
        undo()
      }
      // Only try conventions advertised by the site. Never click settings controls.
      const hints=[...document.querySelectorAll('style')].map(e=>e.textContent).join(' ')
      for(const el of [html,body]) {
        for(const name of ['data-theme','data-bs-theme','data-color-mode','data-mode','class']) {
          const value=el.getAttribute(name), list=el.classList
          const cls=name==='class'
          const light=cls && ['light','light-mode','theme-light'].find(c=>list.contains(c))
          const night=cls && (light?light.replace('light','dark'):el===html && hints.match(/\.(dark-mode|theme-dark|dark)(?![\w-])/)?.[1])
          if(cls?!night||list.contains(night):!(/^(light|auto|system)$/.test(value) || value===null && el===html && hints.includes('['+name+'='))) continue
          function restore() {
            if(cls) {
              if(light) list.replace(night,light)
              else list.remove(night)
              if(value===null && !list.length) el.removeAttribute(name)
            } else if(el.getAttribute(name)==='dark') {
              if(value===null) el.removeAttribute(name)
              else el.setAttribute(name,value)
            }
          }
          if(cls) light?list.replace(light,night):list.add(night)
          else el.setAttribute(name,'dark')
          if(nativeDark()) return restore
          restore()
        }
      }
    }

    const sheet = new CSSStyleSheet()
    const roots = new Set()
    const mark = 'data-luna-bg'
    const skip = 'img,picture,video,canvas,svg,svg *,iframe,object,script,style,link,meta'
    const rules = new Map()
    const pending = new Set()
    let frame
    sheet.replaceSync(`
      :root{color-scheme:dark}
      ${top===self?':root{background-color:#222!important}':''}
      :is(:root,:host) :is(input,textarea)::placeholder{color:#bbb!important;opacity:1!important}
      :root,:is(:root,:host) :not(${skip}){color:#eee!important;border-color:#555}
      :is(:root,:host) [${mark}~="blue"]{color:#acf!important}
      :is(:root,:host) [${mark}~="white"]{filter:brightness(0) invert(1)!important}
      :is(:root,:host) [${mark}~="hidden"]{color:transparent!important;-webkit-text-fill-color:transparent!important}
      :is(:root,:host) [${mark}~="front"]{z-index:2!important}
      :is(:root,:host) [${mark}~="relative"]{position:relative}
      :is(:root,:host) [${mark}~="icon"]{background-color:#494e54!important;color:white!important}
      :is(:root,:host) :is(a,button,[role=button],[role=link],[role=menuitem]):is(:hover,:focus-visible) [${mark}~="icon"],
      :is(:root,:host) [${mark}~="icon"]:is(:hover,:focus-visible){background-color:#696e74!important}
      :is(:root,:host) [${mark}~="hover"]:hover,
      :is(:root,:host) [${mark}~="focus"]:focus-within{background-color:#51565c!important}
      :is(:root,:host) :disabled{color:#aaa!important}
    `)
    // Keep colored surfaces and mid-gray controls distinct from light panels.
    function accent(r,g,b) {
      const min=Math.min(r,g,b), max=Math.max(r,g,b)
      return min<165 && max-min>=40
    }
    function dark(color) {
      return color.replace(/(rgba?)\((\d+), (\d+), (\d+)/g, (all, fn, r, g, b) => {
        if (r*.3 + g*.59 + b*.11 < 150 || accent(r,g,b)) return all
        return fn+'('+[r,g,b].map(n=>Math.round(9+n*.1)).join(', ')
      })
    }
    // Sample the original text, including separately styled children of links.
    const link = 'a:any-link,[role="link"]'
    function rgbOf(color) {
      let rgb
      if (color.startsWith('rgb')) rgb = color.match(/\d+/g).map(Number)
      else {
        // Resolve wide-gamut and perceptual CSS colors to sRGB on demand.
        ctx ??= new OffscreenCanvas(1,1).getContext('2d',{willReadFrequently:true})
        ctx.fillStyle = color
        ctx.clearRect(0,0,1,1)
        ctx.fillRect(0,0,1,1)
        rgb = ctx.getImageData(0,0,1,1).data
      }
      return rgb
    }
    function blue([r,g,b]) {
      const delta = b - Math.min(r,g)
      return delta >= 24 && b > r && b > g && g-r > -.25*delta && g-r < .84*delta
    }
    const menu = 'nav,header,[role=navigation],[role=menu],[class*="menu" i],[class*="nav-" i]'
    const logo = '[class*="logo" i],[id*="logo" i],[aria-label*="logo" i],[alt*="logo" i],[class*="wordmark" i]'
    const samples = new Map()
    let alive = true
    function candidate(el,url) {
      if(el.closest('[class*="cart" i],[aria-label*="cart" i],[class*="basket" i],[class*="wallet" i]') && !el.closest(logo)) return false
      return el.closest(logo) || /logo|wordmark|ext-nav/i.test(url.slice(0,250)) ||
        el.closest(menu) && el.closest('a,button,[role=menuitem]')
    }
    // Require transparent space and dark neutral ink; reject photos and colored marks.
    function sample(img) {
      try {
        const c = new OffscreenCanvas(48,24).getContext('2d')
        c.drawImage(img,0,0,48,24)
        const pixels = c.getImageData(0,0,48,24).data
        let ink=0, clear=0
        for(let i=0;i<pixels.length;i+=4) {
          const r=pixels[i], g=pixels[i+1], b=pixels[i+2], a=pixels[i+3]
          if(a<12) clear++
          if(a<80) continue
          const max=Math.max(r,g,b)
          if(max>130 || max-Math.min(r,g,b)>22) return false
          ink++
        }
        return ink>5 && clear>55
      } catch { return false }
    }
    function bitmap(el,url) {
      if(!url || !candidate(el,url)) return false
      if(samples.has(url)) {
        const result=samples.get(url)
        if(result instanceof Set) {result.add(el);return false}
        return result
      }
      if(el instanceof HTMLImageElement && el.complete && el.naturalWidth &&
          (url.startsWith('data:') || new URL(url).origin===location.origin || el.crossOrigin)) {
        const result=sample(el)
        samples.set(url,result)
        return result
      }
      if(!/^(https?:|data:image\/|blob:)/.test(url)) return false
      const waiting=new Set([el]), img=new Image()
      samples.set(url,waiting)
      img.crossOrigin='anonymous'
      img.onload=img.onerror=()=>{
        if(!alive) return
        const ok=img.naturalWidth && sample(img)
        samples.set(url,!!ok)
        if(ok) for(const node of waiting) schedule(node.closest('a,button,[role=menuitem]')||node)
      }
      img.src=url
      return false
    }
    function vector(el) {
      if(!candidate(el,'') || el.querySelector('image,foreignObject,linearGradient,radialGradient')) return false
      let ink=false
      for(const path of el.querySelectorAll('path,rect,circle,ellipse,polygon,polyline,line,text,use')) {
        const s=getComputedStyle(path)
        for(const v of [s.fill,s.stroke]) {
          if(v==='none') continue
          if(!v.startsWith('rgb(')) return false
          const rgb=v.match(/\d+/g).map(Number), max=Math.max(...rgb)
          if(max>130 || max-Math.min(...rgb)>22) return false
          ink=true
        }
      }
      return ink
    }
    function schedule(el) {
      add(el)
      if(!frame) frame=requestAnimationFrame(scan)
    }
    // A rescan during a transition must read its destination, not an intermediate shade.
    function background(el,s) {
      return (s.transitionDuration!=='0s' && el.getAnimations().find(a=>a.transitionProperty==='background-color')?.effect.getKeyframes().at(-1).backgroundColor) || s.backgroundColor
    }
    // Keep the padding and clipping surface of photo-only wrappers.
    function photo(el) {
      return !el.textContent.trim() && el.querySelector('img') && !el.querySelector('input,button')
    }
    function scan() {
      frame = 0
      const changes = [], extra = [], covered=new Set()
      // Read original foreground colors even for late changes to status labels.
      // All reads and writes finish before the next paint.
      for (const el of pending) el.removeAttribute(mark)
      sheet.disabled = true
      const ink = new Set()
      for (const el of pending) {
        if (!el.isConnected) continue
        if (el.shadowRoot && !roots.has(el.shadowRoot)) watch(el.shadowRoot)
        if (el.matches('img,svg')) {
          const ids=[]
          const isImg=el instanceof HTMLImageElement
          const s=getComputedStyle(el)
          if(s.filter==='none' && (isImg?bitmap(el,el.currentSrc||el.src):vector(el))) ids.push('white')
          const item=el.closest('a,button,[role=menuitem]')
          if(item && item.closest(menu) && item.textContent.trim() && (isImg?el.naturalWidth:el.matches(logo))) {
            const box=el.getBoundingClientRect()
            for(const label of [...item.childNodes,...item.querySelectorAll('span,strong,b,em')]) {
              let t, target=label
              if(label.nodeType===3 && label.textContent.trim()) {
                const range=document.createRange()
                range.selectNodeContents(label)
                t=range.getBoundingClientRect()
                target=item
              } else {
                if(label.nodeType!==1 || label.contains(el) || !label.textContent.trim()) continue
                t=label.getBoundingClientRect()
              }
              if(t.width && t.height && box.left<=t.left+1 && box.top<=t.top+1 && box.right>=t.right-1 && box.bottom>=t.bottom-1){
                ids.push('front')
                if (s.position==='static') ids.push('relative')
                if(ids.includes('white') || el.closest(logo)) covered.add(target)
              }
            }
          }
          if(ids.length) changes.push([el,ids.join(' ')])
          continue
        }
        if (el.matches(skip)) continue
        let ids = []
        const linked=el.closest(link)
        const indicator=el.matches('progress,meter,[role=progressbar],[class*=progress i],[class*=badge i]')
        for (const pseudo of ['', '::before', '::after']) {
          const s = getComputedStyle(el, pseudo)
          if (pseudo && (s.content==='none'||s.content==='normal')) continue
          const [r,g,b]=rgbOf(s.color)
          const light=r*.3+g*.59+b*.11
          const isBlue=linked && blue([r,g,b])
          if (!pseudo && isBlue) ids.push('blue')
          const bg = pseudo?s.backgroundColor:background(el,s), image = s.backgroundImage
          if(!pseudo && s.color.startsWith("rgba") && /, 0\)$/.test(s.color)) ids.push('hidden')
          const url = image.match(/^url\("([^"]+)"\)$/)?.[1]
          const whiten = url && s.filter==='none' && bitmap(el,url) &&
            (pseudo || !el.querySelector('img,svg,video,canvas,button,a'))
          const rgb=rgbOf(bg)
          const color=s.maskImage!=='none' && bg.startsWith('rgb(') && !accent(...rgb) ? '#eee' : indicator && Math.max(...rgb)<220 ? bg : dark(bg)
          // A card can highlight a nested control even when the pointer is over its image.
          const icon=!pseudo && bg.startsWith('rgb(') && image==='none' && s.maskImage==='none' &&
            s.borderTopLeftRadius!=='0px' && !el.textContent.trim() && el.querySelector('svg,i') &&
            (color!==bg || Math.max(...rgb)<125 && el.closest(':is(button,a,[role=button],[role=link]):hover'))
          if(icon) ids.push('icon')
          let css = icon || color===bg || (!pseudo && photo(el)) ? '' : 'background-color:'+color+'!important;'
          // Preserve dark ink on bright badges, including nested text.
          const parent=pseudo?el:el.parentElement
          const bright=bg==='rgba(0, 0, 0, 0)' ?
            ink.has(parent)||parent?.getAttribute(mark)?.split(' ').includes('ink') :
            color===bg && bg.startsWith('rgb(') && rgb[0]*.3+rgb[1]*.59+rgb[2]*.11>155
          if(!pseudo && bright){ink.add(el);ids.push('ink')}
          if(light>245 || bright && light<85 || !isBlue && accent(r,g,b) && light>=100 && (!linked || indicator || pseudo || el.matches('i,[role=img],[class*=icon i]')))
            css+='color:'+s.color+'!important;'
          if(whiten) {
            css='background-color:transparent!important;filter:brightness(0) invert(1)!important;'
            if(!pseudo && el.textContent.trim() && (el.closest(menu)||el.closest(logo))) covered.add(el)
          }
          if (image.includes('gradient(') && !image.includes('url(') && dark(image)!==image)
            css += 'background-image:'+dark(image)+'!important'
          if (!css) continue
          const rule = pseudo+'{'+css+'}'
          if (!rules.has(rule)) {
            const id = rules.size
            rules.set(rule,id)
            extra.push(`:is(:root,:host) [${mark}~="${id}"]${rule}`)
          }
          ids.push(rules.get(rule))
        }
        if (ids.length) changes.push([el,ids.join(' ')])
      }
      sheet.disabled = false
      pending.clear()
      for (const rule of extra) sheet.insertRule(rule,sheet.cssRules.length)
      for (const [el,ids] of changes) el.setAttribute(mark,ids)
      for (const el of covered) for(const node of [el,...el.querySelectorAll('span,strong,b,em')])
        node.setAttribute(mark,(node.getAttribute(mark)||'')+' hidden')
    }
    function add(el) {
      if (!el || el.nodeType!==1 && el.nodeType!==11) return
      if(el.nodeType===1) pending.add(el)
      for (const child of el.querySelectorAll('*')) pending.add(child)
    }
    function refresh() {
      for(const root of roots) add(root.body||root)
      if (!frame) frame=requestAnimationFrame(scan)
    }
    const observer = new MutationObserver(records => {
      for (const r of records) {
        if (r.target.nodeName==='STYLE') refresh()
        else if(r.target.nodeType===11) add(r.target)
        else if(r.target.closest('svg')) add(r.target.closest('svg'))
        else if(r.target.closest('a,button,[role=menuitem]')) add(r.target.closest('a,button,[role=menuitem]'))
        else if (r.attributeName==='style' && !r.target.closest(link) && !r.target.querySelector(link)) pending.add(r.target)
        else if (r.type==='attributes') add(r.target)
        else for (const el of r.addedNodes) el.nodeName==='STYLE'? refresh():add(el)
      }
      if (!frame && pending.size) frame=requestAnimationFrame(scan)
    })
    function loaded(e) {
      if (e.target.rel==='stylesheet') refresh()
      if (e.target instanceof HTMLImageElement) {
        for(let el=e.target.parentElement; el && !el.textContent.trim(); el=el.parentElement) pending.add(el)
        schedule(e.target.closest('a,button,[role=menuitem]')||e.target)
      }
    }
    // CSS state changes bypass MutationObserver. Check only newly entered ancestors.
    function enter(e) {
      const state=e.type==='focusin'?'focus':'hover'
      for(let el=e.target; el && !el.contains(e.relatedTarget); el=el.parentElement) {
        if(el.matches(skip) || el.namespaceURI!=='http://www.w3.org/1999/xhtml') continue
        const ids=el.getAttribute(mark)||''
        if(ids.split(' ').includes(state)) continue
        const bg=background(el,getComputedStyle(el))
        if(dark(bg)!==bg && !photo(el)) el.setAttribute(mark,ids+' '+state)
      }
    }
    function watch(root) {
      roots.add(root)
      add(root.body||root)
      root.adoptedStyleSheets.push(sheet)
      observer.observe(root,{subtree:true,childList:true,attributeFilter:['class','style','open','hidden','aria-expanded','href','role','src','srcset','fill','stroke']})
      root.addEventListener('load',loaded,true)
      root.addEventListener('pointerover',enter,true)
      root.addEventListener('focusin',enter,true)
    }
    watch(document)
    scan()
    addEventListener('resize',refresh)
    return () => {
      alive=false
      observer.disconnect()
      cancelAnimationFrame(frame)
      removeEventListener('resize',refresh)
      for (const root of roots) {
        root.removeEventListener('load',loaded,true)
        root.removeEventListener('pointerover',enter,true)
        root.removeEventListener('focusin',enter,true)
        const sheets=root.adoptedStyleSheets, i=sheets.indexOf(sheet)
        if(i>=0) sheets.splice(i,1)
        for(const el of root.querySelectorAll('['+mark+']')) el.removeAttribute(mark)
      }
    }
  }
  // Only an explicit zero disables a host. Missing and legacy enabled entries stay on.
  function apply(value) {
    const v=key!=="@" && value!==0
    if (v && !stop) stop=start()
    else if (!v && stop) {stop();stop=null}
    if(top===self) chrome.runtime.sendMessage(Boolean(stop)).catch(()=>{})
  }
  async function sync() {
    const id=++revision, values=await db.get(key)
    if (id===revision) apply(values[key])
  }
  db.onChanged.addListener(o=>{if(o[key]){revision++;apply(o[key].newValue)}})
  addEventListener('pageshow',e=>{if(e.persisted && chrome.runtime?.id) sync()})
  sync()
}
