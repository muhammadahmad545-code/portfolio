import type { Choice } from './projects';
import type { Screens } from './scene/poses';

/** Name and explanation. */
type Pair = [name: string, text: string];

/**
 * What the page of a project says. Every page has the same parts in the same order, and all are needed.
 * Names, buttons and the order of the pages come from `projects.ts`.
 */
export interface Story {
  /** For search results. */
  about: string;
  problem: string[];
  /** Who it is for, and what they do with it. */
  people: Pair[];
  /** Everything it does, sorted. */
  features: [group: string, items: string[]][];
  /** Screens the visitor can choose. */
  screens: Choice[];
  /** The part to try. Its content is in components/demos. */
  demo: { title: string; text: string };
  hard: string[];
  /** What it is built with. Every page uses the same names on the left where it can. */
  tech: Pair[];
  /** Facts that help before using it, said in a friendly way. */
  good: string[];
  /** Devices in the pictures of these four parts. */
  pictures: { problem: Screens; people: Screens; hard: Screens; good: Screens };
}

const web = (id: string, name: string, what: string, text: string, laptop: string, phone: string): Choice => ({ id, name, what, text, laptop, phones: [phone] });
const app = (id: string, name: string, what: string, text: string, ...phones: string[]): Choice => ({ id, name, what, text, phones });
const both = (laptop: string, phone: string): Screens => [laptop, phone, '', ''];
const three = (front: string, second: string, third: string): Screens => ['', front, second, third];
const one = (screen: string): Screens => ['', screen, '', ''];

/** The same for all Android apps. */
const NO_SERVER: Pair = ['Server', 'None is needed. Everything runs on the phone.'];
const APP_TESTS: Pair = ['Tests', 'Unit tests, and a test that uses the finished app on an Android emulator. GitHub Actions runs them after every change.'];
const UPDATES = 'New versions are offered inside the app';
const LOOK = 'Light and dark, with your own colour, font and text size';

