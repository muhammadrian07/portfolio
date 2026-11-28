import Hero from '@/features/home/Hero';
import LatestPosts from '@/features/home/LatestPosts';
import Services from '@/features/home/Services';
import Newsletter from '@/features/newsletter/Newsletter';

/** Route: / */
function HomePage() {
  return (
    <>
      <Hero />
      <Services />
      <LatestPosts />
      <Newsletter />
    </>
  );
}

export default HomePage;
