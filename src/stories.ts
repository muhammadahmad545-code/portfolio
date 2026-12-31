import { chatCode, github, type Choice } from './projects';
import type { Screens } from './scene/poses';

/** One part of a project page. `scene` is a picture in scene/poses.ts, used once on each page. */
export interface Part {
  scene: string;
  screens?: Screens;
  title: string;
  text: string[];
  /** Screens the visitor can choose. */
  choices?: Choice[];
}

export interface Story {
  id: string;
  name: string;
  what: string;
  /** For search results. */
  about: string;
  made: string;
  links: { name: string; to: string }[];
  scene: string;
  screens: Screens;
  before: Part[];
  /** The part to try. Its content is in components/demos. */
  demo: { title: string; text: string };
  after: Part[];
  limits: { scene: string; screens: Screens; list: string[] };
}

const code = (repo: string) => ({ name: 'See the code', to: `${github}/${repo}` });
const get = (repo: string) => ({ name: 'Get the app', to: `${github}/${repo}/releases/latest` });
const web = (id: string, name: string, what: string, text: string, laptop: string, phone: string): Choice => ({ id, name, what, text, laptop, phones: [phone] });
const app = (id: string, name: string, what: string, text: string, ...phones: string[]): Choice => ({ id, name, what, text, phones });

