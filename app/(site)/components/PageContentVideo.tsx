"use client";

import React from "react";

interface Movie {
  name: string;
  title: string;
  publicURL: string;
}

interface PageContentProps {
  movies: Movie[];
}

const PageContent: React.FC<PageContentProps> = ({ movies }) => {
  // double-safety: filtering again di sisi presentasi
  const validMovies = movies.filter((m) => m.publicURL && m.publicURL.trim() !== "");

  if (validMovies.length === 0) {
    return <p className="text-center mt-6 text-gray-500">Tidak ada video untuk ditampilkan.</p>;
  }

  return (
    <div>
      <h2 className="mb-4 text-2xl font-semibold">Daftar Video</h2>
      <ul className="flex flex-wrap gap-6">
        {validMovies.map((movie) => (
          <li key={movie.name} className="flex flex-col items-center max-w-xs">
            
            <video
              controls
              width="250"
              height="320"
              className="rounded shadow-lg bg-black"
              preload="metadata"
            >
              <source src={movie.publicURL} type="video/mp4" />
              Browser Anda tidak mendukung tag video.
            </video>
          </li>
        ))}
      </ul>
      <footer className="mt-8 p-4 bg-black rounded-lg shadow-lg">
        <p className="text-center text-white">© 2024 Music App. All Rights Reserved.</p>
      </footer>
    </div>
  );
};

export default PageContent;
