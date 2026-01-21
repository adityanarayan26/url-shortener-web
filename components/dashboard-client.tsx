'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Link as LinkIcon, Copy, Check, BarChart3 } from 'lucide-react';
import { toast, Toaster } from "sonner";

interface LinkData {
    id: number;
    created_at: string;
    original_url: string;
    short_code: string;
    clicks: number;
}

interface ClickEvent {
    created_at: string;
    link_id?: number;
}

interface DashboardClientProps {
    initialLinks: LinkData[];
    initialEvents: ClickEvent[];
}

export default function DashboardClient({ initialLinks, initialEvents }: DashboardClientProps) {
    const [links, setLinks] = useState<LinkData[]>(initialLinks);
    const [events, setEvents] = useState<ClickEvent[]>(initialEvents);
    const [inputValue, setInputValue] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [copiedId, setCopiedId] = useState<number | null>(null);

    const totalClicks = links.reduce((acc, link) => acc + link.clicks, 0);
    const activeLinks = links.length;

    const getChartData = (filterLinkId?: number) => {
        const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
        const clicksByDay = new Map<string, number>();

        days.forEach(day => clicksByDay.set(day, 0));

        const now = new Date();
        const dayOfWeek = now.getDay();
        const diff = now.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1);
        const monday = new Date(now.setDate(diff));
        monday.setHours(0, 0, 0, 0);

        events.forEach(event => {
            // Debug log to check types if needed
            // console.log('Event check:', { eventLink: event.link_id, filterLink: filterLinkId, match: event.link_id == filterLinkId });

            // Use loose inequality (!=) to handle potential string/number mismatches
            if (filterLinkId && event.link_id != filterLinkId) return;

            const eventDate = new Date(event.created_at);
            if (eventDate >= monday) {
                const dayIndex = eventDate.getDay();
                const adjustedIndex = dayIndex === 0 ? 6 : dayIndex - 1;
                const dayName = days[adjustedIndex];

                if (clicksByDay.has(dayName)) {
                    clicksByDay.set(dayName, clicksByDay.get(dayName)! + 1);
                }
            }
        });

        return Array.from(clicksByDay.entries()).map(([day, clicks]) => ({ day, clicks }));
    };

    const chartData = getChartData();

    useEffect(() => {
        const eventChannel = supabase
            .channel('realtime-events')
            .on(
                'postgres_changes',
                { event: 'INSERT', schema: 'public', table: 'click_events' },
                (payload) => {
                    setEvents((prev) => [...prev, payload.new as ClickEvent]);
                }
            )
            .subscribe();

        const linkChannel = supabase
            .channel('realtime-links')
            .on(
                'postgres_changes',
                { event: '*', schema: 'public', table: 'links' },
                (payload) => {
                    if (payload.eventType === 'INSERT') {
                        setLinks((prev) => [payload.new as LinkData, ...prev]);
                    } else if (payload.eventType === 'UPDATE') {
                        setLinks((prev) => prev.map(link =>
                            link.id === payload.new.id ? (payload.new as LinkData) : link
                        ));
                    }
                }
            )
            .subscribe();

        return () => {
            supabase.removeChannel(eventChannel);
            supabase.removeChannel(linkChannel);
        };
    }, []);

    const handleShorten = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!inputValue) return;
        setIsSubmitting(true);

        try {
            const shortCode = Math.random().toString(36).substring(2, 8);

            const { error } = await supabase
                .from('links')
                .insert([{ original_url: inputValue, short_code: shortCode }]);

            if (error) throw error;

            setInputValue('');
            toast.success("Link created!");
        } catch (err) {
            console.error("Error creating link:", err);
            toast.error("Failed to create link");
        } finally {
            setIsSubmitting(false);
        }
    };

    const copyToClipboard = (shortCode: string, id: number) => {
        const url = `${process.env.NEXT_PUBLIC_BASE_URL}/${shortCode}`;
        navigator.clipboard.writeText(url);
        setCopiedId(id);
        toast.success("Copied to clipboard!");
        setTimeout(() => setCopiedId(null), 2000);
    }

    return (
        <div className="min-h-screen bg-slate-50 font-sans text-slate-900 p-8">
            <Toaster position="top-center" />
            <div className="max-w-5xl mx-auto">
                <header className="flex justify-between items-center mb-12">
                    <div className="flex items-center gap-2">
                        <LinkIcon className="h-8 w-8 text-blue-600" />
                        <h1 className="text-3xl font-bold text-gray-900">URL Shortener</h1>
                    </div>
                </header>

                <div className="grid gap-6">

                    <Card className="p-6 border-slate-100 shadow-sm bg-white rounded-2xl">
                        <form onSubmit={handleShorten} className="flex gap-4 items-center">
                            <div className="flex-1">
                                <Input
                                    value={inputValue}
                                    onChange={(e) => setInputValue(e.target.value)}
                                    type="url"
                                    placeholder="Paste a long URL here to shorten it"
                                    required
                                    className="bg-gray-50 border-gray-200 text-gray-900 placeholder:text-gray-400 focus-visible:ring-blue-600 h-10"
                                />
                            </div>
                            <Button disabled={isSubmitting} type="submit" className="bg-blue-600 hover:bg-blue-700 font-semibold text-white px-6 h-10">
                                {isSubmitting ? '...' : 'Shorten'}
                            </Button>
                        </form>
                    </Card>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <Card className="flex-1 p-6 border-slate-100 shadow-sm bg-white flex items-center justify-center rounded-2xl">
                            <div className="flex items-center gap-6">
                                <div className="p-4 bg-blue-50 rounded-xl">
                                    <BarChart3 className="h-7 w-7 text-blue-600" />
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-slate-500 mb-1">Total Clicks</p>
                                    <h3 className="text-3xl font-bold text-slate-900">{totalClicks}</h3>
                                </div>
                            </div>
                        </Card>

                        <Card className="flex-1 p-6 border-slate-100 shadow-sm bg-white flex items-center justify-center rounded-2xl">
                            <div className="flex items-center gap-6">
                                <div className="p-4 bg-green-50 rounded-xl">
                                    <LinkIcon className="h-7 w-7 text-green-600" />
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-slate-500 mb-1">Active Links</p>
                                    <h3 className="text-3xl font-bold text-slate-900">{activeLinks}</h3>
                                </div>
                            </div>
                        </Card>
                    </div>
                </div>

                <div className="mt-6">
                    <h2 className="text-lg font-semibold mb-4">Recent Links</h2>
                    <div className="rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden">
                        <div className="relative w-full overflow-auto">
                            <table className="w-full caption-bottom text-sm">
                                <thead className="[&_tr]:border-b bg-gray-50/50">
                                    <tr className="border-b border-gray-200">
                                        <th className="h-12 px-6 text-left align-middle font-medium text-gray-500">Short Link</th>
                                        <th className="h-12 px-6 text-left align-middle font-medium text-gray-500">Original URL</th>
                                        <th className="h-12 px-6 text-left align-middle font-medium text-gray-500">Clicks</th>
                                        <th className="h-12 px-6 text-left align-middle font-medium text-gray-500">Date</th>
                                        <th className="h-12 px-6 text-right align-middle font-medium text-gray-500">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="[&_tr:last-child]:border-0">
                                    {links.map((link) => (
                                        <tr key={link.id} className="border-b border-gray-100 transition-colors hover:bg-slate-50">
                                            <td className="p-6 font-medium">
                                                <a href={`${process.env.NEXT_PUBLIC_BASE_URL}/${link.short_code}`} target="_blank" className="text-blue-600 hover:text-blue-800 hover:underline">
                                                    {link.short_code}
                                                </a>
                                            </td>
                                            <td className="p-6 max-w-[300px] truncate text-gray-500">{link.original_url}</td>
                                            <td className="p-6 text-gray-900 font-medium">{link.clicks}</td>
                                            <td className="p-6 text-gray-500">
                                                {new Date(link.created_at).toLocaleDateString('en-GB', {
                                                    day: 'numeric',
                                                    month: 'short',
                                                    year: 'numeric'
                                                })}
                                            </td>
                                            <td className="p-6 text-right">
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => copyToClipboard(link.short_code, link.id)}
                                                    className="hover:bg-blue-50 hover:text-blue-600"
                                                >
                                                    {copiedId === link.id ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                                                    <span className="sr-only">Copy</span>
                                                </Button>
                                            </td>
                                        </tr>
                                    ))}
                                    {links.length === 0 && (
                                        <tr>
                                            <td colSpan={5} className="p-8 text-center text-gray-500">No links created yet.</td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
