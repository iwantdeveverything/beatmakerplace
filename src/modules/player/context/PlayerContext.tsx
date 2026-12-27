'use client';

import React, {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  useCallback,
} from 'react';
import { Beat } from '../../beats/domain/beat.entity';

declare global {
  interface Window {
    onYouTubeIframeAPIReady?: () => void;
    YT?: {
      Player: new (
        elementId: string | HTMLElement,
        options: {
          height?: string | number;
          width?: string | number;
          videoId?: string;
          playerVars?: Record<string, unknown>;
          events?: {
            onReady?: (event: { target: YTPlayerInstance }) => void;
            onStateChange?: (event: { data: number }) => void;
            onError?: (event: { data: number }) => void;
          };
        }
      ) => YTPlayerInstance;
      PlayerState: {
        UNSTARTED: number;
        ENDED: number;
        PLAYING: number;
        PAUSED: number;
        BUFFERING: number;
        CUED: number;
      };
    };
  }
}

export interface YTPlayerInstance {
  playVideo: () => void;
  pauseVideo: () => void;
  stopVideo: () => void;
  seekTo: (seconds: number, allowSeekAhead?: boolean) => void;
  loadVideoById: (videoId: string, startSeconds?: number) => void;
  cueVideoById: (videoId: string, startSeconds?: number) => void;
  getCurrentTime: () => number;
  getDuration: () => number;
  getVolume: () => number;
  setVolume: (volume: number) => void;
  isMuted: () => boolean;
  mute: () => void;
  unMute: () => void;
  destroy?: () => void;
}

interface PlayerContextType {
  currentBeat: Beat | null;
  isPlaying: boolean;
  isBuffering: boolean;
  isLooping: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  isMuted: boolean;
  playlist: Beat[];
  licensingBeat: Beat | null;
  isPlayerMinimized: boolean;
  playBeat: (beat: Beat, playlist?: Beat[]) => void;
  togglePlay: () => void;
  toggleLoop: () => void;
  seekTo: (seconds: number) => void;
  setVolume: (vol: number) => void;
  toggleMute: () => void;
  playNext: () => void;
  playPrevious: () => void;
  setPlayerMinimized: (minimized: boolean) => void;
  togglePlayerMinimized: () => void;
  closePlayer: () => void;
  openLicenseModal: (beat: Beat) => void;
  closeLicenseModal: () => void;
}

const PlayerContext = createContext<PlayerContextType | null>(null);

const INTERACTIVE_TAGS = new Set([
  'INPUT',
  'TEXTAREA',
  'SELECT',
  'BUTTON',
  'A',
]);

