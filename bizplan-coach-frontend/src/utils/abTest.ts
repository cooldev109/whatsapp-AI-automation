export const getVariantFromURL = (): 'A' | 'B' => {
  const v = new URLSearchParams(window.location.search).get('variant');
  return v === 'B' ? 'B' : 'A';
};

export const scrollToAnchor = (id: string) => {
  const el = document.querySelector(id);
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}; 