import React, { useState, useRef, useEffect } from 'react'
import { Volume2, VolumeX, Music, SkipForward, Play, Pause, Sparkles } from 'lucide-react'

const TRACKS = [
  {
    id: 'chill-ambient',
    title: '🎧 Cyber Bio-Ambient Focus',
    url: 'https://cdn.pixabay.com/download/audio/2022/05/27/audio_1808fbf07a.mp3?filename=ambient-lofi-112185.mp3',
  },
  {
    id: 'lofi-beats',
    title: '🌿 Relaxing Health Lofi',
    url: 'https://cdn.pixabay.com/download/audio/2022/01/18/audio_d0a13f69d2.mp3?filename=lofi-study-112191.mp3',
  },
  {
    id: 'upbeat-gym',
    title: '⚡ Energetic Workout Beats',
    url: 'https://cdn.pixabay.com/download/audio/2022/03/15/audio_c8c8a73514.mp3?filename=energetic-hip-hop-10332.mp3',
  },
]

export default function BackgroundMusic() {
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0)
  const [volume, setVolume] = useState(0.3)
  const [menuOpen, setMenuOpen] = useState(false)
  const audioRef = useRef(null)

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume
    }
  }, [volume])

  const togglePlay = () => {
    if (!audioRef.current) return

    if (isPlaying) {
      audioRef.current.pause()
      setIsPlaying(false)
    } else {
      audioRef.current
        .play()
        .then(() => setIsPlaying(true))
        .catch((err) => console.log('Audio autoplay blocked:', err))
    }
  }

  const nextTrack = () => {
    const nextIdx = (currentTrackIndex + 1) % TRACKS.length
    setCurrentTrackIndex(nextIdx)
    if (audioRef.current) {
      audioRef.current.src = TRACKS[nextIdx].url
      if (isPlaying) {
        audioRef.current.play().catch(() => {})
      }
    }
  }

  const selectTrack = (idx) => {
    setCurrentTrackIndex(idx)
    setMenuOpen(false)
    if (audioRef.current) {
      audioRef.current.src = TRACKS[idx].url
      audioRef.current
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => {})
    }
  }

  return (
    <div className="relative">
      <audio
        ref={audioRef}
        src={TRACKS[currentTrackIndex].url}
        loop
        preload="auto"
      />

      <div className="flex items-center gap-1.5 bg-slate-900/90 px-3 py-1.5 rounded-xl border border-emerald-500/30 text-xs shadow-xl">
        <button
          onClick={togglePlay}
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg font-semibold transition-all ${
            isPlaying
              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-[0_0_12px_rgba(16,185,129,0.3)]'
              : 'bg-slate-800 text-slate-400 hover:text-white'
          }`}
          title={isPlaying ? 'Pause Music' : 'Play Background Music'}
        >
          {isPlaying ? (
            <>
              <Pause className="w-3.5 h-3.5 text-emerald-400 fill-emerald-400" />
              <span className="hidden md:inline text-[11px] font-bold">Playing</span>
              <div className="flex items-end gap-0.5 h-3 ml-1">
                <span className="w-0.5 bg-emerald-400 h-2 animate-bounce" />
                <span className="w-0.5 bg-emerald-400 h-3 animate-bounce [animation-delay:0.2s]" />
                <span className="w-0.5 bg-emerald-400 h-1.5 animate-bounce [animation-delay:0.4s]" />
              </div>
            </>
          ) : (
            <>
              <Play className="w-3.5 h-3.5 text-slate-300 fill-slate-300" />
              <span className="hidden md:inline text-[11px] font-medium">Play Music</span>
            </>
          )}
        </button>

        {/* Track Selector Dropdown Button */}
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="p-1 rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700 transition-colors flex items-center gap-1 text-[10px]"
          title="Select Music Track"
        >
          <Music className="w-3.5 h-3.5 text-emerald-400" />
        </button>

        {/* Next Track Button */}
        <button
          onClick={nextTrack}
          className="p-1 rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700 transition-colors"
          title="Next Music Track"
        >
          <SkipForward className="w-3.5 h-3.5" />
        </button>

        {/* Volume Slider */}
        {isPlaying && (
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={volume}
            onChange={(e) => setVolume(parseFloat(e.target.value))}
            className="w-14 accent-emerald-400 cursor-pointer hidden sm:block"
            title="Adjust Volume"
          />
        )}
      </div>

      {/* Playlist Dropdown Menu */}
      {menuOpen && (
        <div className="absolute top-12 right-0 z-50 w-56 p-2 rounded-2xl glass-panel border border-emerald-500/30 shadow-2xl space-y-1 backdrop-blur-xl">
          <p className="text-[10px] uppercase font-bold text-slate-400 px-2 py-1 tracking-wider border-b border-white/5">
            Select Music Track
          </p>
          {TRACKS.map((t, idx) => (
            <button
              key={t.id}
              onClick={() => selectTrack(idx)}
              className={`w-full text-left px-2.5 py-1.5 rounded-xl text-xs flex items-center justify-between transition-colors ${
                idx === currentTrackIndex
                  ? 'bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/30'
                  : 'text-slate-300 hover:bg-white/5'
              }`}
            >
              <span className="truncate">{t.title}</span>
              {idx === currentTrackIndex && (
                <Sparkles className="w-3 h-3 text-emerald-400 shrink-0" />
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
