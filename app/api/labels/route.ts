import { NextRequest, NextResponse } from 'next/server';
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs';

export async function POST(req: NextRequest) {
  const supabase = createClientComponentClient();
  const { artistName, reason } = await req.json();

  // ambil user dari supabase auth
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  // insert ke tabel label_requests
  const { error } = await supabase.from('label_requests').insert({
    user_id: user.id,
    artist_name: artistName,
    reason,
    status: 'pending',
  });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ success: true });
}
