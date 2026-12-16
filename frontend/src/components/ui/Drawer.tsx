import { ReactNode, useEffect } from 'react';
import { X } from 'lucide-react';
import { Button } from './Button';

interface DrawerProps {
  open: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: ReactNode;
}

export function Drawer({ open, title, subtitle, onClose, children }: DrawerProps) {
  useEffect(() => {
    if (!open) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onClose();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="pd-drawer-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="pd-drawer" onClick={(e) => e.stopPropagation()}>
        <div className="pd-drawer-header">
          <div>
            <h2 style={{ margin: 0, fontSize: '0.96rem', fontWeight: 600 }}>{title}</h2>
            {subtitle && (
              <div className="text-muted" style={{ fontSize: '0.76rem', marginTop: 2 }}>
                {subtitle}
              </div>
            )}
          </div>
          <Button variant="ghost" size="sm" onClick={onClose} aria-label="Fechar painel">
            <X size={15} />
          </Button>
        </div>
        <div className="pd-drawer-body">{children}</div>
      </div>
    </div>
  );
}
