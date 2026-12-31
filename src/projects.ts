/**
 * The projects that visitors can choose on the main page, and the list of other code.
 * To add one: put its real screens in `public/screens` and add an entry here.
 */
export interface Project {
  id: string;
  name: string;
  what: string;
  text: string;
  made: string;
  /** The first link is the main button. */
  links: { name: string; to: string }[];
  /** Screen on the laptop. */
  laptop?: string;
  /** Screens on the phones, the front one first. */
  phones: string[];
}

export const github = 'https://github.com/muhammadahmad545-code';
const code = (repo: string, name = 'See the code') => ({ name, to: `${github}/${repo}` });
const app = (repo: string) => [{ name: 'Get the app', to: `${github}/${repo}/releases/latest` }, code(repo)];

export const websites: Project[] = [
  { id: 'docbook', name: 'DocBook', what: 'Doctor appointments', text: 'Patients find a doctor and book a time. Doctors manage their appointments and write prescriptions. I built it with a team in my last year at university.', made: 'React and ASP.NET Core', links: [code('DocBook_FYP'), code('FYDP-Prototype-and-Implementation', 'First version')], laptop: 'docbook-doctors', phones: ['docbook-phone'] },
  { id: 'tasks', name: 'Task Manager', what: 'Tasks for a team', text: 'Everyone signs in and keeps track of their own tasks. An admin sees the tasks of all people.', made: 'React, ASP.NET Core and SQL Server', links: [code('TaskManagerReactWeb', 'Website code'), code('TaskManagerWebAPI', 'Server code')], laptop: 'tasks-list', phones: ['tasks-phone'] },
  { id: 'bakery', name: 'Sweet Dreams Bakery', what: 'A bakery shop', text: 'Look through cakes and cookies, search, and fill a cart. The shop can add products and change them.', made: 'React and Bootstrap', links: [code('Sweet-Dreams-Bakery')], laptop: 'bakery-products', phones: ['bakery-phone'] },
];

export const apps: Project[] = [
  { id: 'plania', name: 'Plania', what: 'A daily planner', text: 'Tasks, habits, notes, a calendar, expenses and a focus timer in one app. Your whole day is on one screen.', made: 'Flutter', links: app('plania'), phones: ['plania-home', 'plania-calendar', 'plania-tasks-dark'] },
  { id: 'clocked', name: 'Clocked', what: 'Screen time', text: 'See how long you use each app, set a daily limit, and get a reminder the moment you reach it.', made: 'Flutter and Kotlin', links: app('clocked'), phones: ['clocked-today', 'clocked-limits', 'clocked-insights'] },
  { id: 'autopilot', name: 'Autopilot', what: 'Phone automation', text: 'Your phone goes silent at prayer time by itself, and the sound comes back afterwards. You make the rules.', made: 'React Native and Kotlin', links: app('autopilot'), phones: ['autopilot-rules', 'autopilot-editor', 'autopilot-activity'] },
  { id: 'notivault', name: 'Notivault', what: 'Saved notifications', text: 'Somebody deletes a message before you read it? The original words are still here.', made: 'React Native and Kotlin', links: app('notivault'), phones: ['notivault-chats', 'notivault-chat', 'notivault-deleted'] },
  { id: 'scanly', name: 'Scanly', what: 'Document scanner', text: 'Take a photo of a receipt. Scanly reads the shop, the total and the warranty date by itself, without internet.', made: 'React Native', links: app('scanly'), phones: ['scanly-library', 'scanly-document', 'scanly-upcoming'] },
];

export const others = [
  { name: 'Mastering .NET', text: 'A website for learning .NET, with lessons and example projects.', made: 'ASP.NET Core and SQL Server', links: [code('Mastering.NET')] },
  { name: 'Handwriting reader', text: 'A trained model that finds and reads the handwriting on prescriptions.', made: 'Python and YOLO', links: [code('Handwriting_detection')] },
  { name: 'Hotel database', text: 'The complete design of a database for rooms, bookings and payments. A team project.', made: 'SQL', links: [code('DatabaseProject-HotelManagementSystem')] },
  { name: 'Shared app kits', text: 'The buttons, colours and updates that all my Android apps share.', made: 'React Native and Flutter', links: [code('basalt-core', 'React Native code'), code('basalt-flutter', 'Flutter code')] },
];
