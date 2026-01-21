import { supabase } from '@/lib/supabase';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ shortCode: string }> }
) {
    const { shortCode } = await params;

    const { data, error } = await supabase
        .from('links')
        .select('id, original_url, clicks')
        .eq('short_code', shortCode)
        .single();

    if (error || !data) {
        return NextResponse.json({ error: 'Short link not found' }, { status: 404 });
    }

    const updatePromise = supabase
        .from('links')
        .update({ clicks: data.clicks + 1 })
        .eq('short_code', shortCode);

    const logPromise = supabase
        .from('click_events')
        .insert([{ link_id: data.id }]);

    await Promise.all([updatePromise, logPromise]);

    return NextResponse.redirect(data.original_url);
}
