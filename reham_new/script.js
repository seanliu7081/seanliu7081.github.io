const previews = [...document.querySelectorAll('.featured video')]
const dialog = document.querySelector('dialog')
const player = document.querySelector('#player')
const speed = document.querySelector('select')
const toggle = document.querySelector('#toggle')
const more = document.querySelector('#more')
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
const mobile = window.matchMedia('(max-width: 600px)')
let paused = reduced.matches || navigator.connection?.saveData

function updatePreviews() {
  const visible = !document.hidden && !dialog.open && !paused
  previews.forEach(video => {
    if (visible && video.dataset.visible) {
      if (!video.hasAttribute('src')) video.src = video.closest('a').href
      if (video.paused) video.play().catch(error => {
        if (error.name === 'NotAllowedError') {
          paused = true
          updatePreviews()
        }
      })
    } else video.pause()
  })
  toggle.querySelector('span').textContent = paused ? 'Play videos' : 'Pause videos'
  toggle.querySelector('use').setAttribute('href', paused ? '#play' : '#pause')
}
const observer = new IntersectionObserver(entries => {
  for (const {target, isIntersecting} of entries) target.dataset.visible = isIntersecting ? 'yes' : ''
  updatePreviews()
})
function setPosters() {
  previews.forEach(video => {
    const base = video.closest('a').href.slice(0,-4)
    video.poster = base + (mobile.matches ? '-both.jpg' : '.jpg')
  })
}
setPosters()
mobile.addEventListener('change', setPosters)
previews.forEach(video => observer.observe(video))
toggle.hidden = false
toggle.addEventListener('click', () => {
  paused = !paused
  updatePreviews()
})
reduced.addEventListener('change', () => {
  paused = reduced.matches
  updatePreviews()
})
document.addEventListener('visibilitychange', updatePreviews)
more.addEventListener('toggle', () => {
  more.querySelector('summary span').textContent = more.open ? 'Show featured tasks only' : 'Show all 10 tasks'
})

function openClip(event, clip) {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
  event.preventDefault()
  const {instruction, meta} = clip.dataset
  document.querySelector('#video-title').textContent = clip.querySelector('strong').textContent
  document.querySelector('#instruction').textContent = instruction
  document.querySelector('#metadata').textContent = (meta || 'Simulation') + ' · External and wrist views'
  speed.parentElement.hidden = !meta
  speed.value = '1'
  player.src = clip.href
  player.defaultPlaybackRate = player.playbackRate = 1
  dialog.showModal()
  updatePreviews()
  player.play().catch(() => {}) // Built-in controls support browsers that block autoplay.
}
document.querySelectorAll('.clip').forEach(clip => {
  clip.addEventListener('click', event => openClip(event, clip))
})
document.querySelector('#replay').addEventListener('click', event => openClip(event, document.querySelector('.clip')))
speed.addEventListener('change', () => player.playbackRate = Number(speed.value))
document.querySelector('#close').addEventListener('click', () => dialog.close())
dialog.addEventListener('click', event => {
  const rect = dialog.getBoundingClientRect()
  if (event.target === dialog && (event.clientX < rect.left || event.clientX > rect.right ||
      event.clientY < rect.top || event.clientY > rect.bottom)) dialog.close()
})
dialog.addEventListener('close', () => {
  player.pause()
  player.removeAttribute('src')
  player.load()
  updatePreviews()
})
