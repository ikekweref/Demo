import {useEffect} from 'react';
import {Footer, Header} from './components/Chrome';
import {Hero} from './components/Hero';
import {Method} from './components/Method';
import {Projects} from './components/Projects';
import {Quote} from './components/Quote';
import {Services} from './components/Services';
import {useReducedMotion} from './hooks/useReducedMotion';
import {startScroll} from './lib/scroll';

export default function App() {
  const reduced = useReducedMotion();
  useEffect(() => startScroll(reduced), [reduced]);

  return (
    <>
      <Header />
      <main>
        <Hero />
        <Projects />
        <Method />
        <Services />
        <Quote />
      </main>
      <Footer />
    </>
  );
}
