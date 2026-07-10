"use client";

import { useRouter } from "next/navigation";
import { Artists } from "@/types";
import ArtistItemPage from "@/app/artists/components/ArtistItemPage";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Slider from "react-slick";

interface PageContentArtistProps {
  artists: Artists[];
}

const PageContentArtist: React.FC<PageContentArtistProps> = ({ artists }) => {
  const router = useRouter();

  const handleClick = async (artistsId: string) => {
    const confirmNavigation = window.confirm(
      "Apakah Anda ingin melihat artis ini?"
    );
    if (confirmNavigation) {
      try {
        await router.push(`/listartists?id=${artistsId}`);
      } catch (error) {
        console.error("Kesalahan navigasi:", error);
        alert("Terjadi kesalahan saat navigasi. Silakan coba lagi.");
      }
    }
  };

  if (artists.length === 0) {
    return (
      <div className="mt-4 text-neutral-400 flex items-center justify-center">
        Tidak ada data artis tersedia
      </div>
    );
  }

  const settings = {
    dots: true,
    infinite: artists.length > 5, // infinite kalau data > 5
    speed: 500,
    slidesToShow: Math.min(5, artists.length),
    slidesToScroll: 1,
    autoplay: true,
    autoplaySpeed: 3000,
    responsive: [
      {
        breakpoint: 1280,
        settings: {
          slidesToShow: Math.min(4, artists.length),
          slidesToScroll: 1,
        },
      },
      {
        breakpoint: 1024,
        settings: {
          slidesToShow: Math.min(3, artists.length),
          slidesToScroll: 1,
        },
      },
      {
        breakpoint: 768,
        settings: {
          slidesToShow: Math.min(2, artists.length),
          slidesToScroll: 1,
        },
      },
      {
        breakpoint: 480,
        settings: {
          slidesToShow: 1,
          slidesToScroll: 1,
        },
      },
    ],
  };

  return (
    <div className="mt-4 px-4 relative">
      <Slider {...settings} className="custom-slider">
        {artists.map((item) => (
          <div key={item.id} className="px-2">
            <ArtistItemPage data={item} onClick={() => handleClick(item.id)} />
          </div>
        ))}
      </Slider>

      <ToastContainer
        position="top-right"
        autoClose={5000}
        hideProgressBar
        closeOnClick
        draggable
        pauseOnHover
      />

      {/* Hilangkan tombol panah */}
      <style jsx global>{`
        .slick-prev,
        .slick-next {
          display: none !important;
        }
      `}</style>
    </div>
  );
};

export default PageContentArtist;
