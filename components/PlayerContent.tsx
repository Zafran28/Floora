"use client";

import React, { useEffect, useState, useCallback } from "react";
import { Song } from "@/types";
import MediaItem from "./MediaItem";
import MediaItemMobile from "./MediaItemMobile";
import MediaPlayerLirik from "./MediaPlayerLirik";
import usePlayer from "@/hooks/usePlayer";
import useGetArtistClientSide from "@/hooks/useGetArtisOnClientSide";
import { PuffLoader } from "react-spinners";
import { FaPause, FaPlay } from "react-icons/fa";
import { AiFillStepBackward, AiFillStepForward } from "react-icons/ai";
import { HiSpeakerWave, HiSpeakerXMark } from "react-icons/hi2";
import { MdPhoneIphone } from "react-icons/md";
import VolumeSlider from "./VolumeSlider";
import formatTime from "./formatTime";
import useSound from "use-sound";
import ProgressBar from "./ProgressBar";
import styles from "./PlayerContent.module.css";
import DeviceModal from "./DeviceModal";
import { useAudio } from "@/context/AudioContext";
import LyricsContainer from "./LyricsContainer";
import useTrackSongPlay from "@/hooks/useTrackSongPlay";
import { useSongStreamsRealtime } from "@/hooks/useSongStreamsRealtime";

interface PlayerContentProps {
  song: Song;
  songUrl: string;
}

const PlayerContent: React.FC<PlayerContentProps> = ({ song, songUrl }) => {
  const player = usePlayer();
  const { ids, activeId, setId } = player;

  const { artists, isLoading: artistsIsLoading } = useGetArtistClientSide();
  const { currentAudio, setCurrentAudio } = useAudio();
  const { trackPlay } = useTrackSongPlay();

  const { streams, uniqueUsers, loading: loadingStreams } =
    useSongStreamsRealtime(Number(song.id));

  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(1);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isControlsVisible, setIsControlsVisible] = useState(false);
  const [isDevicePanelOpen, setIsDevicePanelOpen] = useState(false);

  const toggleControls = () => setIsControlsVisible(!isControlsVisible);

  // useSound hook
  const [play, { pause, sound }] = useSound(songUrl || "", {
  volume,
  autoPlay: true,

  onplay: () => {
    setIsPlaying(true);
    trackPlay(Number(song.id), { auto: true });
  },

  onpause: () => setIsPlaying(false),

  // 👇 INI YANG HARUS DIUBAH
  onend: () => handlePlayNext(),

  format: ["mp3"],
});

  // Set currentAudio global context
  useEffect(() => {
    if (sound) {
      if (currentAudio && currentAudio !== sound && "pause" in currentAudio) {
        currentAudio.pause();
      }
      setCurrentAudio(sound);
    }
  }, [sound, setCurrentAudio, currentAudio]);

  // Clean up sound on unmount
  useEffect(() => {
  if (!sound) return;
  play();
}, [play, sound]);

  // Track progress
  useEffect(() => {
    if (!sound) return;
    setDuration(Math.floor(sound.duration() || 0));

    const interval = setInterval(() => {
      const cur = sound.seek() || 0;
      setProgress(cur);
    }, 500);

    return () => clearInterval(interval);
  }, [sound]);

  const handlePlay = useCallback(() => {
    if (!sound) return;

    if (currentAudio && currentAudio !== sound && "pause" in currentAudio) {
      currentAudio.pause();
    }

    if (isPlaying) pause();
    else play();

    setCurrentAudio(sound);
    trackPlay(Number(song.id), { manual: true });
  }, [sound, currentAudio, isPlaying, pause, play, setCurrentAudio, trackPlay, song.id]);

