const text = value => typeof value === 'string' ? value.trim() : '';
const object = value => value && typeof value === 'object' && !Array.isArray(value) ? value : {};
const array = value => Array.isArray(value) ? value : [];
const fields = (value, keys) => Object.fromEntries(keys.split(' ').map(key => [key, text(object(value)[key])]));
const entries = (value, keys) => array(value).map(row => fields(row, keys));
export function safeLink(value) {
  const s = text(value);
  if (!s || /[\s\\]/.test(s)) return '';
  if (/^\/(?!\/)/.test(s)) return s;
  try { const url = new URL(s); return ['https:', 'http:'].includes(url.protocol) && url.hostname && !url.username && !url.password ? s : ''; } catch { return ''; }
}
export function mediaPath(value, kind, exists = () => true) {
  let path;
  try { path = decodeURIComponent(text(value)); } catch { return ''; }
  if (!path.startsWith('/uploads/') || /[\\?#\x00-\x1f]/.test(path) || path.split('/').some(part => part === '.' || part === '..')) return '';
  if (!(kind === 'pdf' ? /\.pdf$/i : /\.(?:png|jpe?g|webp|avif|gif|svg)$/i).test(path)) return '';
  return exists(path) ? path.split('/').map(encodeURIComponent).join('/') : '';
}
export function normalizeContent(rawProfile, rawWork, rawExpertise, rawExperience, exists) {
  const profile = fields(rawProfile, 'name role location eyebrow headline headlineAccent intro aboutHeading aboutText aboutText2 portrait portraitAlt resume linkedin email seoDescription contactHeading contactText');
  profile.name ||= 'Jennifer Jordan Jeffcoat';
  profile.headline ||= profile.name;
  profile.aboutHeading ||= 'A little about me';
  profile.contactHeading ||= 'Let’s connect.';
  profile.seoDescription ||= [profile.name, profile.role].filter(Boolean).join(' — ');
  profile.portrait = mediaPath(profile.portrait, 'image', exists);
  profile.portraitAlt ||= profile.name;
  profile.resume = mediaPath(profile.resume, 'pdf', exists);
  profile.linkedin = safeLink(profile.linkedin);
  if (!/^https?:\/\//i.test(profile.linkedin)) profile.linkedin = '';
  if (!/^[^\s@<>?#&]+@[^\s@<>?#&]+\.[^\s@<>?#&]+$/.test(profile.email)) profile.email = '';
  profile.metrics = entries(object(rawProfile).metrics, 'value label').filter(row => row.value && row.label);
  const work = {...fields(rawWork, 'heading intro'), items: entries(object(rawWork).items, 'title category summary impact image imageAlt link linkLabel').filter(row => row.title).map(row => ({...row, image: mediaPath(row.image, 'image', exists), link: safeLink(row.link)}))};
  work.heading ||= 'Selected work';
  const expertise = {...fields(rawExpertise,'heading'), items: entries(object(rawExpertise).items,'title description').filter(row => row.title), tools: array(object(rawExpertise).tools).map(text).filter(Boolean)};
  expertise.heading ||= 'Expertise';
  const experience = {...fields(rawExperience,'heading'), items: entries(object(rawExperience).items,'role company dates description').filter(row => row.role || row.company), education: entries(object(rawExperience).education,'school degree date').filter(row => row.school || row.degree), recommendations: entries(object(rawExperience).recommendations,'quote name role').filter(row => row.quote && row.name)};
  experience.heading ||= 'Experience';
  const visible = {about: !!(profile.aboutText || profile.aboutText2 || profile.portrait), work: !!work.items.length, expertise: !!(expertise.items.length || expertise.tools.length), experience: !!(experience.items.length || experience.education.length || profile.resume), metrics: !!profile.metrics.length, contact: !!(profile.email || profile.linkedin || profile.resume || profile.contactText)};
  return {profile, work, expertise, experience, visible};
}
