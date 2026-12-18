const previews = [...document.querySelectorAll('.featured video')]
const dialog = document.querySelector('dialog')
const player = document.querySelector('#player')
const speed = document.querySelector('select')
const toggle = document.querySelector('#toggle')
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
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

function openClip(event, clip) {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
  event.preventDefault()
  const {instruction, meta, task} = clip.dataset
  const title = clip.querySelector('strong').textContent
  dialog.classList.toggle('wide', Boolean(task))
  document.querySelector('#video-title').textContent = task ? task + ' · ' + title : title
  document.querySelector('#instruction').textContent = instruction
  document.querySelector('#metadata').textContent = meta || 'Simulation · External and wrist views'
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
document.querySelector('#replay').addEventListener('click', event => openClip(event, document.querySelector('#demos .clip')))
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
