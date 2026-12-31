/** The smaller Android apps on the main page. Each one names three real screens. */
export const apps = [
  { id: 'plania', name: 'Plania', what: 'A daily planner', text: 'Tasks, habits, notes, a calendar, expenses and a focus timer in one app. Your whole day is on one screen.', made: 'Flutter', screens: ['plania-home', 'plania-calendar', 'plania-tasks-dark'] },
  { id: 'clocked', name: 'Clocked', what: 'Screen time', text: 'See how long you use each app, set a daily limit, and get a reminder the moment you reach it.', made: 'Flutter and Kotlin', screens: ['clocked-today', 'clocked-limits', 'clocked-insights'] },
  { id: 'autopilot', name: 'Autopilot', what: 'Phone automation', text: 'Your phone goes silent at prayer time by itself, and the sound comes back afterwards. You make the rules.', made: 'React Native and Kotlin', screens: ['autopilot-rules', 'autopilot-editor', 'autopilot-activity'] },
  { id: 'notivault', name: 'Notivault', what: 'Saved notifications', text: 'Somebody deletes a message before you read it? The original words are still here.', made: 'React Native and Kotlin', screens: ['notivault-chats', 'notivault-chat', 'notivault-deleted'] },
  { id: 'scanly', name: 'Scanly', what: 'Document scanner', text: 'Take a photo of a receipt. Scanly reads the shop, the total and the warranty date by itself, without internet.', made: 'React Native', screens: ['scanly-library', 'scanly-document', 'scanly-upcoming'] },
] as const;
