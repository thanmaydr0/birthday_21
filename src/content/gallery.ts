export type GalleryFilterId = 'all' | 'her' | 'couple' | 'scenic';
export type GalleryViewMode = 'constellation' | 'polaroid' | 'filmstrip' | 'grid';

export interface GalleryCopy {
  chapterTitle: string;
  chapterSubtitle: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  filters: Record<GalleryFilterId, string>;
  viewModes: Record<GalleryViewMode, string>;
  favoritesLabel: string;
  slideshowCta: string;
  loadMoreCta: string;
  emptyFilterMessage: string;
  constellation: {
    dragHintDesktop: string;
    dragHintFallback: string;
    zoomInLabel: string;
    zoomOutLabel: string;
    openPhotoLabel: string;
  };
  polaroid: {
    hint: string;
    flipAriaLabel: string;
    favoriteAriaLabel: string;
    unfavoriteAriaLabel: string;
    openLightboxLabel: string;
    resetPileLabel: string;
  };
  filmstrip: {
    prevFrameLabel: string;
    nextFrameLabel: string;
    frameCounterLabel: string;
  };
  lightbox: {
    dialogTitle: string;
    prevLabel: string;
    nextLabel: string;
    closeLabel: string;
    zoomInLabel: string;
    zoomOutLabel: string;
    swipeHint: string;
  };
  slideshow: {
    dialogTitle: string;
    pauseLabel: string;
    playLabel: string;
    exitLabel: string;
    beatSyncedLabel: string;
    steadyLabel: string;
  };
  secret: {
    bannerTitle: string;
    bannerBody: string;
  };
  nextChapterCtaPrefix: string;
  fallbackHomeCta: string;
}

export const GALLERY_COPY: GalleryCopy = {
  chapterTitle: 'Memory Gallery',
  chapterSubtitle: 'Forty little frames of you, us, and the light we walked through.',
  eyebrow: 'Chapter II · Visual Archive',
  title: 'The Gallery of Us',
  subtitle:
    'Switch between star space, scattered polaroids, a 35mm film strip, or a quiet grid — every picture holds a piece of my favorite year.',
  filters: {
    all: 'All',
    her: 'Her',
    couple: 'Us',
    scenic: 'Scenic',
  },
  viewModes: {
    constellation: 'Constellation',
    polaroid: 'Polaroids',
    filmstrip: 'Film Strip',
    grid: 'Grid',
  },
  favoritesLabel: 'Favorites',
  slideshowCta: 'Slideshow',
  loadMoreCta: 'Reveal more frames',
  emptyFilterMessage: 'No frames match that filter right now.',
  constellation: {
    dragHintDesktop: 'Drag to orbit · Scroll inside the sky to fly forward · Click any frame',
    dragHintFallback: 'Move gently to drift through the stars · Tap any frame to open',
    zoomInLabel: 'Fly closer',
    zoomOutLabel: 'Drift back',
    openPhotoLabel: 'Inspect memory',
  },
  polaroid: {
    hint: 'Drag to toss · Tap to flip for a note · Double-tap to favorite 💙',
    flipAriaLabel: 'Flip polaroid card',
    favoriteAriaLabel: 'Add photo to favorites',
    unfavoriteAriaLabel: 'Remove photo from favorites',
    openLightboxLabel: 'Expand photo',
    resetPileLabel: 'Tidy pile',
  },
  filmstrip: {
    prevFrameLabel: 'Previous film frame',
    nextFrameLabel: 'Next film frame',
    frameCounterLabel: 'Frame',
  },
  lightbox: {
    dialogTitle: 'Memory lightbox',
    prevLabel: 'Previous photo',
    nextLabel: 'Next photo',
    closeLabel: 'Close lightbox',
    zoomInLabel: 'Zoom in',
    zoomOutLabel: 'Reset zoom',
    swipeHint: 'Swipe sides to browse · Pinch or double-tap to zoom · Swipe down to close',
  },
  slideshow: {
    dialogTitle: 'Fullscreen memory slideshow',
    pauseLabel: 'Pause slideshow',
    playLabel: 'Resume slideshow',
    exitLabel: 'Exit slideshow',
    beatSyncedLabel: 'Synced to night-sky rhythm',
    steadyLabel: 'Gentle starlight cadence',
  },
  secret: {
    bannerTitle: 'Ten Keepsakes Unlocked 💙',
    bannerBody:
      'You picked ten favorites — proof that I am definitely not the only one obsessed with looking back at us.',
  },
  nextChapterCtaPrefix: 'Continue to',
  fallbackHomeCta: 'Return to our sky',
};
