export const DEMO = { blur: true, stay: 7, say: ["You've completed the demo version", 'Please wait for further updates in early 2027'], end: ['Thank you for playing!', 'More is being developed.', 'See you again soon!'], picks: ['Complete', 'Continue'] }
const pick = new URLSearchParams(location.search)
export const LOOK = { quest: +(pick.get('quest') ?? 0), more: +(pick.get('more') ?? 0), molt: +(pick.get('molt') ?? 0) }
