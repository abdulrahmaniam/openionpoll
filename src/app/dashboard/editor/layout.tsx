'use client';

// This empty layout overrides the parent dashboard layout, 
// effectively hiding the sidebar and bottom nav for the editor.
export default function EditorLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}