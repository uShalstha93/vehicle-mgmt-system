import { useState } from 'react';
import Sidebar from '@/components/Sidebar';

interface LayoutProps {
  children: React.ReactNode;
  title: string;
}

export default function Layout({ children, title }: LayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex h-screen bg-background">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      
      <div className="flex flex-col flex-1 overflow-hidden">
        <header className="bg-card border-b border-border">
          <div className="flex items-center justify-between h-16 px-4 sm:px-6 lg:px-8">
            <div className="flex items-center">
              <button 
                type="button" 
                className="md:hidden text-muted-foreground hover:text-foreground"
                onClick={() => setSidebarOpen(true)}
                data-testid="button-sidebar-toggle"
              >
                <i className="fas fa-bars text-lg"></i>
              </button>
              <h1 className="ml-3 md:ml-0 text-2xl font-semibold text-foreground" data-testid="text-page-title">{title}</h1>
            </div>
            
            <div className="flex items-center space-x-4">
              <button 
                type="button" 
                className="relative text-muted-foreground hover:text-foreground"
                data-testid="button-notifications"
              >
                <i className="fas fa-bell text-lg"></i>
                <span className="absolute top-0 right-0 block h-2 w-2 rounded-full bg-destructive"></span>
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto bg-background">
          {children}
        </main>
      </div>
    </div>
  );
}
