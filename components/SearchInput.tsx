"use client"; 
// Menandakan bahwa komponen ini adalah komponen client-side (berjalan di sisi klien) dalam Next.js 13+

import { useRouter } from "next/navigation"; 
// Mengimpor hook `useRouter` dari Next.js untuk melakukan navigasi (perpindahan halaman)

import { useEffect, useState } from "react"; 
// Mengimpor `useEffect` dan `useState` dari React

import qs from "query-string"; 
// Mengimpor library `query-string` untuk mempermudah manipulasi URL dan query string

import useDebounce from "@/hooks/useDebounce"; 
// Mengimpor custom hook `useDebounce` dari folder hooks, digunakan untuk menunda pemrosesan input

import Input from "./Input"; 
// Mengimpor komponen `Input` lokal (kemungkinan komponen kustom untuk input teks)

const SearchInput = () => { 
  // Komponen utama bernama `SearchInput`

  const router = useRouter(); 
  // Menggunakan hook `useRouter` untuk navigasi

  const [value, setValue] = useState<string>(""); 
  // State untuk menyimpan nilai input yang diketik pengguna

  const debounceValue = useDebounce<string>(value, 450); 
  // Menunda perubahan `value` selama 450ms menggunakan `useDebounce`

  useEffect(() => {
    const query = {
      title: debounceValue, 
      author: debounceValue, 
      // Membuat objek query dengan properti `title` dari hasil debounce
    };

    const url = qs.stringifyUrl({
      url: "/search",
      query: query,
    }); 
    // Mengubah objek menjadi string URL, hasil akhirnya: `/search?title=...`

    router.push(url); 
    // Navigasi ke halaman `/search` dengan query string berdasarkan input

  }, [debounceValue, router]); 
  // useEffect ini berjalan setiap kali `debounceValue` berubah

  return (
    <Input
      className="bg-slate-500 drop-shadow-md py-3 text-base" 
      // Styling untuk input menggunakan Tailwind CSS
      placeholder="What do you want to listen to?" 
      // Placeholder teks pada input
      value={value} 
      // Nilai input berasal dari state `value`
      onChange={(e) => setValue(e.target.value)} 
      // Saat input berubah, update state `value`
    />
  );
};

export default SearchInput; 
// Mengekspor komponen agar bisa digunakan di tempat lain
