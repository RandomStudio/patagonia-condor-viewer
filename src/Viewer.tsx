import type { ContentItem } from './content';

interface ViewerProps {
  item: ContentItem;
}

/** Shows a single content item, filling the space it is given. */
function Viewer({ item }: ViewerProps) {
  return <img className="viewer" src={item.src} alt={item.alt} />;
}

export default Viewer;