/** All project pages, in the order in which they lead to each other. */
export const stories: Story[] = [
  {
    id: 'realtime-chat',
    name: 'Realtime Chat',
    what: 'A complete chat for the browser and the phone.',
    about: 'How Muhammad Ahmad built Realtime Chat: groups, calls, polls and games, and messages that are never lost and never sent twice.',
    made: 'React, TypeScript, NestJS, Socket.IO, WebRTC and MongoDB',
    links: [{ name: 'Open it live', to: 'https://the-realtime-chat.pages.dev' }, { name: 'See the code', to: chatCode }],
    scene: 'chat',
    screens: ['chat-home', 'chat-phone-chats', '', ''],
    before: [
      {
        scene: 'gym-train',
        screens: ['chat-chat', 'chat-phone-chat', '', ''],
        title: 'The problem',
        text: [
          'A chat looks simple. Then the connection breaks in the middle of a message. Two people take the last place in a group in the same second. Someone reads on the phone, and the laptop still says “unread”.',
          'Most of the work went into moments like these.',
        ],
      },
      {
        scene: 'chat-play',
        screens: ['chat-play', 'chat-phone-chat', '', ''],
        title: 'More than messages',
        text: [
          'Plan a match, vote on the time, tick off who brings the water, and split the bill afterwards. All of it is inside the chat and changes live for everyone.',
          'You can sign up without an email address. A recovery code gets you back in.',
        ],
      },
    ],
    demo: { title: 'Try to lose a message', text: 'Cut the connection, write something, and connect again. Your messages wait, go out in order, and never arrive twice.' },
    after: [
      {
        scene: 'solo',
        screens: ['', 'chat-phone-chats', '', ''],
        title: 'The hard part',
        text: [
          'If the answer from the server gets lost, the app cannot know whether the message arrived. Sending it again could show it twice. Not sending it could lose it.',
          'So the app gives each message its own number before it leaves. When the same number comes a second time, the server keeps only one.',
        ],
      },
      {
        scene: 'chat-calls',
        title: 'Calls',
        text: [
          'The server only introduces the two browsers to each other. Sound and picture then go straight from one to the other.',
          'Only the two devices in a call can take part in it, so nobody else can listen in through the server.',
        ],
      },
      {
        scene: 'websites',
        screens: ['chat-discover', 'chat-phone-chat', '', ''],
        title: 'More screens',
        text: [],
        choices: [
          web('discover', 'Discover', 'Find a group', 'Look through the public groups and join one.', 'chat-discover', 'chat-phone-chat'),
          web('status', 'Status', 'For 24 hours', 'A text or a picture for the people you write with.', 'chat-status', 'chat-phone-chats'),
          web('stickers', 'Stickers', 'Make your own', 'Use the ready ones, or make a sticker from a picture or a drawing.', 'chat-stickers', 'chat-phone-chat'),
          web('direct', 'Direct', 'Two people', 'Send a place, a contact or a shared list to one person.', 'chat-direct', 'chat-phone-chats'),
          web('look', 'Colours', 'Your own look', 'Choose the colour, background, font and text size, and see them at once.', 'chat-appearance', 'chat-phone-chats'),
        ],
      },
    ],
    limits: {
      scene: 'gym-run',
      screens: ['chat-start', 'chat-phone-chats', '', ''],
      list: [
        'Messages are not end-to-end encrypted. Other users cannot read them, but whoever runs the server could.',
        'Calls are for two people. Group calls would need a paid server.',
        'Some mobile and office networks block direct calls. The app then says so.',
      ],
    },
  },
  {
    id: 'gymverse',
    name: 'GymVerse',
    what: 'One website for the members, the trainers and the owner of a gym.',
    about: 'How Muhammad Ahmad built GymVerse: a gym website with training programs, memberships, a page for trainers and an admin dashboard.',
    made: 'Angular, Node.js, Express, MongoDB and Three.js',
    links: [{ name: 'Open it live', to: 'https://the-gymverse.vercel.app' }, code('gymverse')],
    scene: 'gym',
    screens: ['gymverse-home', 'gymverse-phone-home', '', ''],
    before: [
      {
        scene: 'gym-run',
        screens: ['gymverse-programs', 'gymverse-phone-home', '', ''],
        title: 'The problem',
        text: [
          'Three kinds of people use a gym website. A member wants to know what to train today. A trainer wants to write programs. The owner wants to know who has paid.',
          'GymVerse gives each of them their own pages, on the same data.',
        ],
      },
      {
        scene: 'gym-train',
        screens: ['gymverse-workout', 'gymverse-phone-dashboard', '', ''],
        title: 'For members',
        text: ['Follow a program week by week and tick off each session. The rest timer starts by itself after a set, and the dashboard shows what comes next.'],
      },
      {
        scene: 'chat-play',
        screens: ['gymverse-studio', 'gymverse-phone-dashboard', '', ''],
        title: 'For trainers',
        text: ['Write programs, workout plans, diet plans and articles, answer members, and see how many people follow them. The owner approves new trainers first.'],
      },
    ],
    demo: { title: 'Load the bar', text: 'Choose a weight and see which plates go on each side. GymVerse has the same calculator, so nobody has to count at the bar.' },
    after: [
      {
        scene: 'chat-calls',
        screens: ['gymverse-admin', 'gymverse-phone-dashboard', '', ''],
        title: 'The hard part',
        text: [
          'Hiding a button does not protect anything. So the server checks every request again: who you are, what you may do, and whether you have paid. The notes of a paid program stay on the server until then.',
          'Everyone can try the demo as member, trainer or owner with one click. Many people share these accounts, so the server refuses changes that others would see.',
        ],
      },
      {
        scene: 'websites',
        screens: ['gymverse-program', 'gymverse-phone-home', '', ''],
        title: 'More screens',
        text: [],
        choices: [
          web('program', 'A program', 'Eight weeks', 'What the program is about, who wrote it, and every session in it.', 'gymverse-program', 'gymverse-phone-home'),
          web('list', 'All programs', 'Find one', 'Search, and choose by goal, level and price.', 'gymverse-programs', 'gymverse-phone-home'),
          web('studio', 'Trainer', 'Trainer studio', 'A trainer’s own programs, plans, posts and messages.', 'gymverse-studio', 'gymverse-phone-dashboard'),
          web('admin', 'Owner', 'The gym today', 'Members, payments, sign-ups and what needs an answer.', 'gymverse-admin', 'gymverse-phone-dashboard'),
        ],
      },
    ],
    limits: {
      scene: 'chat',
      screens: ['gymverse-plate-calculator', 'gymverse-phone-home', '', ''],
      list: [
        'It is a demo. The gym, its members and its prices are made up.',
        'No card payments. Members choose a plan online and pay at the front desk.',
        'It runs on free plans, so the first visit after a quiet time can take a few seconds.',
      ],
    },
  },
  {
    id: 'nearchat',
    name: 'Nearchat',
    what: 'Chat and call the people near you, without internet.',
    about: 'How Muhammad Ahmad built Nearchat: an Android chat app where messages travel from phone to phone without internet.',
    made: 'Kotlin and Jetpack Compose',
    links: [get('nearchat'), code('nearchat')],
    scene: 'nearchat',
    screens: ['', 'nearchat-chats', 'nearchat-group', 'nearchat-sos'],
    before: [
      {
        scene: 'gymdesk',
        screens: ['', 'nearchat-nearby', 'nearchat-chats', 'nearchat-chat-dark'],
        title: 'The problem',
        text: [
          'In the mountains, at a festival or during a power cut, your phone may have no network. Your friends are still only a few hundred metres away.',
          'Nearchat connects the phones themselves, over Bluetooth and Wi-Fi. No SIM and no router needed.',
        ],
      },
      {
        scene: 'solo',
        screens: ['', 'nearchat-sos', '', ''],
        title: 'A call for help',
        text: ['Hold the red button for three seconds. Everyone your phone can reach gets your name, your note and your position, passed on from phone to phone.'],
      },
    ],
    demo: { title: 'Send a message without internet', text: 'Send it to Sana, who is too far away. Then pull a phone closer, or let Bilal walk over, and see what happens.' },
    after: [
      {
        scene: 'apps',
        screens: ['', 'nearchat-chat', 'nearchat-group', 'nearchat-chats'],
        title: 'Nobody on the way can read it',
        text: [
          'Your message passes through the phones of strangers. It is locked on your phone, and only your friend’s phone can open it.',
          'Scan each other’s code once, and you know that you are really writing to that person.',
        ],
      },
      {
        scene: 'flat',
        screens: ['', 'nearchat-chats', 'nearchat-nearby', 'nearchat-group'],
        title: 'The hard part',
        text: [
          'How do you test a network of many phones without owning them? The part that passes messages on knows nothing about Android. So the tests build whole groups of phones inside the computer.',
          'In them, phones meet late, messages come twice, and someone tries to change a message on the way.',
        ],
      },
    ],
    limits: {
      scene: 'more',
      screens: ['', 'nearchat-nearby', 'nearchat-chat', 'nearchat-sos'],
      list: [
        'One phone reaches about 30 to 100 metres, and less through walls.',
        'Further away, a message needs other Nearchat phones in between. It waits for them for 48 hours.',
        'Voice calls work only between two phones that reach each other directly.',
      ],
    },
  },
  {
    id: 'relay',
    name: 'Relay',
    what: 'Send files from your phone to any laptop or phone nearby.',
    about: 'How Muhammad Ahmad built Relay: an Android app that sends encrypted files to a nearby phone or laptop and continues after a broken connection.',
    made: 'React Native, TypeScript and Kotlin',
    links: [get('relay'), code('relay')],
    scene: 'relay',
    screens: ['relay-laptop', 'relay-receiving', '', ''],
    before: [
      {
        scene: 'chat-calls',
        screens: ['relay-laptop', 'relay-home-dark', '', ''],
        title: 'The problem',
        text: [
          'The phone and the laptop are on the same table. Still, a video often goes up to a server and down again, or is made smaller by a chat app.',
          'Relay sends it straight across the table, in its full size.',
        ],
      },
      {
        scene: 'solo',
        screens: ['', 'relay-receive', '', ''],
        title: 'Nothing to install on the laptop',
        text: ['The phone shows an address. Open it in the laptop’s browser, scan the code on the page with the phone, and drop your files. The page itself comes from the phone.'],
      },
    ],
    demo: { title: 'Break the connection', text: 'A file travels in small pieces. Start sending, cut the connection, and connect again. It goes on with the next piece, not from the start.' },
    after: [
      {
        scene: 'gym-run',
        screens: ['relay-laptop', 'relay-receiving', '', ''],
        title: 'The hard part',
        text: [
          'Browsers turn off their own encryption on pages that come from a phone at home. So Relay brings its own, from a library that experts have checked.',
          'The key never travels openly. The phone locks it so that only this one browser can open it.',
        ],
      },
      {
        scene: 'more',
        screens: ['', 'relay-home-dark', 'relay-receive', 'relay-history'],
        title: 'More screens',
        text: [],
        choices: [
          app('home', 'Home', 'Send or receive', 'Two big buttons, and what you moved this week.', 'relay-home-dark', 'relay-receive', 'relay-history'),
          app('receive', 'Receive', 'Show the code', 'The other phone scans it, and the two are connected.', 'relay-receive', 'relay-receiving', 'relay-home-dark'),
          app('on-the-way', 'On the way', 'Four files', 'How far each file is, and how long it still takes.', 'relay-receiving', 'relay-history', 'relay-receive'),
          app('history', 'History', 'Find it again', 'Search what you received. The list stays on this phone.', 'relay-history', 'relay-home-dark', 'relay-receiving'),
        ],
      },
    ],
    limits: {
      scene: 'flat',
      screens: ['', 'relay-home-dark', 'relay-receiving', 'relay-history'],
      list: [
        'Both devices must be on the same Wi-Fi, or one uses the hotspot of the other.',
        'Use the laptop page only on a network you trust. Between two phones this does not matter.',
        'Whoever sees your code while it is open can connect. Every time you open it, the code is new.',
      ],
    },
  },
  {
    id: 'gymdesk',
    name: 'Gymdesk',
    what: 'The front desk of a gym, on one phone.',
    about: 'How Muhammad Ahmad built Gymdesk: an Android app for gym owners with members, fees, visits and reminders in English and Urdu.',
    made: 'Flutter and SQLite',
    links: [get('gymdesk'), code('gymdesk')],
    scene: 'gymdesk',
    screens: ['', 'gymdesk-home', 'gymdesk-member', 'gymdesk-analytics-dark'],
    before: [
      {
        scene: 'nearchat',
        screens: ['', 'gymdesk-member', 'gymdesk-home', 'gymdesk-reminders'],
        title: 'The problem',
        text: [
          'Who has paid? Who is late? Who stopped coming? A paper register has the answers, but somebody has to look for them.',
          'Gymdesk shows them on the first screen, and works without internet.',
        ],
      },
      {
        scene: 'solo',
        screens: ['', 'gymdesk-reminders', '', ''],
        title: 'Reminders in one list',
        text: ['Everyone who needs a message today is on it. Send the whole list by SMS, or one by one on WhatsApp, in English, Roman Urdu or Urdu.'],
      },
    ],
    demo: { title: 'When is the next fee due?', text: 'Choose the day a member joined and how long they took a break. The dates and the message below follow the rules of the app.' },
    after: [
      {
        scene: 'apps',
        screens: ['', 'gymdesk-member', 'gymdesk-home', 'gymdesk-analytics-dark'],
        title: 'The hard part',
        text: [
          'A month is not 30 days. Someone who joined on 31 January pays on 28 February, and on 31 March again. Whoever counts 30 days is wrong after the first month.',
          'Taking back a payment must also bring back the exact old date. Tests check all of these cases.',
        ],
      },
      {
        scene: 'flat',
        screens: ['', 'gymdesk-home', 'gymdesk-analytics-dark', 'gymdesk-member'],
        title: 'Safe on one phone',
        text: ['All data stays on the owner’s phone. A backup is one locked file with a password. Before it replaces anything, the app checks that the file is complete.'],
      },
    ],
    limits: {
      scene: 'more',
      screens: ['', 'gymdesk-home', 'gymdesk-reminders', 'gymdesk-member'],
      list: [
        'WhatsApp lets no app send by itself. The message is ready, and you press Send.',
        'SMS go out from your own SIM, so your normal price applies.',
        'It runs on one phone. Two phones do not share the same data.',
      ],
    },
  },
];
