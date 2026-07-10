import { useState, useEffect } from 'react'; // Mengimpor useState dan useEffect dari React

// Membuat custom hook bernama useDebounce dengan generic type T
function useDebounce<T>(value: T, delay: number): T { // Menerima parameter value (nilai yang ingin di-debounce) dan delay (dalam ms)
    const [debouncedValue, setDebouncedValue] = useState(value); // Membuat state untuk menyimpan nilai yang telah di-debounce

    useEffect(() => { // Menjalankan efek setiap kali value atau delay berubah
        const handler = setTimeout(() => { // Menunggu selama "delay" ms sebelum mengubah nilai debounced
            setDebouncedValue(value); // Setelah waktu tunda selesai, set nilai debounced ke nilai terbaru
        }, delay); // Durasi tunda dalam milidetik

        return () => { // Cleanup function: dijalankan sebelum effect berikutnya atau saat komponen unmount
            clearTimeout(handler); // Menghapus timeout sebelumnya jika value berubah sebelum delay selesai
        };
    }, [value, delay]); // Dependency array: useEffect dijalankan ulang jika value atau delay berubah

    return debouncedValue; // Mengembalikan nilai yang sudah stabil (tidak berubah selama delay)
}

export default useDebounce; // Mengekspor hook ini agar bisa digunakan di komponen lain
