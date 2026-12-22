// frontend/src/app/play/layout.tsx

import { Toaster } from 'react-hot-toast';

export default function PlayLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      {children}
      <Toaster
        position="bottom-right"
        toastOptions={{
          style: {
            background: '#1a1a24',
            color: '#e2e8f0',
            border: '1px solid #2a2a3a',
          },
        }}
      />
    </>
  );
}