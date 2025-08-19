import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, SkipBack, SkipForward, MoreHorizontal } from 'lucide-react';

const SpotifyPlayer = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTrack, setCurrentTrack] = useState(1);
  const [currentTime, setCurrentTime] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const tracks = [
    {
      id: 1,
      title: "Believer",
      artist: "Imagine Dragons",
      duration: "03:24",
      preview: "https://www.youtube.com/watch?v=7wtfhZwyrcc", // YouTube link - será convertido
      startTime: 50, // Começar aos 50 segundos
      endTime: 64, // Terminar aos 64 segundos (1:04)
      spotifyUrl: "https://open.spotify.com/intl-pt/track/0pqnGHJpmpxLKifKRmU6WP?si=0b898be23a264280"
    },
    {
      id: 2,
      title: "Demons",
      artist: "Imagine Dragons", 
      duration: "02:57",
      preview: "https://p.scdn.co/mp3-preview/d2b2b2b2b2b2b2b2b2b2b2b2b2b2b2b2b2b2b2b2?cid=774b29d4f13844c495f206d026fcb8e1", // Demons preview
      spotifyUrl: "https://open.spotify.com/track/5qaEfEh1AtSdrdrByCP7qR"
    },
    {
      id: 3,
      title: "Thunder",
      artist: "Imagine Dragons",
      duration: "03:07",
      preview: "https://p.scdn.co/mp3-preview/c3c3c3c3c3c3c3c3c3c3c3c3c3c3c3c3c3c3c3c3?cid=774b29d4f13844c495f206d026fcb8e1", // Thunder preview
      spotifyUrl: "https://open.spotify.com/track/1zB4vmk8tFRmM9UULNzbLB"
    }
  ];

  const currentTrackData = tracks.find(track => track.id === currentTrack);

  const togglePlay = () => {
    if (audioRef.current) {
      const currentTrackData = tracks.find(track => track.id === currentTrack);
      
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        // Se for Believer, configurar tempo inicial
        if (currentTrackData?.title === "Believer" && currentTrackData.startTime) {
          audioRef.current.currentTime = currentTrackData.startTime;
        }
        
        // Reproduzir áudio
        audioRef.current.play().catch(error => {
          console.log('Erro ao reproduzir:', error);
        });
      }
      setIsPlaying(!isPlaying);
    }
  };

  const nextTrack = () => {
    const nextId = currentTrack < tracks.length ? currentTrack + 1 : 1;
    setCurrentTrack(nextId);
    setIsPlaying(false);
    setCurrentTime(0);
  };

  const prevTrack = () => {
    const prevId = currentTrack > 1 ? currentTrack - 1 : tracks.length;
    setCurrentTrack(prevId);
    setIsPlaying(false);
    setCurrentTime(0);
  };

  const selectTrack = (trackId: number) => {
    setCurrentTrack(trackId);
    setIsPlaying(false);
    setCurrentTime(0);
  };

  useEffect(() => {
    if (audioRef.current) {
      // Carregar nova música quando currentTrack muda
      const newTrack = tracks.find(track => track.id === currentTrack);
      if (newTrack) {
        // Para Believer, usar URL convertida do YouTube
        if (newTrack.title === "Believer") {
          // URL de áudio extraída do YouTube (você precisará fornecer a URL real do áudio)
          audioRef.current.src = "https://rr3---sn-4g5e6nls.googlevideo.com/videoplayback?expire=1703875200&ei=example&ip=example&id=example&itag=140&aitags=example&source=youtube&requiressl=yes&vprv=1&mime=audio%2Fmp4&otfp=1&gir=yes&clen=example&dur=example&lmt=example&fvip=3&keepalive=yes&c=ANDROID&txp=example&sparams=expire%2Cei%2Cip%2Cid%2Caitags%2Csource%2Crequiressl%2Cvprv%2Cmime%2Cotfp%2Cgir%2Cclen%2Cdur%2Clmt&lsparams=mh%2Cmm%2Cmn%2Cms%2Cmv%2Cmvi%2Cpl%2Clsig&lsig=example&range=example";
        } else {
          audioRef.current.src = newTrack.preview;
        }
        audioRef.current.load();
        setCurrentTime(0);
        setIsPlaying(false);
      }

      audioRef.current.addEventListener('timeupdate', () => {
        if (audioRef.current) {
          setCurrentTime(audioRef.current.currentTime);
          
          // Para Believer, parar aos 64 segundos (1:04)
          const currentTrackData = tracks.find(track => track.id === currentTrack);
          if (currentTrackData?.title === "Believer" && currentTrackData.endTime) {
            if (audioRef.current.currentTime >= currentTrackData.endTime) {
              audioRef.current.pause();
              setIsPlaying(false);
              setCurrentTime(0);
            }
          }
        }
      });

      audioRef.current.addEventListener('ended', () => {
        setIsPlaying(false);
        setCurrentTime(0);
        nextTrack();
      });

      audioRef.current.addEventListener('loadstart', () => {
        setCurrentTime(0);
      });

      // Quando carregar, definir tempo inicial para Believer
      audioRef.current.addEventListener('loadedmetadata', () => {
        const currentTrackData = tracks.find(track => track.id === currentTrack);
        if (currentTrackData?.title === "Believer" && currentTrackData.startTime) {
          if (audioRef.current) {
            audioRef.current.currentTime = currentTrackData.startTime;
          }
        }
      });
      // Configurar volume
      audioRef.current.volume = 0.3;
    }
  }, [currentTrack]);

  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  return (
    <div className="bg-white py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl p-6 max-w-4xl mx-auto" style={{ backgroundColor: '#1F1F1F' }}>
          {/* Header com indicadores */}
          <div className="flex items-center justify-between mb-6">
            <div></div>
            <div className="w-8 h-8">
              <svg viewBox="0 0 24 24" className="w-full h-full fill-white">
                <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.42 1.56-.299.421-1.02.599-1.559.3z"/>
              </svg>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Lado esquerdo - Capa e controles */}
            <div className="flex flex-col">
              {/* Album Art e Info */}
              <div className="flex items-center space-x-4 mb-6">
                <div className="w-20 h-20 bg-gray-700 rounded-lg overflow-hidden flex-shrink-0">
                  <img 
                    src="https://thisis-images.spotifycdn.com/37i9dQZF1DZ06evO2YqUuI-default.jpg"
                    alt="Imagine Dragons"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-xl font-bold text-white mb-1">This Is Imagine Dragons</h3>
                  <p className="text-sm text-gray-400 mb-2">Spotify</p>
                  <button className="flex items-center space-x-2 text-sm text-gray-400 hover:text-white border border-gray-600 rounded-full px-3 py-1">
                    <span>+</span>
                    <span>Salvar no Spotify</span>
                  </button>
                </div>
              </div>

              {/* Controles */}
              <div className="flex items-center justify-center space-x-6 mb-4">
                <button 
                  onClick={prevTrack}
                  className="text-gray-400 hover:text-white"
                >
                  <SkipBack className="w-6 h-6" />
                </button>
                <button 
                  onClick={togglePlay}
                  className="bg-white text-black rounded-full p-4 hover:scale-105 transition-transform"
                >
                  {isPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6 ml-1" />}
                </button>
                <button 
                  onClick={nextTrack}
                  className="text-gray-400 hover:text-white"
                >
                  <SkipForward className="w-6 h-6" />
                </button>
                <button className="text-gray-400 hover:text-white">
                  <MoreHorizontal className="w-6 h-6" />
                </button>
              </div>
            </div>

            {/* Lado direito - Lista de músicas */}
            <div className="space-y-1 rounded-lg p-4" style={{ backgroundColor: '#121212' }}>
              {tracks.map((track, index) => (
                <div 
                  key={track.id}
                  className={`flex items-center space-x-3 p-3 rounded-lg hover:bg-gray-800 cursor-pointer transition-colors ${
                    track.id === currentTrack ? 'bg-gray-700' : ''
                  }`}
                  onClick={() => selectTrack(track.id)}
                >
                  <div className="w-8 text-center">
                    {track.id === currentTrack ? (
                      <div className="flex space-x-1 justify-center">
                        {isPlaying ? (
                          <>
                            <div className="w-1 h-4 bg-green-500 animate-pulse"></div>
                            <div className="w-1 h-4 bg-green-500 animate-pulse" style={{ animationDelay: '0.2s' }}></div>
                            <div className="w-1 h-4 bg-green-500 animate-pulse" style={{ animationDelay: '0.4s' }}></div>
                          </>
                        ) : (
                          <Play className="w-4 h-4 text-green-500" />
                        )}
                      </div>
                    ) : (
                      <span className="text-sm text-gray-400">{track.id}</span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className={`text-base font-medium truncate ${
                      track.id === currentTrack ? 'text-green-500' : 'text-white'
                    }`}>
                      {track.title}
                    </div>
                    <div className="text-sm text-gray-400 truncate">{track.artist}</div>
                  </div>
                  <div className="text-sm text-gray-400">{track.duration}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Audio element para preview */}
          {currentTrackData && (
            <audio
              ref={audioRef}
              preload="metadata"
              onError={(e) => {
                console.log('Erro no áudio:', e);
                setIsPlaying(false);
              }}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default SpotifyPlayer;