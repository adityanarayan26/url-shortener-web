import { Link, LayoutDashboard, BarChart3, Settings } from 'lucide-react';
import { Button } from "@/components/ui/button";

export function Sidebar() {
    return (
        <div className="w-64 bg-background border-r border-border h-screen flex flex-col fixed left-0 top-0">
            <div className="p-6 flex items-center gap-2 mb-6">
                <Link className="h-6 w-6 text-primary" />
                <span className="text-xl font-bold text-foreground">URL Shortener</span>
            </div>

            <nav className="flex-1 px-4 space-y-2">
                <a href="#top">
                    <Button variant="secondary" className="w-full justify-start gap-3 bg-blue-50 text-blue-600 hover:bg-blue-100 hover:text-blue-700">
                        <LayoutDashboard className="h-5 w-5" />
                        Dashboard
                    </Button>
                </a>
                <a href="#links">
                    <Button variant="ghost" className="w-full justify-start gap-3 text-muted-foreground hover:text-foreground">
                        <Link className="h-5 w-5" />
                        Links
                    </Button>
                </a>
                <a href="#analytics">
                    <Button variant="ghost" className="w-full justify-start gap-3 text-muted-foreground hover:text-foreground">
                        <BarChart3 className="h-5 w-5" />
                        Analytics
                    </Button>
                </a>
            </nav>
        </div>
    );
}
