import Hero from '../components/Hero';
import Story from '../components/Story';
import Colours from '../components/Colours';
import Planks from '../components/Panels';
import Kits from '../components/Kits';
import Gallery from '../components/Gallery';
import Footer from '../components/Footer';
import Reveal from '../components/Reveal';
import Pager from '../components/Pager';
import Lightbox from '../components/Lightbox';

export default function Page() {
  return (
    <>
      <main>
        <Hero />
        <Story />
        <Colours />
        <Planks />
        <Kits />
        <Gallery />
      </main>
      <Footer />
      <Reveal />
      <Pager />
      <Lightbox />
    </>
  );
}
