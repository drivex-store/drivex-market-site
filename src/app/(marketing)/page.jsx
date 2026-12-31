import HeroSection from '@/components/home/hero/HeroSection';

const HERO_ITEMS = [
  {
    slug: 'card-fan',
    title: 'Card Fan',
    category: 'ui-component',
    image: 'https://annnimate.b-cdn.net/video-thumbnails/ui-component/card-fan/card-fan_cover.avif',
    video: 'https://annnimate.b-cdn.net/video-thumbnails/ui-component/card-fan/card-fan.mp4',
  },
  {
    slug: 'project-wheel',
    title: 'Project Wheel',
    category: 'scroll',
    image: 'https://annnimate.b-cdn.net/video-thumbnails/scroll/project-wheel/project-wheel_cover.avif',
    video: 'https://annnimate.b-cdn.net/video-thumbnails/scroll/project-wheel/project-wheel.mp4',
  },
  {
    slug: 'circular-slider',
    title: 'Circular Slider',
    category: 'ui-component',
    image: 'https://annnimate.b-cdn.net/video-thumbnails/ui-component/circular-slider/circular-slider_cover.avif',
    video: 'https://annnimate.b-cdn.net/video-thumbnails/ui-component/circular-slider/circular-slider.mp4',
  },
  {
    slug: 'scroll-mesh-bend',
    title: 'Scroll Mesh Bend',
    category: 'shader',
    image: 'https://annnimate.b-cdn.net/video-thumbnails/shader/scroll-mesh-bend/scroll-mesh-bend_cover.avif',
    video: 'https://annnimate.b-cdn.net/video-thumbnails/shader/scroll-mesh-bend/scroll-mesh-bend.mp4',
  },
  {
    slug: 'photo-stack-gallery',
    title: 'Photo Stack Gallery',
    category: 'ui-component',
    image: 'https://annnimate.b-cdn.net/video-thumbnails/ui-component/photo-stack-gallery/photo-stack-gallery_cover.avif',
    video: 'https://annnimate.b-cdn.net/video-thumbnails/ui-component/photo-stack-gallery/photo-stack-gallery.mp4',
  },
  {
    slug: 'crossover-text',
    title: 'Crossover Text',
    category: 'scroll',
    image: 'https://annnimate.b-cdn.net/video-thumbnails/scroll/crossover-text/crossover-text_cover.avif',
    video: 'https://annnimate.b-cdn.net/video-thumbnails/scroll/crossover-text/crossover-text.mp4',
  },
  {
    slug: 'step-wipe',
    title: 'Step Wipe',
    category: 'section',
    image: 'https://annnimate.b-cdn.net/video-thumbnails/section/step-wipe/step-wipe_cover.avif',
    video: 'https://annnimate.b-cdn.net/video-thumbnails/section/step-wipe/step-wipe.mp4',
  },
  {
    slug: 'scatter-cluster',
    title: 'Scatter Cluster',
    category: 'scroll',
    image: 'https://annnimate.b-cdn.net/video-thumbnails/scroll/scatter-cluster/scatter-cluster_cover.avif',
    video: 'https://annnimate.b-cdn.net/video-thumbnails/scroll/scatter-cluster/scatter-cluster.mp4',
  },
  {
    slug: 'stacking-cards',
    title: 'Stacking Cards',
    category: 'section',
    image: 'https://annnimate.b-cdn.net/video-thumbnails/section/stacking-cards/stacking-cards_cover.avif',
    video: 'https://annnimate.b-cdn.net/video-thumbnails/section/stacking-cards/stacking-cards.mp4',
  },
  {
    slug: 'torn-paper-transition',
    title: 'Torn Paper Transition',
    category: 'shader',
    image: 'https://annnimate.b-cdn.net/video-thumbnails/shader/torn-paper-transition/torn-paper-transition_cover.avif',
    video: 'https://annnimate.b-cdn.net/video-thumbnails/shader/torn-paper-transition/torn-paper-transition.mp4',
  },
  {
    slug: 'process-list',
    title: 'Process List',
    category: 'section',
    image: 'https://annnimate.b-cdn.net/video-thumbnails/section/process-list/process-list_cover.avif',
    video: 'https://annnimate.b-cdn.net/video-thumbnails/section/process-list/process-list.mp4',
  },
];

export default function HomePage() {
  return (
    <HeroSection
      items={HERO_ITEMS}
      freeCount={22}
      variant="grid"
      headline="award"
      teaser={null}
    />
  );
}