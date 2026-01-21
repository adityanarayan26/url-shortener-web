'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Copy } from 'lucide-react';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"

type Link = {
    id: number;
    created_at: string;
    original_url: string;
    short_code: string;
    clicks: number;
};

export default function UrlList({ initialLinks }: { initialLinks: Link[] }) {
    const [links, setLinks] = useState<Link[]>(initialLinks);

    useEffect(() => {
        setLinks(initialLinks);
    }, [initialLinks]);

    useEffect(() => {
        const channel = supabase
            .channel('realtime-links')
            .on(
                'postgres_changes',
                {
                    event: '*',
                    schema: 'public',
                    table: 'links',
                },
                (payload) => {
                    if (payload.eventType === 'INSERT') {
                        setLinks((current) => [payload.new as Link, ...current]);
                    } else if (payload.eventType === 'UPDATE') {
                        setLinks((current) =>
                            current.map((link) =>
                                link.id === (payload.new as Link).id ? (payload.new as Link) : link
                            )
                        );
                    }
                }
            )
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        };
    }, []);

    return (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-gray-200">
                <h3 className="font-semibold text-gray-900">Recent Links</h3>
            </div>
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead className="w-[300px]">Short Link</TableHead>
                        <TableHead>Original URL</TableHead>
                        <TableHead className="text-right">Clicks</TableHead>
                        <TableHead className="text-right">Created Date</TableHead>
                        <TableHead className="w-[100px]"></TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {links.map((link) => (
                        <TableRow key={link.id}>
                            <TableCell className="font-medium">
                                <a
                                    href={`${process.env.NEXT_PUBLIC_BASE_URL}/${link.short_code}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-blue-600 hover:underline flex items-center gap-2"
                                >
                                    <span className="text-gray-400">{process.env.NEXT_PUBLIC_BASE_URL?.replace(/^https?:\/\//, '')}/</span>
                                    {link.short_code}
                                </a>
                            </TableCell>
                            <TableCell className="max-w-[300px] truncate text-gray-500">
                                {link.original_url}
                            </TableCell>
                            <TableCell className="text-right font-medium">{link.clicks}</TableCell>
                            <TableCell className="text-right text-gray-500">
                                {new Date(link.created_at).toLocaleDateString()}
                            </TableCell>
                            <TableCell className="text-right">
                                <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-400">
                                    <Copy className="h-4 w-4" />
                                </Button>
                            </TableCell>
                        </TableRow>
                    ))}
                    {links.length === 0 && (
                        <TableRow>
                            <TableCell colSpan={5} className="h-24 text-center">
                                No results.
                            </TableCell>
                        </TableRow>
                    )}
                </TableBody>
            </Table>
        </div>
    );
}
