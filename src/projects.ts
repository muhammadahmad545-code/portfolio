/**
 * All projects, in the order of the main page. The project pages lead to each other in the same order.
 * To add one: put its real screens in `public/screens` (by day and by night, see `scene/screens.ts`), add it here,
 * write its page in `stories.ts`, and add its part to try in `components/demos`.
 */
export interface Project extends Choice {
  kind: 'website' | 'app';
  /** The picture on the main page, for a project with its own part there. The others share one part. */
  scene?: string;
  /** One sentence, the first on its own page. */
  line: string;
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
const HOW = 'How it works';
const code = (repo: string) => ({ name: 'See the code', to: `${github}/${repo}` });
const page = (id: string) => ({ name: HOW, to: `/${id}/` });
const live = (id: string, to: string, source = code(id)) => [{ name: 'Open it live', to }, page(id), source];
const app = (id: string) => [{ name: 'Get the app', to: `${github}/${id}/releases/latest` }, page(id), code(id)];

/** Realtime Chat has two repositories. This GitHub page shows both. */
const chatCode = { name: 'See the code', to: `${github}?tab=repositories&q=realtime-chat` };

export const projects: Project[] = [
  {
    id: 'realtime-chat', name: 'Realtime Chat', kind: 'website', scene: 'chat', what: 'Chat and calls',
    line: 'A complete chat for the browser and the phone.',
    text: 'Groups, direct messages, calls, votes, events and games. Everything appears live, and messages wait when the connection breaks.',
    made: 'React, NestJS, Socket.IO, WebRTC and MongoDB',
    links: live('realtime-chat', 'https://the-realtime-chat.pages.dev', chatCode),
    laptop: 'chat-chat', phones: ['chat-phone-chats'],
  },
  {
    id: 'gymverse', name: 'GymVerse', kind: 'website', scene: 'gym', what: 'A gym website',
    line: 'One website for the members, the trainers and the owner of a gym.',
    text: 'Members follow training programs, trainers write them, and the owner manages the gym from one place. Sign in with one click and look around as each of them.',
    made: 'Angular, Node.js, Express, MongoDB and Three.js',
    links: live('gymverse', 'https://the-gymverse.vercel.app'),
    laptop: 'gymverse-home', phones: ['gymverse-phone-home'],
  },
  {
    id: 'doctorbook', name: 'doctorBook', kind: 'website', what: 'Doctor appointments',
    line: 'Find a doctor, choose a free time, and ask for it.',
    text: 'Patients see which times are free and ask for one. The doctor accepts or rejects it, and a taken time turns red live.',
    made: 'ASP.NET Core, SignalR and SQL Server',
    links: [page('doctorbook'), code('doctorBook.com')],
    laptop: 'doctorbook-home', phones: ['doctorbook-phone'],
  },
  {
    id: 'dotnet', name: 'Mastering .NET', kind: 'website', what: 'Learn .NET',
    line: 'A website for people who learn .NET.',
    text: 'Lessons sorted by topic, example projects, and a plan for the way into the job. New lessons are announced live.',
    made: 'ASP.NET Core, SignalR and SQL Server',
    links: [page('dotnet'), code('Mastering.NET')],
    laptop: 'dotnet-home', phones: ['dotnet-phone'],
  },
  {
    id: 'bakery', name: 'Sweet Dreams Bakery', kind: 'website', what: 'A bakery shop',
    line: 'A small shop for cakes and cookies.',
    text: 'Look through cakes and cookies, search, and fill a cart. The shop can add products and change them.',
    made: 'React and Bootstrap',
    links: [page('bakery'), code('Sweet-Dreams-Bakery')],
    laptop: 'bakery-products', phones: ['bakery-phone'],
  },
  {
    id: 'nearchat', name: 'Nearchat', kind: 'app', scene: 'nearchat', what: 'Chat without internet',
    line: 'Chat and call the people near you, without internet.',
    text: 'Messages travel from phone to phone over Bluetooth and Wi-Fi. Private chats and groups are encrypted, so the phones on the way cannot read them.',
    made: 'Kotlin and Jetpack Compose',
    links: app('nearchat'), phones: ['nearchat-chats', 'nearchat-group', 'nearchat-sos'],
  },
  {
    id: 'relay', name: 'Relay', kind: 'app', scene: 'relay', what: 'Send files',
    line: 'Send files from your phone to a laptop or phone on the same Wi-Fi.',
    text: 'The laptop needs only a browser. Files are encrypted on the way, and after a short break in the connection they go on where they stopped.',
    made: 'React Native and Kotlin',
    links: app('relay'), laptop: 'relay-laptop', phones: ['relay-receiving'],
  },
  {
    id: 'gymdesk', name: 'Gymdesk', kind: 'app', scene: 'gymdesk', what: 'For gym owners',
    line: 'The front desk of a gym, on one phone.',
    text: 'It keeps members, fees and visits, shows who is late, and writes the payment reminders in English or Urdu.',
    made: 'Flutter and SQLite',
    links: app('gymdesk'), phones: ['gymdesk-member', 'gymdesk-reminders', 'gymdesk-analytics'],
  },
  {
    id: 'plania', name: 'Plania', kind: 'app', what: 'A daily planner',
    line: 'Your whole day on one screen.',
    text: 'Tasks, habits, notes, a calendar, expenses and a focus timer in one app. The first screen shows what matters today.',
    made: 'Flutter, SQLite and Kotlin',
    links: app('plania'), phones: ['plania-home', 'plania-calendar', 'plania-tasks'],
  },
  {
    id: 'clocked', name: 'Clocked', kind: 'app', what: 'Screen time',
    line: 'See where your screen time goes, and set your own limits.',
    text: 'See how long you use each app, set a daily limit, and get a reminder when you reach it.',
    made: 'Flutter, SQLite and Kotlin',
    links: app('clocked'), phones: ['clocked-today', 'clocked-limits', 'clocked-insights'],
  },
  {
    id: 'autopilot', name: 'Autopilot', kind: 'app', what: 'Phone automation',
    line: 'Set it once: your phone goes silent at prayer time, and the sound comes back by itself.',
    text: 'Choose a ready recipe or make your own rule. The prayer times are worked out on the phone, without internet.',
    made: 'React Native and Kotlin',
    links: app('autopilot'), phones: ['autopilot-rules', 'autopilot-editor', 'autopilot-activity'],
  },
  {
    id: 'notivault', name: 'Notivault', kind: 'app', what: 'Saved notifications',
    line: 'Somebody deleted a message? If you got its notification, you can still read it.',
    text: 'It keeps a copy of your notifications on the phone. Connect the WhatsApp folder, and it keeps voice notes and photos too.',
    made: 'React Native, SQLite and Kotlin',
    links: app('notivault'), phones: ['notivault-chats', 'notivault-chat', 'notivault-deleted'],
  },
  {
    id: 'scanly', name: 'Scanly', kind: 'app', what: 'Document scanner',
    line: 'A document scanner that finds the total and the dates for you.',
    text: 'Take a photo of a receipt. Scanly suggests a title, the total and the end of the warranty. You check it, and save.',
    made: 'React Native, SQLite and Kotlin',
    links: app('scanly'), phones: ['scanly-library', 'scanly-document', 'scanly-upcoming'],
  },
];

/** The buttons on the project's own page, which does not need a link to itself. */
export const ownLinks = (p: Project) => p.links.filter((l) => l.name !== HOW);

/** The part of the main page that shows this project. */
export const place = (p: Project) => (p.scene ? p.id : `more-${p.kind}s`);

/** The names of its screens in the way scene/poses.ts wants them: the laptop, then three phones. */
export const screensOf = (p: Choice) => [p.laptop ?? '', ...[0, 1, 2].map((i) => p.phones[i] ?? '')].join();
