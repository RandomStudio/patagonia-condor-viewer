import type { ContentItem } from './content';

interface ViewerProps {
  item: ContentItem;
}

/** Shows a single content item, filling the space it is given. */
function Viewer({ item }: ViewerProps) {
  if (item.src.endsWith('.mp4')) {
    // Muted and playsInline let iPad Safari start it by itself, in place instead of full-screen.
    return <video className="viewer" src={item.src} aria-label={item.alt} autoPlay muted loop playsInline />;
  }
  return <img className="viewer" src={item.src} alt={item.alt} />;
}

export default Viewer;
