'use client';

import { useEffect, useRef } from 'react';
import Script from 'next/script';
import { usePathname } from 'next/navigation';

const METRIKA_ID = process.env.NEXT_PUBLIC_YANDEX_METRIKA_ID;

declare global {
  interface Window {
    ym?: (...args: any[]) => void;
  }
}

export default function YandexMetrika() {
  const pathname = usePathname();
  const isFirstHit = useRef(true);

  useEffect(() => {
    if (!METRIKA_ID || !window.ym) return;

    if (isFirstHit.current) {
      isFirstHit.current = false;
      return;
    }

    window.ym(Number(METRIKA_ID), 'hit', pathname);
  }, [pathname]);

  if (!METRIKA_ID) return null;

  return (
    <Script id="yandex-metrika" strategy="afterInteractive">
      {`
        (function(m,e,t,r,i,k,a){
          m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};
          m[i].l=1*new Date();
          for(var j=0;j<document.scripts.length;j++){
            if(document.scripts[j].src===r){return;}
          }
          k=e.createElement(t);
          a=e.getElementsByTagName(t)[0];
          k.async=1;
          k.src=r;
          a.parentNode.insertBefore(k,a)
        })(window,document,'script','https://mc.yandex.ru/metrika/tag.js','ym');

        ym(${METRIKA_ID}, 'init', {
          clickmap: true,
          trackLinks: true,
          accurateTrackBounce: true,
          webvisor: true
        });
      `}
    </Script>
  );
}