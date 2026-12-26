import type { Metadata } from 'next';
import { Btn } from '@/components/v5/Btn';
import { fonts } from './v5/fonts';
import './v5/v5.css';

export const metadata: Metadata = { title: 'Page not found' };

export default function NotFound() {
  return (
    <div className={`v5-page is-still v5-lost ${fonts}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <header className="v5-top"><a className="v5-mark v5-go" href="/v5" aria-label="Regent Travels, home"><img src="/logo-white.svg" alt="" width={419} height={180} /></a></header>
      <div className="v5-beat">
        <h1 className="v5-big" aria-label="A little off the map"><i className="v5-hand"><span>A little</span></i> <b>off the map</b></h1>
        <p className="v5-text">This page is not here, but the rest of the world still is.</p>
      </div>
      <Btn className="v5-cta v5-go" href="/v5">Back to Home</Btn>
    </div>
  );
}
