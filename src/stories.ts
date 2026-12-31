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
  /** The part to try, if there is one. Its content is in components/demos. */
  demo?: { title: string; text: string };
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
  {
    id: 'autopilot',
    name: 'Autopilot',
    what: 'Your phone goes silent at prayer time, and the sound comes back by itself.',
    about: 'How Muhammad Ahmad built Autopilot: an Android app that runs your own rules, with prayer times calculated on the phone.',
    made: 'React Native, TypeScript and Kotlin',
    links: [get('autopilot'), code('autopilot')],
    scene: 'gymdesk',
    screens: ['', 'autopilot-rules', 'autopilot-editor', 'autopilot-rules-dark'],
    before: [
      {
        scene: 'nearchat',
        screens: ['', 'autopilot-activity', 'autopilot-rules', 'autopilot-editor'],
        title: 'The problem',
        text: [
          'You put the phone on silent for the prayer, and forget to turn the sound back on. Then you miss the calls of the whole afternoon.',
          'Autopilot does both for you. It can also act when you plug in the charger, connect headphones or reach the office Wi-Fi.',
        ],
      },
      {
        scene: 'solo',
        screens: ['', 'autopilot-editor', '', ''],
        title: 'You make the rules',
        text: ['Choose when something should happen and what the phone should do. Start from a ready recipe, change it, and press “Test now” to see it work.'],
      },
    ],
    demo: { title: 'Let a day go by', text: 'Move the time, or let the day run by itself. Change the date, and the prayer times move with the sun.' },
    after: [
      {
        scene: 'apps',
        screens: ['', 'autopilot-rules', 'autopilot-activity', 'autopilot-rules-dark'],
        title: 'The hard part',
        text: [
          'Android stops apps to save battery. So the rules do not run inside the app. A small part of the phone’s own clock wakes them, also after a restart.',
          'If a rule runs late, the app says how late. If the phone was off, it says that the rule was missed.',
        ],
      },
      {
        scene: 'flat',
        screens: ['', 'autopilot-activity', 'autopilot-rules-dark', 'autopilot-editor'],
        title: 'It respects your hands',
        text: ['A rule makes the phone silent for 30 minutes, and in between you switch to vibrate yourself. Then your choice stays, and Autopilot does not change it back.'],
      },
    ],
    limits: {
      scene: 'more',
      screens: ['', 'autopilot-rules', 'autopilot-activity', 'autopilot-editor'],
      list: [
        'Android lets no app turn Wi-Fi, Bluetooth or mobile data on or off.',
        'Some phones stop apps in the background. Autopilot then needs your permission to keep running.',
        'Your mosque may use slightly different times. You can move each rule earlier or later.',
      ],
    },
  },
  {
    id: 'notivault',
    name: 'Notivault',
    what: 'Somebody deleted a message. You can still read it.',
    about: 'How Muhammad Ahmad built Notivault: an Android app that keeps the messages, voice notes and photos that others delete.',
    made: 'React Native, TypeScript and Kotlin',
    links: [get('notivault'), code('notivault')],
    scene: 'nearchat',
    screens: ['', 'notivault-chats', 'notivault-chat', 'notivault-deleted'],
    before: [
      {
        scene: 'gymdesk',
        screens: ['', 'notivault-chat', 'notivault-chats', 'notivault-apps'],
        title: 'The problem',
        text: [
          '“This message was deleted.” What did it say? Was it important?',
          'When a message arrives, your phone shows a notification. Notivault keeps a copy of it on your phone, so the words are still there afterwards.',
        ],
      },
      {
        scene: 'solo',
        screens: ['', 'notivault-deleted', '', ''],
        title: 'Voice notes too',
        text: ['WhatsApp saves voice notes and photos in a folder. With your permission, Notivault copies them within seconds, and you can play them after the sender has deleted them.'],
      },
    ],
    demo: { title: 'Take a message back', text: 'You are Sara. Write a message, then delete it or change it. On the right is the phone of the person who gets it.' },
    after: [
      {
        scene: 'apps',
        screens: ['', 'notivault-chat', 'notivault-deleted', 'notivault-chats'],
        title: 'The hard part',
        text: [
          'No app says “Sara deleted message 3”. The notification only changes a little, or one line is missing from it.',
          'So Notivault compares each new list with the last one, and works out which message was deleted, which one was changed, and which one you simply read.',
        ],
      },
      {
        scene: 'flat',
        screens: ['', 'notivault-apps', 'notivault-chats', 'notivault-deleted'],
        title: 'Your choice, on your phone',
        text: ['You choose which apps are saved. Nothing is uploaded, and a fingerprint can lock the app. Other people deleted these messages for a reason, so please keep them to yourself.'],
      },
    ],
    limits: {
      scene: 'more',
      screens: ['', 'notivault-chats', 'notivault-apps', 'notivault-chat'],
      list: [
        'It cannot bring back anything from before you installed it.',
        'No notification, no copy. That is the case for a muted chat, or a chat that is open on your screen.',
        'It does not save photos that can be viewed only once. They are private on purpose.',
      ],
    },
  },
  {
    id: 'scanly',
    name: 'Scanly',
    what: 'A document scanner that understands what it reads.',
    about: 'How Muhammad Ahmad built Scanly: an Android app that scans papers and finds the total, the due date and the warranty by itself.',
    made: 'React Native, TypeScript and Kotlin',
    links: [get('scanly'), code('scanly')],
    scene: 'gymdesk',
    screens: ['', 'scanly-library', 'scanly-document', 'scanly-library-dark'],
    before: [
      {
        scene: 'nearchat',
        screens: ['', 'scanly-document', 'scanly-library', 'scanly-upcoming'],
        title: 'The problem',
        text: [
          'The washing machine breaks. It has a warranty, but where is the receipt, and is it still valid?',
          'Take one photo on the day you buy it. Scanly reads the shop, the price and the dates, and finds the paper again when you need it.',
        ],
      },
      {
        scene: 'solo',
        screens: ['', 'scanly-upcoming', '', ''],
        title: 'It reminds you in time',
        text: ['Bills, licences and warranties stand in one list, the soonest first. You get a reminder before the day, and again on the day.'],
      },
    ],
    demo: { title: 'What does the paper say?', text: 'Choose a paper and change anything on it: a date, a price, the warranty. The app’s own code reads it again at once.' },
    after: [
      {
        scene: 'apps',
        screens: ['', 'scanly-document', 'scanly-library-dark', 'scanly-upcoming'],
        title: 'The hard part',
        text: [
          'A receipt has many numbers. Which one is the total, and which one only the subtotal? Which date is the due date, and which one is a birthday?',
          'Scanly looks at the words beside each number. You see the result first and can correct it before you save.',
        ],
      },
      {
        scene: 'flat',
        screens: ['', 'scanly-library-dark', 'scanly-document', 'scanly-library'],
        title: 'Locked on your phone',
        text: ['Reading the text works without internet. Every page is locked with a key that never leaves the phone. The previews are deleted when you leave the app.'],
      },
    ],
    limits: {
      scene: 'more',
      screens: ['', 'scanly-library', 'scanly-upcoming', 'scanly-document'],
      list: [
        'It reads Latin letters. A paper in Urdu is kept as a picture, but its text is not read.',
        'Handwriting and faded receipts can be read wrongly, so look at the result before you save.',
        'If the phone is lost, only a backup file brings your papers back.',
      ],
    },
  },
  {
    id: 'clocked',
    name: 'Clocked',
    what: 'See where your screen time goes, and set your own limits.',
    about: 'How Muhammad Ahmad built Clocked: an Android app that measures screen time and reminds you when an app reaches its limit.',
    made: 'Flutter and Kotlin',
    links: [get('clocked'), code('clocked')],
    scene: 'nearchat',
    screens: ['', 'clocked-today', 'clocked-limits', 'clocked-insights'],
    before: [
      {
        scene: 'gymdesk',
        screens: ['', 'clocked-insights', 'clocked-today', 'clocked-today-dark'],
        title: 'The problem',
        text: [
          '“Only five minutes” becomes an hour, and nobody notices. Android forgets the details after about a week.',
          'Clocked keeps the history for as long as you want. It shows each day, each app and every single time you opened it.',
        ],
      },
      {
        scene: 'solo',
        screens: ['', 'clocked-limits', '', ''],
        title: 'A limit you choose',
        text: ['Give an app 45 minutes a day, and more at the weekend. You hear from Clocked five minutes before the end, and at the end. It never blocks anything. You decide.'],
      },
    ],
    demo: { title: 'Use the phone for an hour', text: 'Open an app, change to another one, or lock the phone. Each second is one minute. Can you stay under the limit for Clips?' },
    after: [
      {
        scene: 'apps',
        screens: ['', 'clocked-today', 'clocked-insights', 'clocked-limits'],
        title: 'The hard part',
        text: [
          'Android does not say “Clips, 12 minutes”. It gives a long list of small events, and some are missing. Clocked builds the times from it again.',
          'The app and the reminder are written in two languages. Both pass the same tests, so the reminder comes at exactly the time that you see in the app.',
        ],
      },
      {
        scene: 'flat',
        screens: ['', 'clocked-today-dark', 'clocked-insights', 'clocked-today'],
        title: 'On time',
        text: ['A normal background job on Android can be an hour late. While a limit is on, Clocked works out the exact moment when the open app reaches it, and looks again then.'],
      },
    ],
    limits: {
      scene: 'more',
      screens: ['', 'clocked-today', 'clocked-limits', 'clocked-insights'],
      list: [
        'It does not block apps. It only reminds you.',
        'Open it at least once a week. Older days are gone from Android by then.',
        'If a battery saver stops Clocked, the reminders can come late.',
      ],
    },
  },
  {
    id: 'plania',
    name: 'Plania',
    what: 'Your whole day on one screen.',
    about: 'How Muhammad Ahmad built Plania: an Android planner with tasks, habits, notes, a calendar, expenses and a focus timer.',
    made: 'Flutter and SQLite',
    links: [get('plania'), code('plania')],
    scene: 'gymdesk',
    screens: ['', 'plania-home', 'plania-calendar', 'plania-tasks-dark'],
    before: [
      {
        scene: 'nearchat',
        screens: ['', 'plania-calendar', 'plania-home', 'plania-expenses'],
        title: 'The problem',
        text: [
          'One app for tasks, one for habits, one for notes and one for money. None of them knows about the others.',
          'Plania puts them together. The first screen shows what matters today, and one search looks through everything.',
        ],
      },
      {
        scene: 'solo',
        screens: ['', 'plania-expenses', '', ''],
        title: 'Where the money went',
        text: ['Write down what you spend, give each category a budget, and see how much is left. The rent and other regular payments are added by themselves.'],
      },
    ],
    demo: { title: 'Finish it late', text: 'Choose a task that repeats, then choose the day on which you finish it. Which round comes next?' },
    after: [
      {
        scene: 'apps',
        screens: ['', 'plania-tasks-dark', 'plania-calendar', 'plania-home'],
        title: 'The hard part',
        text: [
          'If you forget a daily task for a week, you do not want seven old tasks waiting for you. Plania skips the rounds that are over.',
          'The rent on the 31st goes to 28 February, and then back to 31 March. Not to 28 March.',
        ],
      },
      {
        scene: 'flat',
        screens: ['', 'plania-home', 'plania-expenses', 'plania-calendar'],
        title: 'Without opening the app',
        text: ['Tick off a task in the notification, or move its reminder to later. Today’s list is also on the home screen, and a new task is one tap away.'],
      },
    ],
    limits: {
      scene: 'more',
      screens: ['', 'plania-home', 'plania-calendar', 'plania-tasks-dark'],
      list: [
        'It runs on one phone. There is no account, so nothing moves to other devices by itself.',
        'Regular payments are added when you open the app, not while it is closed.',
        'Nobody can open a locked backup without its password, not even me.',
      ],
    },
  },
  {
    id: 'doctorbook',
    name: 'doctorBook',
    what: 'Find a doctor, choose a free time, and book it.',
    about: 'How Muhammad Ahmad built doctorBook: a website where patients book doctors, and doctors accept or reject each request.',
    made: 'ASP.NET Core, SignalR and SQL Server',
    links: [code('doctorBook.com')],
    scene: 'chat',
    screens: ['doctorbook-home', 'doctorbook-phone', '', ''],
    before: [
      {
        scene: 'gym-train',
        screens: ['doctorbook-doctors', 'doctorbook-doctors-phone', '', ''],
        title: 'The problem',
        text: [
          'To see a doctor, you call, you wait, and then you hear that the time is taken.',
          'On doctorBook you look for a dentist, a heart doctor, a nerve doctor or an eye doctor, and see which times are still free.',
        ],
      },
      {
        scene: 'chat-play',
        screens: ['doctorbook-profile', 'doctorbook-phone', '', ''],
        title: 'Three kinds of people',
        text: [
          'Patients ask for a time and can cancel it. Doctors accept or reject each request. The admin adds doctors and keeps their details up to date.',
          'Each of them can open only their own pages.',
        ],
      },
      {
        scene: 'chat-calls',
        screens: ['doctorbook-times', 'doctorbook-times-phone', '', ''],
        title: 'The interesting part',
        text: [
          'Two patients look at the same free time. The doctor accepts one of them, and at that moment the time is marked as taken on the other patient’s screen, without loading the page again.',
          'Each doctor has their own hours and their own length of a visit. The website cuts the day into times that fit.',
        ],
      },
    ],
    after: [],
    limits: {
      scene: 'gym-run',
      screens: ['doctorbook-home', 'doctorbook-phone', '', ''],
      list: [
        'It is an older project, and it is not online. The code is on GitHub.',
        'The doctors in these pictures are made up.',
        'You cannot pay on the website. The price is only shown.',
      ],
    },
  },
  {
    id: 'dotnet',
    name: 'Mastering .NET',
    what: 'A website for people who learn .NET.',
    about: 'How Muhammad Ahmad built Mastering .NET: a learning website with topics, lessons and example projects.',
    made: 'ASP.NET Core, SignalR and SQL Server',
    links: [code('Mastering.NET')],
    scene: 'gym',
    screens: ['dotnet-home', 'dotnet-phone', '', ''],
    before: [
      {
        scene: 'gym-train',
        screens: ['dotnet-lesson', 'dotnet-phone', '', ''],
        title: 'The problem',
        text: [
          'Somebody who starts with .NET finds a thousand pages and no order in them.',
          'Here each topic is a list of short lessons. You read one, choose the next, and the page stays where it is.',
        ],
      },
      {
        scene: 'chat-play',
        screens: ['dotnet-home', 'dotnet-phone', '', ''],
        title: 'More than lessons',
        text: ['There are example projects with pictures and a description, a search for topics and projects, and a page about jobs that need .NET.'],
      },
      {
        scene: 'chat-calls',
        screens: ['dotnet-lesson', 'dotnet-phone', '', ''],
        title: 'The interesting part',
        text: [
          'The admin writes a lesson on the website itself. When it is saved, everyone who has the site open gets a message at once, with the name of the topic and the new lesson.',
          'No new version is needed for new content.',
        ],
      },
    ],
    after: [],
    limits: {
      scene: 'gym-run',
      screens: ['dotnet-home', 'dotnet-phone', '', ''],
      list: [
        'It is an older project, and it is not online now. The code is on GitHub.',
        'The lessons in these pictures are examples.',
        'It does not remember which lessons you have already read.',
      ],
    },
  },
  {
    id: 'bakery',
    name: 'Sweet Dreams Bakery',
    what: 'A small shop for cakes and cookies.',
    about: 'How Muhammad Ahmad built Sweet Dreams Bakery: a shop website in React with search, categories and a cart.',
    made: 'React and Bootstrap',
    links: [code('Sweet-Dreams-Bakery')],
    scene: 'websites',
    screens: ['bakery-home', 'bakery-phone', '', ''],
    before: [
      {
        scene: 'gym-train',
        screens: ['bakery-products', 'bakery-phone', '', ''],
        title: 'Find something sweet',
        text: ['Choose cakes, pastries or cookies, or type a name. The list changes with every letter. You can also see only what is available today.'],
      },
      {
        scene: 'chat-play',
        screens: ['bakery-cart', 'bakery-cart-phone', '', ''],
        title: 'Fill the cart',
        text: ['The number on the cart changes at once, and the total too. Close the website and come back within a week: your cart is still full.'],
      },
      {
        scene: 'chat-calls',
        screens: ['bakery-product', 'bakery-phone', '', ''],
        title: 'For the shop',
        text: ['Add a new cake, change its price, or mark it as out of stock. Nobody can put something in the cart that is not available.'],
      },
    ],
    after: [],
    limits: {
      scene: 'gym-run',
      screens: ['bakery-home', 'bakery-cart-phone', '', ''],
      list: [
        'It is an older project, and it is not online. The bakery is made up.',
        'There is no payment. The shopping ends at the cart.',
        'There is no login for the shop pages, so it is not ready for a real shop.',
      ],
    },
  },
];
