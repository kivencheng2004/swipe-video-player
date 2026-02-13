let videos = []
let currentIndex = 0
let isPlaying = false
let touchStartY = 0
let isDragging = false

const welcome = document.getElementById('welcome')
const videoContainer = document.getElementById('videoContainer')
const videoPlayer = document.getElementById('videoPlayer')
const overlay = document.getElementById('overlay')
const videoTitle = document.getElementById('videoTitle')
const videoIndex = document.getElementById('videoIndex')
const playBtn = document.getElementById('playBtn')
const prevBtn = document.getElementById('prevBtn')
const nextBtn = document.getElementById('nextBtn')
const progressBar = document.getElementById('progressBar')
const progressContainer = document.getElementById('progressContainer')
const swipeHint = document.getElementById('swipeHint')
const container = document.getElementById('container')

document.getElementById('selectFolder').addEventListener('click', async () => {
  const folder = await window.electronAPI.selectFolder()
  if (folder) {
    loadVideosFromFolder(folder)
  }
})

document.getElementById('selectFiles').addEventListener('click', async () => {
  const files = await window.electronAPI.selectFiles()
  if (files && files.length > 0) {
    videos = files
    currentIndex = 0
    startPlayback()
  }
})

document.getElementById('minimize').addEventListener('click', () => {
  window.electronAPI.minimize()
})

document.getElementById('maximize').addEventListener('click', () => {
  window.electronAPI.maximize()
})

document.getElementById('close').addEventListener('click', () => {
  window.electronAPI.close()
})

async function loadVideosFromFolder(folder) {
  videos = await window.electronAPI.readFolder(folder)
  if (videos && videos.length > 0) {
    currentIndex = 0
    startPlayback()
  }
}

function startPlayback() {
  welcome.classList.add('hidden')
  videoContainer.classList.remove('hidden')
  loadVideo(currentIndex)
  
  swipeHint.style.display = 'block'
  setTimeout(() => {
    swipeHint.style.display = 'none'
  }, 3000)
}

function loadVideo(index) {
  if (index < 0 || index >= videos.length) return
  
  currentIndex = index
  const videoPath = videos[index]
  
  progressBar.style.width = '0%'
  videoPlayer.src = videoPath
  videoPlayer.load()
  
  const fileName = window.electronAPI.basename(videoPath)
  videoTitle.textContent = fileName
  videoIndex.textContent = `${index + 1} / ${videos.length}`
  
  videoPlayer.play().catch(() => {
    playBtn.textContent = '▶'
    isPlaying = false
  })
  
  isPlaying = true
  playBtn.textContent = '⏸'
}

playBtn.addEventListener('click', togglePlay)

function togglePlay() {
  if (isPlaying) {
    videoPlayer.pause()
    playBtn.textContent = '▶'
  } else {
    videoPlayer.play()
    playBtn.textContent = '⏸'
  }
  isPlaying = !isPlaying
}

prevBtn.addEventListener('click', () => playPrev())
nextBtn.addEventListener('click', () => playNext())

function playPrev() {
  if (currentIndex > 0) {
    loadVideo(currentIndex - 1)
  }
}

function playNext() {
  if (currentIndex < videos.length - 1) {
    loadVideo(currentIndex + 1)
  }
}

videoPlayer.addEventListener('timeupdate', () => {
  if (videoPlayer.duration) {
    const progress = (videoPlayer.currentTime / videoPlayer.duration) * 100
    progressBar.style.width = progress + '%'
  }
})

videoPlayer.addEventListener('ended', () => {
  playNext()
})

progressContainer.addEventListener('click', (e) => {
  const rect = progressContainer.getBoundingClientRect()
  const percent = (e.clientX - rect.left) / rect.width
  videoPlayer.currentTime = percent * videoPlayer.duration
})

container.addEventListener('wheel', (e) => {
  e.preventDefault()
  if (e.deltaY > 30) {
    playNext()
  } else if (e.deltaY < -30) {
    playPrev()
  }
}, { passive: false })

container.addEventListener('mousedown', (e) => {
  if (e.target.closest('.controls') || e.target.closest('.progress-container')) return
  touchStartY = e.clientY
  isDragging = true
})

container.addEventListener('mousemove', (e) => {
  if (!isDragging) return
  overlay.classList.add('visible')
})

container.addEventListener('mouseup', (e) => {
  if (!isDragging) return
  isDragging = false
  
  const deltaY = e.clientY - touchStartY
  if (Math.abs(deltaY) > 50) {
    if (deltaY < 0) {
      playNext()
    } else {
      playPrev()
    }
  }
  overlay.classList.remove('visible')
})

document.addEventListener('keydown', (e) => {
  switch(e.key) {
    case 'ArrowUp':
      playPrev()
      break
    case 'ArrowDown':
      playNext()
      break
    case ' ':
      e.preventDefault()
      togglePlay()
      break
    case 'ArrowLeft':
      videoPlayer.currentTime -= 5
      break
    case 'ArrowRight':
      videoPlayer.currentTime += 5
      break
  }
})

videoPlayer.addEventListener('click', togglePlay)

let hideControlsTimer
function showControls() {
  overlay.style.opacity = '1'
  clearTimeout(hideControlsTimer)
  hideControlsTimer = setTimeout(() => {
    if (isPlaying) {
      overlay.style.opacity = '0'
    }
  }, 1500)
}

videoContainer.addEventListener('mousemove', showControls)
