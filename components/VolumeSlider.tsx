"use client";

import * as RadixSlider from "@radix-ui/react-slider";
import { useEffect, useState } from "react";

interface VolumeSliderProps {
  value?: number;
  onChange?: (value: number) => void;
  className?: string; // Tambahkan className sebagai optional prop
}

const VolumeSlider: React.FC<VolumeSliderProps> = ({
  value = 1,
  onChange,
  className,
}) => {
  const [sliderValue, setSliderValue] = useState<number[]>([value]);

  useEffect(() => {
    setSliderValue([value]);
  }, [value]);

  const handleChange = (newValue: number[]) => {
    setSliderValue(newValue);
    onChange?.(newValue[0]);
  };

  return (
    <RadixSlider.Root
      className={`relative flex items-center select-none touch-none w-full h-10 ${className}`} // Terapkan className
      value={sliderValue}
      onValueChange={handleChange}
      max={1}
      step={0.1}
      aria-label="Volume"
    >
      <RadixSlider.Track className="bg-neutral-600 relative grow rounded-full h-[3px]">
        <RadixSlider.Range className="absolute bg-amber-500 rounded-full h-full" />
      </RadixSlider.Track>
      <RadixSlider.Thumb className="block w-4 h-4 bg-amber-500 rounded-full focus:outline-none" />
    </RadixSlider.Root>
  );
};

export default VolumeSlider;
