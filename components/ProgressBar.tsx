import React from "react";

interface ProgressBarProps {
  currentTime: number;
  duration: number;
  onSeek: (time: number) => void;
}

const ProgressBar: React.FC<ProgressBarProps> = ({
  currentTime,
  duration,
  onSeek,
}) => {
  const progressPercentage = duration ? (currentTime / duration) * 100 : 0; // Ensure no division by zero

  const handleClick = (event: React.MouseEvent<HTMLDivElement>) => {
    const progressBar = event.currentTarget;
    const { left, width } = progressBar.getBoundingClientRect();
    const clickPosition = event.clientX - left;
    const newTime = (clickPosition / width) * duration;
    onSeek(newTime);
  };

  return (
    <div
      className="flex items-center cursor-pointer w-full" // Ensure it takes full width
      onClick={handleClick}
    >
      <div className="flex-1 bg-gray-300 h-2 rounded-full relative">
        <div
          className="bg-amber-500 h-full rounded-full absolute top-0 left-0"
          style={{ width: `${progressPercentage}%` }}
        />
      </div>
    </div>
  );
};

const formatTime = (seconds: number): string => {
  const minutes = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${minutes}:${secs < 10 ? "0" : ""}${secs}`;
};

export default ProgressBar;
