// Keep the local startup watcher aware of open PokePulse pages, including minimized pages.
;(() => {
  if(typeof location==='undefined'||typeof crypto==='undefined'||typeof crypto.getRandomValues!=='function'||
     typeof addEventListener!=='function'||typeof fetch!=='function'||
     location.protocol!=='http:'||location.hostname!=='127.0.0.1'||
     !/^\/pokepulse\/[a-f0-9]{32}\/$/.test(location.pathname))return

  const id=Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join('')
  let sequence=0,timer=null

  function report(open){
    fetch('./startup-page',{
      method:'POST',credentials:'omit',cache:'no-store',redirect:'error',keepalive:true,
      headers:{'X-PokePulse-Startup-Page':`${id}/${++sequence}/${open?1:0}`}
    }).catch(()=>{})
  }

  function activate(){
    if(timer!==null)return
    report(true)
    timer=setInterval(()=>report(true),15000)
  }

  addEventListener('pageshow',activate)
  addEventListener('pagehide',()=>{
    if(timer===null)return
    clearInterval(timer)
    timer=null
    report(false)
  })
  document.addEventListener('visibilitychange',()=>{
    if(timer!==null&&!document.hidden)report(true)
  })
  activate()
})()
