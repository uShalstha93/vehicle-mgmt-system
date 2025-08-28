import { Link, useLocation } from 'wouter';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function Sidebar({ isOpen, onClose }: SidebarProps) {
  const [location] = useLocation();

  const navigation = [
    { name: 'Dashboard', href: '/', icon: 'fas fa-tachometer-alt' },
    { name: 'Vehicles', href: '/vehicles', icon: 'fas fa-car' },
    { name: 'Transactions', href: '/transactions', icon: 'fas fa-receipt' },
    { name: 'Assets', href: '/assets', icon: 'fas fa-wallet' },
    { name: 'Reports', href: '/reports', icon: 'fas fa-chart-line' },
  ];

  const isActive = (href: string) => {
    if (href === '/') return location === '/';
    return location.startsWith(href);
  };

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-20 md:hidden" 
          onClick={onClose}
          data-testid="overlay-sidebar"
        />
      )}

      {/* Sidebar */}
      <div className={`
        fixed inset-y-0 left-0 z-30 w-64 transform transition-transform duration-300 ease-in-out
        md:relative md:translate-x-0 md:inset-0
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="flex flex-col flex-grow pt-5 overflow-y-auto bg-card border-r border-border">
          <div className="flex items-center flex-shrink-0 px-4">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <i className="fas fa-car text-primary text-2xl"></i>
              </div>
              <div className="ml-3">
                <h1 className="text-lg font-semibold text-foreground" data-testid="text-logo">VehicleTrack</h1>
              </div>
            </div>
          </div>
          
          <div className="mt-8 flex-grow flex flex-col">
            <nav className="flex-1 px-2 space-y-1">
              {navigation.map((item) => (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={() => onClose()}
                  data-testid={`link-${item.name.toLowerCase()}`}
                  className={`
                    group flex items-center px-2 py-2 text-sm font-medium rounded-md
                    ${isActive(item.href)
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                    }
                  `}
                >
                  <i className={`${item.icon} mr-3 text-lg`}></i>
                  {item.name}
                </Link>
              ))}
            </nav>
          </div>
          
          <div className="flex-shrink-0 flex border-t border-border p-4">
            <div className="flex items-center">
              <div className="inline-flex items-center justify-center h-8 w-8 rounded-full bg-primary text-primary-foreground">
                <span className="text-sm font-medium leading-none" data-testid="text-user-initials">JD</span>
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-foreground" data-testid="text-user-name">John Doe</p>
                <p className="text-xs text-muted-foreground">Administrator</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
