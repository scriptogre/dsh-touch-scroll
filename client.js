window.__ModuleLoader__.load({
  id: '@local/dsh-touch-scroll',
  factory() {
    function trackSwipe(event) {
      const scroller = event.target.closest?.('[data-conversation-scroll]')
      const flow = scroller?.querySelector('[data-chat-flow]')
      if (!flow?.querySelector('[data-chat-history]')) return

      const firstRow = () => flow.querySelector('[data-chat-paging-anchor]:not([hidden])')
      let row = firstRow()
      if (!row) return

      const readTop = () => row.getBoundingClientRect().top - scroller.getBoundingClientRect().top
      let top = readTop()
      let timer
      const observer = new MutationObserver(() => {
        if (!flow.contains(row)) return stop()
        const first = firstRow()
        if (!first || first === row) return
        const shift = readTop() - top
        // Native anchoring or DSH may have already compensated for the insertion.
        if (shift > 1) scroller.scrollTop += shift
        row = first
        top = readTop()
      })

      function recordScroll() {
        top = readTop()
        clearTimeout(timer)
        timer = setTimeout(finish, 180)
      }

      function finish() {
        stop()
        if (!('onscrollend' in scroller)) scroller.dispatchEvent(new Event('scrollend'))
      }

      function stop() {
        clearTimeout(timer)
        observer.disconnect()
        scroller.removeEventListener('scroll', recordScroll)
        scroller.removeEventListener('scrollend', stop)
      }

      observer.observe(row.parentElement, { childList: true })
      timer = setTimeout(stop, 1500)
      scroller.addEventListener('scroll', recordScroll, { passive: true })
      scroller.addEventListener('scrollend', stop)
      return stop
    }

    return {
      apply(ctx) {
        if (!navigator.maxTouchPoints) return
        ctx.effect(() => {
          let stop
          function start(event) {
            stop?.()
            stop = trackSwipe(event)
          }
          document.addEventListener('touchstart', start, { passive: true, capture: true })
          return () => {
            document.removeEventListener('touchstart', start, true)
            stop?.()
          }
        })
      },
    }
  },
})
