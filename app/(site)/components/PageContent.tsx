//app/(site)/components/PageContent.tsx

"use client";

import React from 'react';
import Slider from 'react-slick';
import SongItem from "@/components/SongItem";
import useOnPlay from "@/hooks/useOnPlay";
import { Artists, Song } from "@/types";

interface PageContentProps {
    songs: Song[],
    artists: Artists[],
}

const PageContent: React.FC<PageContentProps> = ({ songs, artists }) => {
    const onPlay = useOnPlay(songs);

    // Potong data untuk menampilkan maksimal 10 item
    const limitedSongs = songs.slice(0, 10);

    const settings = {
        dots: true,
        infinite: true,
        speed: 500,
        slidesToShow: 3,
        slidesToScroll: 1,
        responsive: [
            {
                breakpoint: 1024,
                settings: {
                    slidesToShow: 2,
                    slidesToScroll: 1,
                },
            },
            {
                breakpoint: 600,
                settings: {
                    slidesToShow: 1,
                    slidesToScroll: 1,
                },
            },
        ],
    };

    if (limitedSongs.length === 0) {
        return (
            <div className="mt-4 text-neutral-400 flex items-center justify-center">
                No songs Data available
            </div>
        );
    }

    return (
        <div className="mt-4 px-4 relative">
            {/* Slider Wrapper */}
            <Slider {...settings} className="custom-slider">
                {limitedSongs.map((item) => (
                    <SongItem
                        key={item.id}
                        data={item}
                        artists={artists.filter((person) => person.id === item.artist_id)[0]}
                        onClick={(id: string) => onPlay(id)}
                    />
                ))}
            </Slider>
            {/* Kontrol Navigasi yang Disembunyikan */}
            <style jsx global>{`
                .slick-prev,
                .slick-next {
                    display: none !important;
                }
            `}</style>
        </div>
    );
};

export default PageContent;
