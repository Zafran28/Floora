import { createServerComponentClient } from "@supabase/auth-helpers-nextjs";
import { cookies } from "next/headers";

const getFavoriteCount = async (): Promise<number> => {
    const supabase = createServerComponentClient({
        cookies: cookies(),
    });

    // Get the current session
    const { data: { session }, error: sessionError } = await supabase.auth.getSession();

    if (sessionError) {
        console.error('Error fetching session:', sessionError.message);
        return 0;
    }

    if (!session?.user?.id) {
        console.warn('No user ID found in session');
        return 0;
    }

    // Get the count of favorites for the user
    const { count, error } = await supabase
        .from("favorites")
        .select("*", { count: 'exact' }) // Request the exact count of rows
        .eq("user_id", session.user.id);

    if (error) {
        console.error('Error fetching favorite count:', error.message);
        return 0;
    }

    return count || 0;
}

export default getFavoriteCount;
