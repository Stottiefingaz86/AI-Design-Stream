/**
 * Comms on the journeys — the marketing layer. For each step: what reaches the player today (read from the demo's
 * code) and what we suggest should (channel, timing, draft message). Marketing owns this file; the journey maps
 * stay what the site does.
 *
 * `today: true` = fires in the demo now. Anything else is a suggestion — a draft to discuss, not a promise.
 * Keyed by journey id, then step title (exactly as in lib/journeys/journeys.ts).
 */

export type CommsChannel = 'email' | 'sms' | 'push' | 'onsite' | 'intercom'

export type JourneyComms = {
  channel: CommsChannel
  /** When it fires. */
  when: string
  /** The message, short. */
  message: string
  /** Fires in the demo today; otherwise suggested. */
  today?: boolean
  /** Needs something we may not have (e.g. a mobile number). */
  needs?: string
}

export const CHANNEL_LABEL: Record<CommsChannel, string> = {
  email: 'Email',
  sms: 'SMS',
  push: 'Push',
  onsite: 'On site',
  intercom: 'Intercom',
}

export const COMMS: Record<string, Record<string, JourneyComms[]>> = {
  'first-visit': {
    'Reads the offers': [
      { channel: 'onsite', when: 'After 20s on the homepage, logged out', message: 'Slide-in: “100 Welcome Free Spins — join in under a minute” with Join' },
    ],
    'Taps Join': [
      { channel: 'onsite', when: 'Closes the join form without finishing', message: 'Bar under the header: “Your 100 Free Spins are one step away” with Finish joining' },
    ],
  },
  'sign-up': {
    'Join form': [
      {
        channel: 'email',
        when: '1h after the email is entered, if the account isn’t finished',
        message: '“Finish your account — your 100 Free Spins are waiting.” One button back to Verify',
        needs: 'The email kept from step 1',
      },
    ],
    'You’re in': [
      { channel: 'email', when: 'Within 1 minute', message: 'Welcome, <nickname>: the offer, how to deposit with crypto in 2 minutes, and what VIP gives from the first game' },
      { channel: 'sms', when: 'Within 1 minute', message: '“Welcome to BetOnline, <nickname>. 100 Free Spins on your first deposit.”', needs: 'A mobile number (optional at Verify)' },
    ],
  },
  'sign-up-social': {
    'You’re in': [{ channel: 'email', when: 'Within 1 minute', message: 'Same welcome email, using the name from Google/Telegram' }],
  },
  'welcome-bonus': {
    'See the offer': [{ channel: 'onsite', when: 'On the welcome screen and in the wallet', message: '“$250 in Free Sports Bets + 100 Free Spins”', today: true }],
    'Leaves without depositing': [
      { channel: 'intercom', when: '2.5s after closing the wallet with $0', message: 'Laura’s welcome, using the nickname, with Deposit now', today: true },
      { channel: 'push', when: '1h with no deposit', message: '“Your 100 Free Spins are waiting — deposit with crypto in 2 minutes”' },
      { channel: 'sms', when: '3h with no deposit', message: '“<nickname>, 100 Free Spins on your first deposit. Tap to finish.”', needs: 'A mobile number' },
      { channel: 'email', when: 'Day 1 with no deposit', message: 'A 60-second crypto deposit guide, with the offer' },
      { channel: 'email', when: 'Day 3 with no deposit', message: '“Still yours: 100 Free Spins + Casino Rakeback from your first game”' },
    ],
    'Bonus lands': [{ channel: 'onsite', when: 'On credit', message: '“Deposit has arrived! $50.00 credited · 100 Free Spins ready — play now.”', today: true }],
  },
  'first-deposit': {
    'Send and wait': [
      { channel: 'onsite', when: 'While it confirms (8s in the demo)', message: 'Live tracker: waiting → detected → confirming → confirmed', today: true },
      { channel: 'push', when: 'On credit, if they left the page', message: '“$50 credited — your 100 Free Spins are ready”' },
    ],
    Credited: [
      { channel: 'onsite', when: 'On credit', message: 'Toast with the amount and the 100 Free Spins', today: true },
      { channel: 'email', when: 'Within 1 minute', message: 'Receipt + “Play your 100 Free Spins on Chicken” + how rakeback and VIP work' },
    ],
  },
  'second-deposit': {
    'The offer: “Tough run?”': [{ channel: 'onsite', when: '0.9s after a 3rd loss in a row', message: '“Tough run?” — another Original, or 50 Free Spins on a deposit', today: true }],
    'Or: Maybe later — and no offer again': [
      { channel: 'onsite', when: 'The first close at $0', message: 'Show the 50 Free Spins offer at $0 too — today the level-up or a plain wallet takes its place' },
      { channel: 'email', when: '10 min after hitting $0', message: '“50 Free Spins on your next deposit — for the next 24h”' },
      { channel: 'push', when: 'Next day, still at $0', message: '“Your 50 Free Spins offer ends tonight”' },
      { channel: 'sms', when: 'Day 2 at $0', message: '“<nickname>, 50 Free Spins on your next deposit. Ends today.”', needs: 'A mobile number' },
    ],
  },
  'play-session': {
    'Leaves — and it pays back': [
      { channel: 'onsite', when: 'Every session close', message: 'Coins into the crown — no words or amount', today: true },
      { channel: 'onsite', when: 'Every session close', message: 'A small chip by the crown: “+$1.72 Rakeback · 20% to Silver” — say what the bet earned' },
    ],
    'VIP progress goes up': [
      { channel: 'email', when: 'Weekly', message: '“This week: $X rakeback ready, Y% to Silver” — with Claim' },
      { channel: 'push', when: 'At 80% to the next tier', message: '“One more session to Silver”' },
    ],
  },
  rakeback: {
    Earn: [{ channel: 'push', when: 'When unclaimed rakeback passes $5', message: '“$5.16 Casino Rakeback ready to claim”' }],
  },
  'vip-level-up': {
    'Laura congratulates': [
      { channel: 'intercom', when: '0.8s after the level-up (opens by itself)', message: 'Laura’s congrats with the three unlocks and Open VIP Hub', today: true },
      { channel: 'email', when: 'Within 1 minute', message: '“You’re Silver” — Level Up Bonus $25, Weekly Boost, Post-Monthly Reload' },
    ],
    'Claim the $25': [{ channel: 'push', when: '24h if the $25 is unclaimed', message: '“Your $25 Level Up Bonus is waiting”' }],
  },
  'churn-rescue': {
    '“Tough run?”': [{ channel: 'onsite', when: '0.9s after a 3rd loss in a row', message: 'Other Originals, or 50 Free Spins on a deposit', today: true }],
    'Or deposits': [
      { channel: 'email', when: '1h after Maybe later, if they left', message: '“A different game? Try these Originals — 50 Free Spins on your next deposit”' },
      { channel: 'push', when: 'Next day', message: '“Fresh start: your Daily Spin and 50 Free Spins are ready”' },
    ],
  },
  'low-balance': {
    'Balance under $10': [{ channel: 'onsite', when: '0.9s after a close under $10', message: '“Balance running low · 50 Free Spins on your next deposit”', today: true }],
  },
  'daily-spin': {
    'Spin offered': [{ channel: 'onsite', when: 'After every log-in', message: 'The Daily Spin opens; “Daily Spin available!” in notifications', today: true }],
    'Come back tomorrow': [
      { channel: 'push', when: '24h after the last spin', message: '“Your Daily Spin is ready”' },
      { channel: 'sms', when: 'Day 3 without a visit', message: '“<nickname>, 3 Daily Spins missed — today’s is waiting.”', needs: 'A mobile number' },
    ],
  },
  'refer-a-friend': {
    'Share the link': [{ channel: 'email', when: 'Day 5, after a first deposit', message: '“Invite a friend — earn 10% of what they wager”' }],
  },
  'first-week': {
    'Days 2–7 away': [
      { channel: 'push', when: 'Day 2', message: '“Your Daily Spin is ready”' },
      { channel: 'email', when: 'Day 3', message: 'What they have: rakeback to claim, free spins left, % to Silver' },
      { channel: 'sms', when: 'Day 5', message: 'A reload offer with a deadline', needs: 'A mobile number' },
      { channel: 'email', when: 'Day 7', message: '“Your first week”: games played, rakeback earned, how close Silver is' },
    ],
  },
}

export function commsFor(journeyId: string, stepTitle: string): JourneyComms[] {
  return COMMS[journeyId]?.[stepTitle] ?? []
}

/** Counts for a set of journeys — what fires today vs what's suggested. */
export function commsCount(journeyIds: string[]) {
  const all = journeyIds.flatMap((id) => Object.values(COMMS[id] ?? {}).flat())
  return { today: all.filter((c) => c.today).length, suggested: all.filter((c) => !c.today).length }
}