const handlePlayNext = useCallback(() => {
  if (!ids?.length) return;

  let nextIndex;

  if (ids.length === 1) return;

  // cari index sekarang
  const currentIndex = ids.findIndex((id) => id === activeId);

  // fallback kalau gak ketemu
  const safeIndex = currentIndex === -1 ? 0 : currentIndex;

  // RANDOM tanpa lagu yang sama
  do {
    nextIndex = Math.floor(Math.random() * ids.length);
  } while (nextIndex === safeIndex && ids.length > 1);

  setId(ids[nextIndex]);
  trackPlay(Number(ids[nextIndex]), { next: true });
}, [ids, activeId, setId, trackPlay]);

  const handlePlayPrevious = useCallback(() => {
    if (!ids?.length || !activeId) return;

    const currentIndex = ids.findIndex((id) => id === activeId);
    const prevIndex = (currentIndex - 1 + ids.length) % ids.length;

    setId(ids[prevIndex]);
    trackPlay(Number(ids[prevIndex]), { prev: true });
  }, [ids, activeId, setId, trackPlay]);

  const handleSeek = useCallback(
    (time: number) => {
      if (!sound) return;
      sound.seek(time);
      setProgress(time);
      trackPlay(Number(song.id), { seek: time });
    },
    [song.id, sound, trackPlay]
  );

  const toggleMute = () => setVolume((v) => (v === 0 ? 1 : 0));
  useEffect(() => {
    if (sound) sound.volume(volume);
  }, [volume, sound]);

  if (artistsIsLoading || loadingStreams) {
    return (
      <div className="flex w-full h-20 items-center justify-center">
        <PuffLoader color="#10B981" size={40} />
      </div>
    );
  }

  const currentTime = formatTime(progress);
  const totalTime = formatTime(duration);
  const Icon = isPlaying ? FaPause : FaPlay;
  const VolumeIcon = volume === 0 ? HiSpeakerXMark : HiSpeakerWave;

  return (
    <div className="relative flex flex-col md:grid md:grid-cols-3 h-full gap-6">
      {/* LEFT - Desktop */}
      <div className="flex justify-center md:justify-start items-center md:items-start">
        <div className="hidden md:flex">
          <MediaItem
            className={`bg-transparent ${styles["media-item-desktop"]}`}
            onClick={handlePlay}
            artists={artists?.find((a) => a.id === song.artist_id) || null}
            data={song}
          />
        </div>
      </div>

      {/* CENTER - Desktop Controls */}
      <div className="hidden md:flex flex-col items-center justify-center space-y-4">
        <div className="flex gap-4 items-center">
          <AiFillStepBackward
            size={20}
            onClick={handlePlayPrevious}
            className="text-neutral-400 cursor-pointer hover:text-white transition"
          />
          <div
            onClick={handlePlay}
            className="h-10 w-10 flex items-center justify-center rounded-full bg-white p-1 cursor-pointer"
          >
            <Icon className="text-black" size={20} />
          </div>
          <AiFillStepForward
            size={20}
            onClick={handlePlayNext}
            className="text-neutral-400 cursor-pointer hover:text-white transition"
          />
        </div>

        <ProgressBar currentTime={progress} duration={duration} onSeek={handleSeek} />

        <div className="flex justify-between w-full text-xs text-white">
          <span>{currentTime}</span>
          <span>{totalTime}</span>
        </div>

        {/* STREAM COUNTER DESKTOP */}
        <div className="flex justify-center gap-4 text-neutral-300 text-xs mt-1"></div>
      </div>

      {/* MOBILE */}
      <div className="md:hidden flex flex-col space-y-4">
        <div className="flex justify-end items-center w-full gap-3">
          <div className={`md:hidden ${styles["media-item-mobile"]}`}>
            <MediaItemMobile
              className="bg-transparent"
              onClick={toggleControls}
              artists={artists?.find((a) => a.id === song.artist_id) || null}
              data={song}
            />
          </div>

          <div
            onClick={() => setIsDevicePanelOpen(true)}
            className="h-12 w-12 flex items-center justify-center rounded-full bg-white p-2 cursor-pointer"
            style={{ marginBottom: "30px" }}
          >
            <MdPhoneIphone className="text-black" size={24} />
          </div>

          <div
            onClick={handlePlay}
            className="h-12 w-12 flex items-center justify-center rounded-full bg-white p-2 cursor-pointer"
            style={{ marginBottom: "30px" }}
          >
            <Icon className="text-black" size={24} />
          </div>
        </div>

        <div className={`${styles.playerControls} ${isControlsVisible ? styles.show : ""}`}>
          <div className={`md:hidden ${styles["media-item-lirik"]}`}>
            <MediaPlayerLirik
              className="bg-transparent"
              onClick={handlePlay}
              artists={artists?.find((a) => a.id === song.artist_id) || null}
              data={song}
            />
          </div>
          <p>&nbsp;&nbsp;</p>
          <ProgressBar currentTime={progress} duration={duration} onSeek={handleSeek} />

          <div className="flex justify-between w-full text-xs text-white">
            <span>{currentTime}</span>
            <span>{totalTime}</span>
          </div>

          <div className={styles.playerControlsContent}>
            <AiFillStepBackward
              size={20}
              onClick={handlePlayPrevious}
              className="text-neutral-400 cursor-pointer hover:text-white transition"
            />
            <div
              onClick={handlePlay}
              className="h-10 w-10 flex items-center justify-center rounded-full bg-white p-1 cursor-pointer"
            >
              <Icon className="text-black" size={20} />
            </div>
            <AiFillStepForward
              size={20}
              onClick={handlePlayNext}
              className="text-neutral-400 cursor-pointer hover:text-white transition"
            />

            <div onClick={toggleControls} className={styles.hideControlsButton}>
              {isControlsVisible ? "▲" : "▼"}
            </div>
          </div>

          <LyricsContainer songId={Number(song.id)} />
        </div>
      </div>

      {/* VOLUME - DESKTOP */}
      <div className="hidden md:flex justify-center md:justify-end items-center">
        <div className="flex items-center gap-2 w-[120px]">
          <VolumeIcon
            size={25}
            onClick={toggleMute}
            className="text-neutral-400 cursor-pointer hover:text-white transition"
          />
          <VolumeSlider value={volume} onChange={setVolume} />
        </div>
      </div>

      <DeviceModal isOpen={isDevicePanelOpen} onClose={() => setIsDevicePanelOpen(false)} />
    </div>
  );
};

export default PlayerContent;