export const stories: Record<string, Story> = {
  'realtime-chat': {
    about: 'How Muhammad Ahmad built Realtime Chat: groups, calls, polls and games, and messages that are never lost and never sent twice.',
    problem: [
      'A chat looks simple. Then the connection breaks in the middle of a message. Two people take the last place in a group in the same second. Someone reads on the phone, and the laptop still says “unread”.',
      'Most of the work went into moments like these.',
    ],
    people: [
      ['Friends and families', 'write, call, plan a dinner and split the bill.'],
      ['Teams and clubs', 'run a group with admins, votes, events and lists.'],
      ['The owner of the website', 'answers reports and keeps the place friendly.'],
    ],
    features: [
      ['Messages', ['Text, pictures, documents, stickers and voice messages', 'Answers, reactions, editing, deleting and pins', 'Forward, star, send later, and be reminded again', 'Messages that disappear, and pictures that open only once', 'One search for all chats']],
      ['Together', ['Votes with up to ten answers', 'Events with reminders and a calendar link', 'Checklists that everyone ticks off', 'Tic-tac-toe and four in a row', 'Split a bill and see who still has to pay']],
      ['Groups', ['Public groups, or private ones by invitation', 'Invite by name, link or QR code', 'Owner, admins and members, each with their own rights', 'Mute, remove or ban people, and handle reports', 'Groups in which only admins write']],
      ['Calls and status', ['Voice and video calls', 'Show your screen during a call', 'Missed calls in the chat, with a button to call back', 'A status text or picture for 24 hours']],
      ['Your account', ['No email address needed: a recovery code gets you back in', 'Two-step sign-in with an authenticator app', 'See where you are signed in, and sign out other devices', 'Choose who sees when you are online and what you have read', 'Block people, or delete your account']],
      ['Your way', ['Light, dark or black, with your own colours, backgrounds and fonts', 'Notifications also while the website is closed, and quiet hours', 'Favourites, archive and your own lists', 'Can be installed like an app', 'Works with the keyboard, and with fingers on a phone']],
    ],
    screens: [
      web('groups', 'Group', 'Everything in one place', 'Messages, an event, a checklist and the people in the group.', 'chat-chat', 'chat-phone-chat'),
      web('play', 'Play', 'Play and split a bill', 'Four in a row runs inside the chat, and the server checks every move.', 'chat-play', 'chat-phone-chats'),
      web('call', 'Call', 'Voice and video', 'Sound and picture go straight from one browser to the other.', 'chat-chat-dark', 'chat-phone-call'),
      web('discover', 'Discover', 'Find a group', 'Look through the public groups and join one.', 'chat-discover', 'chat-phone-chat'),
      web('status', 'Status', 'For 24 hours', 'A text or a picture for the people you write with.', 'chat-status', 'chat-phone-chats'),
      web('stickers', 'Stickers', 'Make your own', 'Use the ready ones, or make a sticker from a picture or a drawing.', 'chat-stickers', 'chat-phone-chat'),
      web('look', 'Colours', 'Your own look', 'Choose the colour, background, font and text size, and see them at once.', 'chat-appearance', 'chat-phone-chats'),
    ],
    demo: { title: 'send while offline', text: 'Cut the connection, write something, and connect again. Your messages wait, go out in order, and never arrive twice.' },
    hard: [
      'If the answer from the server gets lost, the app cannot know whether the message arrived. Sending it again could show it twice. Not sending it could lose it.',
      'So the app gives each message its own number before it leaves. When the same number comes a second time, the server keeps only one.',
    ],
    tech: [
      ['Website', 'React, TypeScript, Tailwind CSS and Vite'],
      ['Server', 'NestJS, Node.js and TypeScript'],
      ['Data', 'MongoDB with Mongoose'],
      ['Live parts', 'Socket.IO for messages, WebRTC for calls, Web Push for notifications'],
      ['Safety', 'bcrypt, JWT, two-step sign-in (TOTP), Helmet and rate limits'],
      ['Tests', 'Jest, Vitest and Playwright. More than 700 tests must pass before a new version goes online.'],
    ],
    good: [
      'Your messages travel encrypted. As on most websites, the server stores them, so that you find them on every device.',
      'Calls connect two people. In a group, send a voice message.',
      'Works best on home Wi-Fi. If a network blocks a call, the app tells you at once.',
    ],
    pictures: { problem: both('chat-home', 'chat-phone-chat'), people: both('chat-direct', 'chat-phone-chats'), hard: both('chat-chat', 'chat-phone-chats'), good: both('chat-start', 'chat-phone-chats') },
  },

  gymverse: {
    about: 'How Muhammad Ahmad built GymVerse: a gym website with training programs, memberships, a page for trainers and an admin dashboard.',
    problem: [
      'Three kinds of people use a gym website. A member wants to know what to train today. A trainer wants to write programs. The owner wants to know who has paid.',
      'GymVerse gives each of them their own pages, on the same data.',
    ],
    people: [
      ['Members', 'follow a program week by week, save plans and write to their trainer.'],
      ['Trainers', 'write programs, plans and articles, and answer their members.'],
      ['The owner', 'sees payments and members, and approves new trainers.'],
      ['Visitors', 'look around, compare prices and use the plate calculator.'],
    ],
    features: [
      ['For visitors', ['Programs, trainers, workout and diet plans, blog and gallery', 'Search and filters on every list', 'Plate calculator with warm-up sets', 'Shows whether the gym is open right now', 'Contact form and newsletter']],
      ['For members', ['Tick off each session and see what comes next', 'Rest timer that starts by itself after a set', 'Save plans, programs and trainers', 'Write to trainers, review programs, comment on articles', 'Invite friends and get free days']],
      ['Memberships', ['Choose a plan online and pay at the front desk', 'See payments, the end date and a reminder before it', 'Paid programs open after the payment']],
      ['For trainers', ['Apply online, and start after approval', 'Write programs, exercise plans and diet plans', 'Write articles, and add photos and videos', 'See how many members follow each program']],
      ['For the owner', ['An overview with members, income and sign-ups', 'Front desk: who has to pay, and whose plan ends soon', 'Approve trainers, articles and photos', 'Answer messages and send the newsletter', 'Change opening hours and gym details without a programmer']],
      ['Everywhere', ['Confirm the email address, and reset a password by email', 'Search from any page with Ctrl+K', 'A 3D dumbbell that follows the mouse', 'Less movement for people who prefer it']],
    ],
    screens: [
      web('program', 'A program', 'Eight weeks', 'What the program is about, who wrote it, and every session in it.', 'gymverse-program', 'gymverse-phone-home'),
      web('list', 'All programs', 'Find one', 'Search, and choose by goal, level and price.', 'gymverse-programs', 'gymverse-phone-home'),
      web('workout', 'Workout', 'During the training', 'Tick off each set, and the rest timer starts by itself.', 'gymverse-workout', 'gymverse-phone-dashboard'),
      web('studio', 'Trainer', 'Trainer studio', 'A trainer’s own programs, plans, posts and messages.', 'gymverse-studio', 'gymverse-phone-dashboard'),
      web('admin', 'Owner', 'The gym today', 'Members, payments, sign-ups and what needs an answer.', 'gymverse-admin', 'gymverse-phone-dashboard'),
    ],
    demo: { title: 'load the bar', text: 'Choose a weight and see which plates go on each side. GymVerse has the same calculator, so nobody has to count at the bar.' },
    hard: [
      'Hiding a button does not protect anything. So the server checks every request again: who you are, what you may do, and whether you have paid.',
      'Everyone can try the demo as member, trainer or owner with one click. Many people share these accounts, so the server refuses changes that others would see.',
    ],
    tech: [
      ['Website', 'Angular, TypeScript and Tailwind CSS'],
      ['Server', 'Node.js and Express'],
      ['Data', 'MongoDB with Mongoose'],
      ['Special parts', 'Three.js for the 3D dumbbell, Chart.js for the charts'],
      ['Safety', 'bcrypt, JWT, Helmet, rate limits and a check of every input'],
      ['Tests', 'Jest, Supertest and Playwright. More than 140 tests run after every change.'],
    ],
    good: [
      'You can try everything. The gym, its members and its prices are made up for the demo.',
      'Members choose a plan online and pay at the front desk, so no card number is ever stored.',
      'After a quiet time, the first page can take a few seconds. Then it is fast.',
    ],
    pictures: { problem: both('gymverse-programs', 'gymverse-phone-home'), people: both('gymverse-studio', 'gymverse-phone-dashboard'), hard: both('gymverse-admin', 'gymverse-phone-dashboard'), good: both('gymverse-plate-calculator', 'gymverse-phone-home') },
  },

  doctorbook: {
    about: 'How Muhammad Ahmad built doctorBook: a website where patients book doctors, and doctors accept or reject each request.',
    problem: [
      'To see a doctor, you call, you wait, and then you hear that the time is taken.',
      'On doctorBook you look for a dentist, a heart doctor, a nerve doctor or an eye doctor, and see which times are still free.',
    ],
    people: [
      ['Patients', 'find a doctor, ask for a time, and can cancel it.'],
      ['Doctors', 'accept or reject each request and see their appointments.'],
      ['The admin', 'adds doctors and keeps their details up to date.'],
    ],
    features: [
      ['For patients', ['Doctors sorted by speciality', 'Qualification, experience and price of each doctor', 'Free and taken times for any day', 'Ask for a time, and cancel it', 'A list of your own appointments']],
      ['For doctors', ['Accept or reject each request', 'All appointments in one list', 'Your own profile with a picture']],
      ['For the admin', ['Add, change and delete doctors', 'Set hours, price and length of a visit', 'Look up the appointments of a day', 'See all users']],
      ['Everywhere', ['A time that is taken turns red at once, for everyone', 'Each person can open only their own pages', 'Accounts with sign-in', 'Works on a phone', 'Doctors, appointments and accounts also as an API for other apps']],
    ],
    screens: [
      web('times', 'Times', 'Free or taken', 'Purple times are free, red ones are taken.', 'doctorbook-times', 'doctorbook-times-phone'),
      web('doctors', 'Doctors', 'Find a doctor', 'Doctors of one speciality, with their price.', 'doctorbook-doctors', 'doctorbook-doctors-phone'),
      web('profile', 'Profile', 'One doctor', 'Qualification, hours, price and address.', 'doctorbook-profile', 'doctorbook-phone'),
      web('home', 'Home', 'The first page', 'What the website does, and where to start.', 'doctorbook-home', 'doctorbook-phone'),
    ],
    demo: { title: 'book the same time', text: 'Sara and Ali look at the same doctor. Let one of them ask for a time, and accept it as the doctor. Watch the other screen.' },
    hard: [
      'Two patients look at the same free time. The doctor accepts one of them, and at that moment the time turns red on the other patient’s screen, without loading the page again.',
      'Each doctor has their own hours and their own length of a visit. The website cuts the day into times that fit.',
    ],
    tech: [
      ['Website', 'ASP.NET Core MVC, C#, JavaScript and Bootstrap'],
      ['Server', 'ASP.NET Core, with a separate Web API'],
      ['Data', 'SQL Server with Dapper'],
      ['Live parts', 'SignalR, for times that change at once'],
      ['Safety', 'ASP.NET Core Identity, roles, and JWT for the API'],
    ],
    good: [
      'This is one of my earlier projects. The complete code is on GitHub.',
      'The doctors in these pictures are made up.',
      'You see the price before you book, and pay at the doctor.',
    ],
    pictures: { problem: both('doctorbook-doctors', 'doctorbook-doctors-phone'), people: both('doctorbook-profile', 'doctorbook-phone'), hard: both('doctorbook-times', 'doctorbook-times-phone'), good: both('doctorbook-home', 'doctorbook-phone') },
  },

  dotnet: {
    about: 'How Muhammad Ahmad built Mastering .NET: a learning website with topics, lessons and example projects.',
    problem: [
      'Somebody who starts with .NET finds a thousand pages and no order in them.',
      'Here each topic is a list of short lessons. You read one, choose the next, and the page stays where it is.',
    ],
    people: [
      ['Beginners', 'start with the first topic and read lesson by lesson.'],
      ['Developers', 'look something up, or see how an example project is made.'],
      ['The admin', 'writes lessons and adds projects on the website itself.'],
    ],
    features: [
      ['Learn', ['Topics with a list of lessons', 'A search that answers while you type', 'The next lesson opens without loading the page again']],
      ['Example projects', ['.NET and Blazor projects, with pictures and a description', 'A search for each kind']],
      ['The way into the job', ['What to learn first, next and later', 'A list of useful certificates']],
      ['For the admin', ['Write, add and delete topics and lessons', 'Add projects with several pictures', 'Read the messages of visitors']],
      ['Everywhere', ['A live message to everyone when a lesson is new', 'A form to write to the admin', 'Accounts with sign-in', 'Works on a phone']],
    ],
    screens: [
      web('lesson', 'Lesson', 'Read and go on', 'The lessons of the topic are on the left, the text is on the right.', 'dotnet-lesson', 'dotnet-phone'),
      web('home', 'Home', 'The first page', 'What the website offers, and where to start.', 'dotnet-home', 'dotnet-phone'),
    ],
    demo: { title: 'publish a lesson', text: 'You are the admin. Write a lesson and publish it. Two people have the website open, and both hear about it at once.' },
    hard: [
      'The admin writes a lesson on the website itself. When it is saved, everyone who has the site open gets a message at once, with the name of the topic and the new lesson.',
      'No new version of the website is needed for new content.',
    ],
    tech: [
      ['Website', 'ASP.NET Core MVC, C#, JavaScript and Bootstrap'],
      ['Server', 'ASP.NET Core'],
      ['Data', 'SQL Server with Dapper and Entity Framework Core'],
      ['Live parts', 'SignalR, for the message about a new lesson'],
      ['Safety', 'ASP.NET Core Identity, and pages that only the admin can open'],
    ],
    good: [
      'This is one of my earlier projects. The complete code is on GitHub.',
      'The lessons in these pictures are examples.',
      'You can read every lesson without an account.',
    ],
    pictures: { problem: both('dotnet-lesson', 'dotnet-phone'), people: both('dotnet-home', 'dotnet-phone'), hard: both('dotnet-lesson', 'dotnet-phone'), good: both('dotnet-home', 'dotnet-phone') },
  },

  bakery: {
    about: 'How Muhammad Ahmad built Sweet Dreams Bakery: a shop website in React with search, categories and a cart.',
    problem: [
      'You want a chocolate cake for tonight. You do not want to read a long list, and you do not want to choose something that is sold out.',
      'Here you find it in a few seconds, and see at once whether you can have it.',
    ],
    people: [
      ['Customers', 'look for something sweet and fill the cart.'],
      ['The shop', 'adds new cakes, changes prices and marks what is sold out.'],
    ],
    features: [
      ['Find', ['Cakes, pastries and cookies', 'A search that changes the list with every letter', 'Show only what is available', 'A page for each product, with its ingredients']],
      ['The cart', ['The number on the cart changes at once', 'The total is always right', 'Take something out again', 'Your cart waits for you when you come back']],
      ['For the shop', ['Add, change and delete products', 'Price, picture, ingredients and stock', 'Sold out? Nobody can put it in the cart']],
      ['Everywhere', ['Changes page without loading everything again', 'About and contact pages', 'Works on a phone']],
    ],
    screens: [
      web('products', 'Products', 'Everything sweet', 'Choose a kind, or type a name.', 'bakery-products', 'bakery-phone'),
      web('product', 'One cake', 'What is in it', 'The picture, the price and the ingredients.', 'bakery-product', 'bakery-phone'),
      web('cart', 'Cart', 'Ready to buy', 'Everything you chose, with the total.', 'bakery-cart', 'bakery-cart-phone'),
      web('home', 'Home', 'The first page', 'A warm welcome, and the way to the products.', 'bakery-home', 'bakery-phone'),
    ],
    demo: { title: 'fill the cart', text: 'Search, choose a kind, and put something in the cart. Mark a product as sold out, and see what changes for the customer.' },
    hard: [
      'The number on the cart is at the top of the page, and the button is somewhere further down. Both must always say the same.',
      'So the cart is kept in one place in the browser. Whoever changes it tells all other parts, and each part reads it again.',
    ],
    tech: [
      ['Website', 'React, React Router, JavaScript and Bootstrap'],
      ['Server', 'JSON Server, a small ready-made one for practice'],
      ['Data', 'A JSON file for the products, a cookie for the cart'],
    ],
    good: [
      'This is one of my earlier projects, made to learn React. The complete code is on GitHub.',
      'The bakery is made up, and the shopping ends at the cart.',
      'A payment and a sign-in for the shop would be the next steps.',
    ],
    pictures: { problem: both('bakery-products', 'bakery-phone'), people: both('bakery-product', 'bakery-phone'), hard: both('bakery-cart', 'bakery-cart-phone'), good: both('bakery-home', 'bakery-cart-phone') },
  },

  nearchat: {
    about: 'How Muhammad Ahmad built Nearchat: an Android chat app where messages travel from phone to phone without internet.',
    problem: [
      'In the mountains, at a festival or during a power cut, your phone may have no network. Your friends are still only a few hundred metres away.',
      'Nearchat connects the phones themselves, over Bluetooth and Wi-Fi. No SIM and no router needed.',
    ],
    people: [
      ['Hikers and travellers', 'stay in touch where there is no signal.'],
      ['Friends at a festival', 'find each other when the network is full.'],
      ['Families', 'reach each other during a power cut, and call for help.'],
    ],
    features: [
      ['Chat', ['Direct messages and groups', 'Photos, files and voice notes', 'See when a message has arrived', 'Edit or delete a message within 15 minutes', 'A public room for everyone nearby', 'Search all chats']],
      ['Talk', ['Voice calls without internet', 'Walkie-talkie: hold, speak, let go']],
      ['Help', ['Hold the red button for three seconds to call for help', 'Sends your name, your note and your position', 'Share your live position, with an arrow that points to your friend']],
      ['Private', ['Only your friend’s phone can open a message', 'Scan each other’s code to be sure who it is', 'Messages that disappear after an hour, a day or a week', 'Lock the app with your fingerprint, face or screen lock']],
      ['Everyday', ['Stays reachable in the background', 'Answer from the notification', 'A locked backup file', 'Light and dark', UPDATES]],
    ],
    screens: [
      app('chats', 'Chats', 'Your chats', 'Friends and groups, with what has arrived.', 'nearchat-chats', 'nearchat-chat', 'nearchat-group'),
      app('chat', 'Chat', 'One friend', 'Each message says whether it is on its way or has arrived.', 'nearchat-chat', 'nearchat-chat-dark', 'nearchat-chats'),
      app('nearby', 'Nearby', 'Who is here', 'The phones around you, and a room for everyone.', 'nearchat-nearby', 'nearchat-chats', 'nearchat-sos'),
      app('sos', 'Help', 'Call for help', 'Hold the button for three seconds, and everyone in reach gets your position.', 'nearchat-sos', 'nearchat-nearby', 'nearchat-group'),
    ],
    demo: { title: 'send without internet', text: 'Send a message to Sana, who is too far away. Then pull a phone closer, or let Bilal walk over, and see what happens.' },
    hard: [
      'How do you test a network of many phones without owning them? The part that passes messages on knows nothing about Android. So the tests build whole groups of phones inside the computer.',
      'In them, phones meet late, messages come twice, and someone tries to change a message on the way.',
    ],
    tech: [
      ['App', 'Kotlin and Jetpack Compose'],
      NO_SERVER,
      ['Data', 'SQLite with Room, on the phone. The keys are locked by Android.'],
      ['Special parts', 'Google Nearby Connections, over Bluetooth and Wi-Fi'],
      ['Safety', 'End-to-end encryption with X25519, Ed25519 and AES-256'],
      APP_TESTS,
    ],
    good: [
      'One phone reaches about 30 to 100 metres. Every Nearchat phone in between carries your message further.',
      'Nobody in between? Your message waits up to 48 hours for the next phone.',
      'For a voice call, stay close enough for the two phones to reach each other directly.',
    ],
    pictures: { problem: three('nearchat-nearby', 'nearchat-chats', 'nearchat-chat-dark'), people: one('nearchat-sos'), hard: three('nearchat-chat', 'nearchat-group', 'nearchat-chats'), good: three('nearchat-chats', 'nearchat-nearby', 'nearchat-group') },
  },

  relay: {
    about: 'How Muhammad Ahmad built Relay: an Android app that sends encrypted files to a nearby phone or laptop and continues after a broken connection.',
    problem: [
      'The phone and the laptop are on the same table. Still, a video often goes up to a server and down again, or is made smaller by a chat app.',
      'Relay sends it straight across the table, in its full size.',
    ],
    people: [
      ['Students and office workers', 'move files between phone and laptop without a cable.'],
      ['Friends', 'give each other videos and photos in full size.'],
      ['Anyone without internet', 'uses the hotspot of one phone. No mobile data is needed.'],
    ],
    features: [
      ['Send', ['Phone to phone, by scanning a code', 'Phone to laptop, and laptop to phone', 'Files of any kind, and the text you copied', 'Send to Relay from any other app']],
      ['On the laptop', ['Nothing to install, only a browser', 'Drop files on the page', 'Download what the phone shares']],
      ['When Wi-Fi is bad', ['Continues with the last piece after a break', 'Goes on while the screen is off', 'Works without a router, over a hotspot', 'Notices by itself when you change the Wi-Fi']],
      ['Private', ['Every file is locked on its way', 'A new key each time you open Receive', 'Lock the app with your fingerprint, face or screen lock']],
      ['Everyday', ['A history with search', 'Open Receive with one tap from the quick settings', LOOK, UPDATES]],
    ],
    screens: [
      app('home', 'Home', 'Send or receive', 'Two big buttons, and what you moved this week.', 'relay-home-dark', 'relay-receive', 'relay-history'),
      app('receive', 'Receive', 'Show the code', 'The other phone scans it, and the two are connected.', 'relay-receive', 'relay-receiving', 'relay-home-dark'),
      app('on-the-way', 'On the way', 'Four files', 'How far each file is, and how long it still takes.', 'relay-receiving', 'relay-history', 'relay-receive'),
      app('history', 'History', 'Find it again', 'Search what you received. The list stays on this phone.', 'relay-history', 'relay-home-dark', 'relay-receiving'),
    ],
    demo: { title: 'break the connection', text: 'A file travels in small pieces. Start sending, cut the connection, and connect again. It goes on with the next piece, not from the start.' },
    hard: [
      'Browsers turn off their own encryption on pages that come from a phone at home. So Relay brings its own, from a library that experts have checked.',
      'The key never travels openly. The phone locks it so that only this one browser can open it.',
    ],
    tech: [
      ['App', 'React Native, Expo, TypeScript and Kotlin'],
      ['Server', 'None on the internet. The phone itself serves the page for the laptop.'],
      ['Data', 'SQLite on the phone'],
      ['Special parts', 'A file server and file writing in Kotlin, a small website in TypeScript'],
      ['Safety', 'AES-256 and P-256, and checked updates'],
      APP_TESTS,
    ],
    good: [
      'Put both devices on the same Wi-Fi, or connect one to the hotspot of the other.',
      'For the laptop page, choose a network you trust, such as your home. Between two phones, any network is fine.',
      'Show your code only to the person you send to. It is new every time.',
    ],
    pictures: { problem: three('relay-receive', 'relay-home-dark', 'relay-history'), people: one('relay-receiving'), hard: three('relay-receiving', 'relay-receive', 'relay-home-dark'), good: three('relay-home-dark', 'relay-receiving', 'relay-history') },
  },

  gymdesk: {
    about: 'How Muhammad Ahmad built Gymdesk: an Android app for gym owners with members, fees, visits and reminders in English and Urdu.',
    problem: [
      'Who has paid? Who is late? Who stopped coming? A paper register has the answers, but somebody has to look for them.',
      'Gymdesk shows them on the first screen, and works without internet.',
    ],
    people: [
      ['Gym owners', 'see fees, income and visits, and who needs a message.'],
      ['The person at the front desk', 'checks members in with one tap.'],
      ['Members', 'get friendly reminders and receipts in their own language.'],
    ],
    features: [
      ['Front desk', ['Check a member in with one tap', 'Warns when the fee is late', 'Visits today, fees this week and income this month']],
      ['Members', ['Search by name, phone or member number', 'Plan, fee, payments, visits and notes of each member', 'Pause a membership during a break', 'Shows who has stopped coming', 'Birthdays of the week']],
      ['Fees', ['Payments for 1 to 36 months', 'Monthly, quarterly, half-yearly and yearly plans, or your own', 'Take back the last payment', 'Receipts over WhatsApp']],
      ['Reminders', ['Everyone who needs a message today, in one list', 'By WhatsApp, or all at once by SMS', 'English, Roman Urdu or Urdu', 'A notification at the time you choose']],
      ['Numbers', ['Expenses and profit of the month', 'Income of the last six months', 'Lists for Excel (CSV)']],
      ['Safe', ['Works without internet', 'Lock with a PIN', 'A backup file with a password', 'Light and dark', UPDATES]],
    ],
    screens: [
      app('home', 'Home', 'The gym today', 'Visits, late fees and income on the first screen.', 'gymdesk-home', 'gymdesk-member', 'gymdesk-reminders'),
      app('member', 'Member', 'One member', 'The plan, the next fee and every payment.', 'gymdesk-member', 'gymdesk-home', 'gymdesk-reminders'),
      app('reminders', 'Reminders', 'Who needs a message', 'Send the whole list by SMS, or one by one on WhatsApp.', 'gymdesk-reminders', 'gymdesk-home', 'gymdesk-member'),
      app('numbers', 'Numbers', 'Is it going well?', 'Income, expenses and visits as charts.', 'gymdesk-analytics-dark', 'gymdesk-home', 'gymdesk-member'),
    ],
    demo: { title: 'find the next fee', text: 'Choose the day a member joined and how long they took a break. The dates and the message below follow the rules of the app.' },
    hard: [
      'A month is not 30 days. Someone who joined on 31 January pays on 28 February, and on 31 March again. Whoever counts 30 days is wrong after the first month.',
      'Taking back a payment must also bring back the exact old date. Tests check all of these cases.',
    ],
    tech: [
      ['App', 'Flutter and Dart'],
      NO_SERVER,
      ['Data', 'SQLite with Drift, on the phone'],
      ['Special parts', 'WhatsApp and SMS messages, notifications also after a restart'],
      ['Safety', 'Backups with AES-256 and a password'],
      APP_TESTS,
    ],
    good: [
      'On WhatsApp the message is ready, and you press Send. So you always see what goes out.',
      'SMS go out from your own SIM, at your normal price.',
      'Everything is on one phone, and only you have it. A backup file moves it to a new phone.',
    ],
    pictures: { problem: three('gymdesk-member', 'gymdesk-home', 'gymdesk-reminders'), people: one('gymdesk-home'), hard: three('gymdesk-member', 'gymdesk-home', 'gymdesk-analytics-dark'), good: three('gymdesk-home', 'gymdesk-analytics-dark', 'gymdesk-member') },
  },

  plania: {
    about: 'How Muhammad Ahmad built Plania: an Android planner with tasks, habits, notes, a calendar, expenses and a focus timer.',
    problem: [
      'One app for tasks, one for habits, one for notes and one for money. None of them knows about the others.',
      'Plania puts them together. The first screen shows what matters today, and one search looks through everything.',
    ],
    people: [
      ['Students', 'plan homework, build habits and focus on one thing.'],
      ['Working people', 'keep tasks, events and notes in one place.'],
      ['Families at home', 'watch what they spend, and never forget the rent.'],
    ],
    features: [
      ['Tasks', ['Dates, priority, smaller steps and categories', 'Repeats: daily, weekly, monthly, or your own', 'Reminders with “Done” and “Later” buttons', 'Undo for everything you delete']],
      ['Every day', ['Today on one screen', 'Habits with streaks', 'A journal with your mood', 'A focus timer that runs on when the app is closed']],
      ['Plan', ['A calendar with events and tasks', 'Notes and checklists', 'Goals with milestones', 'Turn the lines of a note into tasks']],
      ['Money', ['Income and expenses by category', 'A budget for each category', 'Regular payments such as the rent', 'The last six months as a chart']],
      ['Quick', ['One search for everything', 'A helper that answers questions about your own day', 'Today’s list on the home screen', 'A new task with one tap']],
      ['Private', ['Works without internet and without an account', 'Lock with fingerprint, face or PIN', 'A backup file, with a password if you like', 'Light and dark', UPDATES]],
    ],
    screens: [
      app('home', 'Home', 'Today', 'Tasks, habits, events and focus time.', 'plania-home', 'plania-calendar', 'plania-expenses'),
      app('calendar', 'Calendar', 'The month', 'Events and tasks of each day.', 'plania-calendar', 'plania-home', 'plania-tasks-dark'),
      app('money', 'Money', 'Where it went', 'What you spent, and what is left of the budget.', 'plania-expenses', 'plania-home', 'plania-calendar'),
      app('tasks', 'Tasks', 'What to do', 'Today, later and done, sorted by category.', 'plania-tasks-dark', 'plania-calendar', 'plania-home'),
    ],
    demo: { title: 'finish a task late', text: 'Choose a task that repeats, then choose the day on which you finish it. Which round comes next?' },
    hard: [
      'If you forget a daily task for a week, you do not want seven old tasks waiting for you. Plania skips the rounds that are over.',
      'The rent on the 31st goes to 28 February, and then back to 31 March. Not to 28 March.',
    ],
    tech: [
      ['App', 'Flutter, Dart and Riverpod'],
      NO_SERVER,
      ['Data', 'SQLite with Drift, on the phone'],
      ['Special parts', 'Home screen list, quick button and shortcuts in Kotlin'],
      ['Safety', 'Fingerprint lock, and backups with AES-256'],
      APP_TESTS,
    ],
    good: [
      'Your plans stay on your phone. A backup file moves them to a new one.',
      'Open the app on the day of a regular payment, and it is added by itself.',
      'Keep the password of your backup in a safe place. Only you have it.',
    ],
    pictures: { problem: three('plania-calendar', 'plania-home', 'plania-expenses'), people: one('plania-home'), hard: three('plania-tasks-dark', 'plania-calendar', 'plania-home'), good: three('plania-home', 'plania-expenses', 'plania-calendar') },
  },

  clocked: {
    about: 'How Muhammad Ahmad built Clocked: an Android app that measures screen time and reminds you when an app reaches its limit.',
    problem: [
      '“Only five minutes” becomes an hour, and nobody notices. Android forgets the details after about a week.',
      'Clocked keeps the history for as long as you want. It shows each day, each app and every single time you opened it.',
    ],
    people: [
      ['Students', 'keep videos and games away from study time.'],
      ['Working people', 'see where the evening went.'],
      ['Anyone who wants less phone', 'sets a goal and watches it get better.'],
    ],
    features: [
      ['See', ['Screen time today, and the change from yesterday', 'How often you unlocked the phone and opened each app', 'Every app, with its charts and last uses', 'Week and month, the busiest day, and a timeline']],
      ['Limits', ['A limit for each app, with another one for the weekend', 'A reminder five minutes before, and at the end', 'A quiet time each day for the apps you choose', 'A daily goal']],
      ['Focus', ['Focus time of any length up to 12 hours', 'A summary of what you opened in between', 'Start it from the quick settings']],
      ['Reports', ['A summary every Monday', 'A week or a month as PDF or for Excel (CSV)', 'Check the numbers against Android’s own']],
      ['Yours', ['Works without an account', 'A backup file, with a password if you like', 'Today’s time on the home screen', LOOK, UPDATES]],
    ],
    screens: [
      app('today', 'Today', 'So far today', 'Your goal, each hour and the most used apps.', 'clocked-today', 'clocked-insights', 'clocked-limits'),
      app('limits', 'Limits', 'Enough is enough', 'Your limits, and how much is left.', 'clocked-limits', 'clocked-today', 'clocked-insights'),
      app('insights', 'Insights', 'The whole week', 'The busiest day, the average and the top apps.', 'clocked-insights', 'clocked-today', 'clocked-today-dark'),
      app('dark', 'Dark', 'For the evening', 'The same numbers in dark colours.', 'clocked-today-dark', 'clocked-insights', 'clocked-limits'),
    ],
    demo: { title: 'use the phone for an hour', text: 'Open an app, change to another one, or lock the phone. Each second is one minute. Can you stay under the limit for Clips?' },
    hard: [
      'Android does not say “Clips, 12 minutes”. It gives a long list of small events, and some are missing. Clocked builds the times from it again.',
      'The app and the reminder are written in two languages. Both pass the same tests, so the reminder comes at exactly the time that you see in the app.',
    ],
    tech: [
      ['App', 'Flutter, Dart and Riverpod'],
      NO_SERVER,
      ['Data', 'SQLite on the phone'],
      ['Special parts', 'Usage records, exact reminders and the home screen view in Kotlin'],
      ['Safety', 'Backups with AES-256 and a password'],
      APP_TESTS,
    ],
    good: [
      'Clocked reminds you and never locks you out. You stay in charge.',
      'Open it once a week, and your history has no gaps.',
      'Allow it to run in the background, and every reminder comes on time.',
    ],
    pictures: { problem: three('clocked-insights', 'clocked-today', 'clocked-today-dark'), people: one('clocked-today'), hard: three('clocked-today', 'clocked-insights', 'clocked-limits'), good: three('clocked-today-dark', 'clocked-insights', 'clocked-today') },
  },

  autopilot: {
    about: 'How Muhammad Ahmad built Autopilot: an Android app that runs your own rules, with prayer times calculated on the phone.',
    problem: [
      'You put the phone on silent for the prayer, and forget to turn the sound back on. Then you miss the calls of the whole afternoon.',
      'Autopilot does both for you. It can also act when you plug in the charger, connect headphones or reach the office Wi-Fi.',
    ],
    people: [
      ['People who pray', 'have a silent phone at each prayer, and the sound back after it.'],
      ['Office workers', 'get a quiet phone at work, and a loud one at home.'],
      ['Anyone with habits', 'lets the phone do the small things by itself.'],
    ],
    features: [
      ['When', ['At a time, on the days you choose', 'Before or after each prayer', 'Charger, battery level or battery saver', 'Headphones connected or removed', 'Joining or leaving a Wi-Fi', 'Unlocking the phone']],
      ['What happens', ['Ring, vibrate or silent', 'Do Not Disturb', 'Volume, brightness and turning the screen', 'Flashlight, vibration or a reminder', 'Say something out loud']],
      ['Rules', ['15 ready recipes to start from', 'Put everything back after a while', 'Only on some days, or between some hours', '“Test now” shows it at once', 'Share a rule as text']],
      ['Under control', ['A list of everything that ran, and why', 'Pause all rules for an hour or until morning', 'Works with the app closed, and after a restart', 'What you change yourself stays']],
      ['Everyday', ['Prayer times without internet, in five methods', 'Home screen view and quick button', 'A backup file', LOOK, UPDATES]],
    ],
    screens: [
      app('rules', 'Rules', 'Your rules', 'What runs next, and all rules with a switch.', 'autopilot-rules', 'autopilot-editor', 'autopilot-activity'),
      app('editor', 'One rule', 'When, and what', 'Choose the moment, then what the phone should do.', 'autopilot-editor', 'autopilot-rules', 'autopilot-activity'),
      app('activity', 'Activity', 'What ran', 'Every run, what started it, and whether it worked.', 'autopilot-activity', 'autopilot-rules', 'autopilot-rules-dark'),
      app('dark', 'Dark', 'For the evening', 'The same rules in dark colours.', 'autopilot-rules-dark', 'autopilot-activity', 'autopilot-editor'),
    ],
    demo: { title: 'let a day go by', text: 'Move the time, or let the day run by itself. Change the date, and the prayer times move with the sun.' },
    hard: [
      'Android stops apps to save battery. So the rules do not run inside the app. A small part of the phone’s own clock wakes them, also after a restart.',
      'If a rule runs late, the app says how late. If the phone was off, it says that the rule was missed.',
    ],
    tech: [
      ['App', 'React Native, Expo and TypeScript'],
      NO_SERVER,
      ['Data', 'Rules and history in the private storage of the app'],
      ['Special parts', 'The part that runs the rules is written in Kotlin'],
      ['Safety', 'No account, and nothing is sent anywhere'],
      APP_TESTS,
    ],
    good: [
      'Allow it to run in the background, and every rule comes on time.',
      'Does your mosque use slightly different times? Move each rule earlier or later.',
      'Wi-Fi, Bluetooth and mobile data stay in your hands. Android keeps these switches for you.',
    ],
    pictures: { problem: three('autopilot-activity', 'autopilot-rules', 'autopilot-editor'), people: one('autopilot-rules'), hard: three('autopilot-rules', 'autopilot-activity', 'autopilot-rules-dark'), good: three('autopilot-activity', 'autopilot-rules-dark', 'autopilot-editor') },
  },

  notivault: {
    about: 'How Muhammad Ahmad built Notivault: an Android app that keeps the messages, voice notes and photos that others delete.',
    problem: [
      '“This message was deleted.” What did it say? Was it important?',
      'When a message arrives, your phone shows a notification. Notivault keeps a copy of it on your phone, so the words are still there afterwards.',
    ],
    people: [
      ['Anyone who chats a lot', 'reads what was deleted or changed.'],
      ['Busy people', 'find an old notification again, from any app.'],
      ['People with loud phones', 'quiet some apps, and still miss nothing.'],
    ],
    features: [
      ['Saved', ['Deleted messages, marked “Deleted by sender”', 'The first words of a message that was changed', 'WhatsApp voice notes, photos, videos and documents', 'Notifications from any app you choose']],
      ['Find', ['One chat for each person', 'A page with only what was deleted', 'Search through every notification']],
      ['Quiet and loud', ['Quiet an app or one chat, and still save it', 'Always hear about some people or words', 'A silent note when someone deletes a message']],
      ['Helpful', ['Copy a one-time code with one tap', 'Be reminded of a message later', 'Star what you want to keep for good', 'Spending and income from bank messages']],
      ['Private', ['Nothing is uploaded', 'Lock with fingerprint, face or screen lock', 'You choose how long things are kept', 'A backup file, with a password if you like', LOOK, UPDATES]],
    ],
    screens: [
      app('chats', 'Chats', 'All your chats', 'One line for each person, from every app.', 'notivault-chats', 'notivault-chat', 'notivault-deleted'),
      app('chat', 'Chat', 'Nothing is missing', 'The deleted message is still in its place.', 'notivault-chat', 'notivault-chats', 'notivault-deleted'),
      app('deleted', 'Deleted', 'Only the deleted ones', 'Everything somebody tried to take back.', 'notivault-deleted', 'notivault-chat', 'notivault-chats'),
      app('apps', 'Apps', 'You choose', 'Save every app, or only the ones you pick.', 'notivault-apps', 'notivault-chats', 'notivault-chat'),
    ],
    demo: { title: 'take a message back', text: 'You are Sara. Write a message, then delete it or change it. Beside it you see what Notivault keeps for the other person.' },
    hard: [
      'No app says “Sara deleted message 3”. The notification only changes a little, or one line is missing from it.',
      'So Notivault compares each new list with the last one, and works out which message was deleted, which one was changed, and which one you simply read.',
    ],
    tech: [
      ['App', 'React Native, Expo and TypeScript'],
      NO_SERVER,
      ['Data', 'SQLite on the phone, with a fast search'],
      ['Special parts', 'The part that reads notifications and saves files is written in Kotlin'],
      ['Safety', 'Fingerprint lock, and backups with AES-256'],
      APP_TESTS,
    ],
    good: [
      'It starts saving on the day you set it up, so install it early.',
      'Keep the notifications of a chat on. They are what Notivault reads.',
      'Photos that open only once stay private. Please treat deleted messages with the same respect.',
    ],
    pictures: { problem: three('notivault-chat', 'notivault-chats', 'notivault-apps'), people: one('notivault-deleted'), hard: three('notivault-chat', 'notivault-deleted', 'notivault-chats'), good: three('notivault-apps', 'notivault-chats', 'notivault-deleted') },
  },

  scanly: {
    about: 'How Muhammad Ahmad built Scanly: an Android app that scans papers and finds the total, the due date and the warranty by itself.',
    problem: [
      'The washing machine breaks. It has a warranty, but where is the receipt, and is it still valid?',
      'Take one photo on the day you buy it. Scanly reads the shop, the price and the dates, and finds the paper again when you need it.',
    ],
    people: [
      ['Families', 'keep receipts, warranties and bills in one place.'],
      ['Drivers and travellers', 'hear in time that a licence or passport ends.'],
      ['Small shops', 'see what their bills add up to each month.'],
    ],
    features: [
      ['Scan', ['Finds the edges and straightens the paper', 'Also reads photos you already have', 'Several pages in one document']],
      ['Understand', ['The kind of paper and a title', 'The final total, not the subtotal', 'Due date, end date and day of purchase', 'The end of the warranty, worked out for you', 'You can correct everything before saving']],
      ['Remember', ['Reminders up to 60 days before, and on the day', 'All dates in one list', 'Mark a bill as paid']],
      ['Find and use', ['Search the words inside every paper', 'Share as PDF or picture, or copy the text', 'What you spent each month']],
      ['Private', ['Reading the text works without internet', 'Every page is locked on the phone', 'Lock with fingerprint or screen lock', 'A backup file, with a password if you like', LOOK, UPDATES]],
    ],
    screens: [
      app('library', 'Papers', 'All your papers', 'Sorted by kind, with the next dates on top.', 'scanly-library', 'scanly-document', 'scanly-upcoming'),
      app('document', 'One paper', 'What it says', 'The total, the dates and the page itself.', 'scanly-document', 'scanly-library', 'scanly-upcoming'),
      app('upcoming', 'Upcoming', 'What comes next', 'Bills, licences and warranties, the soonest first.', 'scanly-upcoming', 'scanly-library', 'scanly-document'),
      app('dark', 'Dark', 'For the evening', 'The same papers in dark colours.', 'scanly-library-dark', 'scanly-document', 'scanly-upcoming'),
    ],
    demo: { title: 'change the paper', text: 'Choose a paper and change anything on it: a date, a price, the warranty. The app’s own code reads it again at once.' },
    hard: [
      'A receipt has many numbers. Which one is the total, and which one only the subtotal? Which date is the due date, and which one is a birthday?',
      'Scanly looks at the words beside each number. You see the result first and can correct it before you save.',
    ],
    tech: [
      ['App', 'React Native, Expo and TypeScript'],
      NO_SERVER,
      ['Data', 'A locked SQLite database (SQLCipher) on the phone'],
      ['Special parts', 'Google ML Kit reads the text on the phone. Scanning and PDF are written in Kotlin.'],
      ['Safety', 'AES-256, with a key that never leaves the phone'],
      APP_TESTS,
    ],
    good: [
      'Printed papers in Latin letters are read by themselves. Papers in Urdu are kept safely as pictures.',
      'Have a quick look at the result before you save, above all with faded or handwritten papers.',
      'Make a backup file now and then. It brings your papers to a new phone.',
    ],
    pictures: { problem: three('scanly-document', 'scanly-library', 'scanly-upcoming'), people: one('scanly-upcoming'), hard: three('scanly-document', 'scanly-library-dark', 'scanly-upcoming'), good: three('scanly-library-dark', 'scanly-document', 'scanly-library') },
  },
};
