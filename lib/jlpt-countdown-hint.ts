// The JLPT countdown is filled in by the browser (components/jlpt-countdown.tsx), after the page is
// first painted. A tiny script in the root layout marks <html> when this browser is going to show
// it, and the CSS keeps the bar's height free, so the page does not jump down when it appears.

// Holds the session date the person hid the bar for, so it comes back for the next session.
export const HIDDEN_KEY = "reng-jlpt-countdown-hidden";
// Set while the signed-in account has a Japanese class, so the bar shows as the next page loads
// instead of after the account does.
export const SHOWN_KEY = "reng-jlpt-countdown-shown";
export const JLPT_ATTRIBUTE = "data-jlpt-countdown";

// The page that asks the questions, often with a clock of its own: no countdown there.
const QUESTION_PATH = /^\/assignments\/[^/]+$/;

export function isJlptCountdownPage(pathname: string) {
  return !QUESTION_PATH.test(pathname);
}

export const JLPT_COUNTDOWN_SCRIPT = `try{var h=localStorage.getItem(${JSON.stringify(HIDDEN_KEY)});if(localStorage.getItem(${JSON.stringify(SHOWN_KEY)})==="1"&&!${String(QUESTION_PATH)}.test(location.pathname)&&!(h&&h>=new Date().toISOString().slice(0,10))){document.documentElement.setAttribute(${JSON.stringify(JLPT_ATTRIBUTE)},"")}}catch(e){}`;
