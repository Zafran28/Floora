import Header from "@/components/Header";
import SearchInput from "@/components/SearchInput";
import SearchContent from "./components/SearchContent";
import getSongsByTitle from "@/actions/getSongsByTitle";
import getArtistsByTitle from "@/actions/getArtistsByTitle";

export const revalidate = 0;

interface SearchPageProps {
  searchParams: Promise<{
    title?: string;
    author?: string;
  }>;
}

const Search = async ({ searchParams }: SearchPageProps) => {
  try {
    // Ambil query dari URL
    const params = await searchParams;

    const title = params?.title?.toLowerCase() || "";
    const author = params?.author?.toLowerCase() || "";

    // Ambil data dari Supabase berdasarkan query
    const [songs, artists] = await Promise.all([
      getSongsByTitle(title),
      getArtistsByTitle(author),
    ]);

    return (
      <div className="h-full w-full overflow-hidden overflow-y-auto">
        <Header>
          <SearchInput />
        </Header>

        <div className="w-full flex-1">
          <SearchContent songs={songs} artists={artists} />
        </div>
      </div>
    );
  } catch (error) {
    console.error("Kesalahan dalam pengambilan data:", error);

    return (
      <div className="h-full w-full flex items-center justify-center">
        <p className="text-red-500">
          Terjadi kesalahan saat memuat data. Silakan coba lagi nanti.
        </p>
      </div>
    );
  }
};

export default Search;