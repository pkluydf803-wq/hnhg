import { TerminalSquare } from 'lucide-react';

export function CodeBoxLogo() {
  return (
    <div className="flex items-center gap-2">
      <TerminalSquare className="h-7 w-7 text-primary" />
      <h1 className="text-2xl font-headline font-bold text-primary tracking-tighter">CodeBox</h1>
    </div>
  );
}