export function PlayerProvider({ children }: { children: React.ReactNode }) {
  const [currentBeat, setCurrentBeat] = useState<Beat | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isBuffering, setIsBuffering] = useState<boolean>(false);
  const [isLooping, setIsLooping] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [duration, setDuration] = useState<number>(0);
  const [volume, setVolumeState] = useState<number>(80);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [playlist, setPlaylist] = useState<Beat[]>([]);
  const [licensingBeat, setLicensingBeat] = useState<Beat | null>(null);
  const [isPlayerMinimized, setIsPlayerMinimized] = useState<boolean>(false);
  const [isApiReady, setIsApiReady] = useState<boolean>(
    () => typeof window !== 'undefined' && Boolean(window.YT && window.YT.Player)
  );

  const playerRef = useRef<YTPlayerInstance | null>(null);
  const ytContainerRef = useRef<HTMLDivElement | null>(null);
  const progressTimerRef = useRef<NodeJS.Timeout | null>(null);
  const playNextRef = useRef<() => void>(() => {});
  const isLoopingRef = useRef<boolean>(false);
  const currentBeatRef = useRef<Beat | null>(null);
  const isPlayingRef = useRef<boolean>(false);
  const currentTimeRef = useRef<number>(0);
  const durationRef = useRef<number>(0);

  useEffect(() => {
    isLoopingRef.current = isLooping;
  }, [isLooping]);

  useEffect(() => {
    currentBeatRef.current = currentBeat;
  }, [currentBeat]);

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    currentTimeRef.current = currentTime;
  }, [currentTime]);

  useEffect(() => {
    durationRef.current = duration;
  }, [duration]);

  // Initialize YouTube IFrame API script
  useEffect(() => {
    if (typeof window === 'undefined' || isApiReady) return;

    const existingScript = document.getElementById('youtube-iframe-api');
    if (!existingScript) {
      const tag = document.createElement('script');
      tag.id = 'youtube-iframe-api';
      tag.src = 'https://www.youtube.com/iframe_api';
      const firstScriptTag = document.getElementsByTagName('script')[0];
      firstScriptTag?.parentNode?.insertBefore(tag, firstScriptTag);
    }

    const previousOnReady = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (previousOnReady) previousOnReady();
      setIsApiReady(true);
    };
  }, [isApiReady]);

  // Initialize YT.Player once API is ready
  useEffect(() => {
    if (!isApiReady || playerRef.current || !window.YT || !ytContainerRef.current) return;

    try {
      ytContainerRef.current.innerHTML = '';
      const mountNode = document.createElement('div');
      mountNode.id = 'yt-player-headless';
      ytContainerRef.current.appendChild(mountNode);

      playerRef.current = new window.YT.Player(mountNode, {
        height: '1',
        width: '1',
        playerVars: {
          playsinline: 1,
          controls: 0,
          disablekb: 1,
          enablejsapi: 1,
          origin: typeof window !== 'undefined' ? window.location.origin : '',
        },
        events: {
          onReady: (event) => {
            event.target.setVolume(volume);
          },
          onStateChange: (event) => {
            if (!window.YT) return;
            const state = event.data;
            if (state === window.YT.PlayerState.PLAYING) {
              setIsPlaying(true);
              setIsBuffering(false);
            } else if (state === window.YT.PlayerState.PAUSED) {
              setIsPlaying(false);
              setIsBuffering(false);
            } else if (state === window.YT.PlayerState.BUFFERING) {
              setIsBuffering(true);
            } else if (state === window.YT.PlayerState.ENDED) {
              if (isLoopingRef.current && playerRef.current) {
                playerRef.current.seekTo(0, true);
                playerRef.current.playVideo();
                setCurrentTime(0);
                setIsPlaying(true);
                setIsBuffering(false);
              } else {
                setIsPlaying(false);
                setIsBuffering(false);
                playNextRef.current();
              }
            }
          },
        },
      });
    } catch (e) {
      console.warn('Failed to initialize YouTube Player:', e);
    }
  }, [isApiReady, volume]);

  // Polling for progress bar
  useEffect(() => {
    if (isPlaying) {
      progressTimerRef.current = setInterval(() => {
        if (
          playerRef.current &&
          typeof playerRef.current.getCurrentTime === 'function'
        ) {
          const current = playerRef.current.getCurrentTime() || 0;
          const dur = playerRef.current.getDuration() || 0;
          setCurrentTime(current);
          if (dur > 0 && dur !== duration) {
            setDuration(dur);
          }
        }
      }, 250);
    } else if (progressTimerRef.current) {
      clearInterval(progressTimerRef.current);
      progressTimerRef.current = null;
    }

    return () => {
      if (progressTimerRef.current) {
        clearInterval(progressTimerRef.current);
      }
    };
  }, [isPlaying, duration]);

  const playBeat = useCallback((beat: Beat, newPlaylist?: Beat[]) => {
    const hadActiveBeat = Boolean(currentBeatRef.current);
    setCurrentBeat(beat);
    if (!hadActiveBeat) {
      setIsPlayerMinimized(false);
    }
    if (newPlaylist && newPlaylist.length > 0) {
      setPlaylist(newPlaylist);
    }

    setCurrentTime(0);
    setDuration(0);

    if (
      playerRef.current &&
      typeof playerRef.current.loadVideoById === 'function'
    ) {
      playerRef.current.loadVideoById(beat.youtubeVideoId);
      setIsPlaying(true);
    }
  }, []);

  const togglePlay = useCallback(() => {
    if (!playerRef.current || !currentBeat) return;
    if (isPlaying) {
      playerRef.current.pauseVideo();
      setIsPlaying(false);
    } else {
      playerRef.current.playVideo();
      setIsPlaying(true);
    }
  }, [isPlaying, currentBeat]);

  const toggleLoop = useCallback(() => {
    setIsLooping((prev) => !prev);
  }, []);

  const seekTo = useCallback((seconds: number) => {
    if (!playerRef.current) return;
    const bounded = Math.max(
      0,
      durationRef.current > 0 ? Math.min(seconds, durationRef.current) : seconds
    );
    playerRef.current.seekTo(bounded, true);
    setCurrentTime(bounded);
  }, []);

  const setVolume = useCallback(
    (vol: number) => {
      const clamped = Math.max(0, Math.min(100, vol));
      setVolumeState(clamped);
      if (playerRef.current) {
        playerRef.current.setVolume(clamped);
        if (clamped === 0) {
          playerRef.current.mute();
          setIsMuted(true);
        } else if (isMuted) {
          playerRef.current.unMute();
          setIsMuted(false);
        }
      }
    },
    [isMuted]
  );

  const toggleMute = useCallback(() => {
    if (!playerRef.current) return;
    if (isMuted) {
      playerRef.current.unMute();
      setIsMuted(false);
      playerRef.current.setVolume(volume || 50);
    } else {
      playerRef.current.mute();
      setIsMuted(true);
    }
  }, [isMuted, volume]);

  const playNext = useCallback(() => {
    const active = currentBeatRef.current;
    if (!active || playlist.length === 0) return;
    const currentIndex = playlist.findIndex((b) => b.id === active.id);
    if (currentIndex !== -1 && currentIndex < playlist.length - 1) {
      playBeat(playlist[currentIndex + 1]);
    } else if (playlist.length > 0) {
      playBeat(playlist[0]);
    }
  }, [playlist, playBeat]);

  useEffect(() => {
    playNextRef.current = playNext;
  }, [playNext]);

  const playPrevious = useCallback(() => {
    const active = currentBeatRef.current;
    if (!active || playlist.length === 0) return;
    const currentIndex = playlist.findIndex((b) => b.id === active.id);
    if (currentIndex > 0) {
      playBeat(playlist[currentIndex - 1]);
    } else if (playlist.length > 0) {
      playBeat(playlist[playlist.length - 1]);
    }
  }, [playlist, playBeat]);

  const setPlayerMinimized = useCallback((minimized: boolean) => {
    setIsPlayerMinimized(minimized);
  }, []);

  const togglePlayerMinimized = useCallback(() => {
    setIsPlayerMinimized((prev) => !prev);
  }, []);

  const closePlayer = useCallback(() => {
    if (playerRef.current) {
      try {
        if (typeof playerRef.current.stopVideo === 'function') {
          playerRef.current.stopVideo();
        } else if (typeof playerRef.current.pauseVideo === 'function') {
          playerRef.current.pauseVideo();
        }
      } catch {
        try {
          playerRef.current.pauseVideo?.();
        } catch {
          // Ignore YouTube iframe stop errors during teardown
        }
      }
    }
    setCurrentBeat(null);
    setIsPlaying(false);
    setIsBuffering(false);
    setCurrentTime(0);
    setDuration(0);
    setIsPlayerMinimized(false);
  }, []);

  const openLicenseModal = useCallback((beat: Beat) => {
    setLicensingBeat(beat);
  }, []);

  const closeLicenseModal = useCallback(() => {
    setLicensingBeat(null);
  }, []);

  // Global studio keyboard shortcuts: Space (play/pause), M (mute), Arrows (seek +/-5s)
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;

      const target = (event.target || document.activeElement) as HTMLElement | null;
      if (target) {
        if (INTERACTIVE_TAGS.has(target.tagName)) return;
        if (target.isContentEditable) return;
      }

      if (!currentBeatRef.current) return;

      if (event.code === 'Space') {
        event.preventDefault();
        if (playerRef.current) {
          if (isPlayingRef.current) {
            playerRef.current.pauseVideo();
            setIsPlaying(false);
          } else {
            playerRef.current.playVideo();
            setIsPlaying(true);
          }
        }
      } else if (event.key === 'm' || event.key === 'M') {
        event.preventDefault();
        toggleMute();
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        seekTo(currentTimeRef.current + 5);
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        seekTo(currentTimeRef.current - 5);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [seekTo, toggleMute]);

  return (
    <PlayerContext.Provider
      value={{
        currentBeat,
        isPlaying,
        isBuffering,
        isLooping,
        currentTime,
        duration,
        volume,
        isMuted,
        playlist,
        licensingBeat,
        isPlayerMinimized,
        playBeat,
        togglePlay,
        toggleLoop,
        seekTo,
        setVolume,
        toggleMute,
        playNext,
        playPrevious,
        setPlayerMinimized,
        togglePlayerMinimized,
        closePlayer,
        openLicenseModal,
        closeLicenseModal,
      }}
    >
      {children}
      {/* Headless wrapper owned by React; YouTube replaces an imperative inner div */}
      <div
        ref={ytContainerRef}
        className="pointer-events-none fixed -left-[9999px] -top-[9999px] h-1 w-1 opacity-0"
        aria-hidden="true"
      />
    </PlayerContext.Provider>
  );
}

export function usePlayer() {
  const context = useContext(PlayerContext);
  if (!context) {
    throw new Error('usePlayer must be used within a PlayerProvider');
  }
  return context;
}
