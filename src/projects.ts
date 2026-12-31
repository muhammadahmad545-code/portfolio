/**
 * The projects that visitors can choose on the main page.
 * To add one: put its real screens in `public/screens`, add an entry here,
 * and write its page in `stories.ts`.
 */
export interface Project extends Choice {
  made: string;
  links: { name: string; to: string }[];
}

/** Something the visitor can choose, with the screens that go with it. */
export interface Choice {
  id: string;
  name: string;
  what: string;
  text: string;
  made?: string;
  /** The first link is the main button. */
  links?: { name: string; to: string }[];
  /** Screen on the laptop. */
  laptop?: string;
  /** Screens on the phones, the front one first. */
  phones: string[];
}

export const github = 'https://github.com/muhammadahmad545-code';
const code = (repo: string) => ({ name: 'See the code', to: `${github}/${repo}` });
const page = (id: string) => ({ name: 'How it works', to: `/${id}/` });
const app = (repo: string) => [{ name: 'Get the app', to: `${github}/${repo}/releases/latest` }, page(repo), code(repo)];

/** One GitHub page that shows all repositories with this word in their name. */
const allCode = (word: string) => ({ name: 'See the code', to: `${github}?tab=repositories&q=${word}` });

/** Realtime Chat has its own part of the page. */
export const chatCode = allCode('realtime-chat').to;

export const websites: Project[] = [
  { id: 'doctorbook', name: 'doctorBook', what: 'Doctor appointments', text: 'Find a doctor by speciality, choose a free time and book it. Doctors and the admin have their own pages.', made: 'ASP.NET Core and SQL Server', links: [page('doctorbook'), code('doctorBook.com')], laptop: 'doctorbook-home', phones: ['doctorbook-phone'] },
  { id: 'dotnet', name: 'Mastering .NET', what: 'Learn .NET', text: 'A website with lessons and example projects for people who learn .NET.', made: 'ASP.NET Core and SQL Server', links: [page('dotnet'), code('Mastering.NET')], laptop: 'dotnet-home', phones: ['dotnet-phone'] },
  { id: 'bakery', name: 'Sweet Dreams Bakery', what: 'A bakery shop', text: 'Look through cakes and cookies, search, and fill a cart. The shop can add products and change them.', made: 'React and Bootstrap', links: [page('bakery'), code('Sweet-Dreams-Bakery')], laptop: 'bakery-products', phones: ['bakery-phone'] },
];

export const apps: Project[] = [
  { id: 'plania', name: 'Plania', what: 'A daily planner', text: 'Tasks, habits, notes, a calendar, expenses and a focus timer in one app. Your whole day is on one screen.', made: 'Flutter', links: app('plania'), phones: ['plania-home', 'plania-calendar', 'plania-tasks-dark'] },
  { id: 'clocked', name: 'Clocked', what: 'Screen time', text: 'See how long you use each app, set a daily limit, and get a reminder the moment you reach it.', made: 'Flutter and Kotlin', links: app('clocked'), phones: ['clocked-today', 'clocked-limits', 'clocked-insights'] },
  { id: 'autopilot', name: 'Autopilot', what: 'Phone automation', text: 'Your phone goes silent at prayer time by itself, and the sound comes back afterwards. You make the rules.', made: 'React Native and Kotlin', links: app('autopilot'), phones: ['autopilot-rules', 'autopilot-editor', 'autopilot-activity'] },
  { id: 'notivault', name: 'Notivault', what: 'Saved notifications', text: 'Somebody deletes a message before you read it? The original words are still here.', made: 'React Native and Kotlin', links: app('notivault'), phones: ['notivault-chats', 'notivault-chat', 'notivault-deleted'] },
  { id: 'scanly', name: 'Scanly', what: 'Document scanner', text: 'Take a photo of a receipt. Scanly reads the shop, the total and the warranty date by itself, without internet.', made: 'React Native', links: app('scanly'), phones: ['scanly-library', 'scanly-document', 'scanly-upcoming'] },
];
