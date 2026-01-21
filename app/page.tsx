import { supabase } from '@/lib/supabase';
import DashboardClient from '@/components/dashboard-client';

export const revalidate = 0;

export default async function Home() {
  const { data: links } = await supabase
    .from('links')
    .select('*')
    .order('created_at', { ascending: false });

  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

  const { data: events } = await supabase
    .from('click_events')
    .select('created_at, link_id')
    .gte('created_at', sevenDaysAgo.toISOString());

  return (
    <DashboardClient
      initialLinks={links || []}
      initialEvents={events || []}
    />
  );
}