'use client'

import { useRef, useState, type ReactNode } from 'react'
import { IconPlayerPlayFilled } from '@tabler/icons-react'
import { LUMEN_STORIES } from '@/components/lumen/lumen-gallery/catalog'
import type { LumenStory } from '@/components/lumen/lumen-gallery/types'
import { DailySpinModal } from '@/components/lumen/daily-spin-modal'
import { CasinoGameTile } from '@/components/lumen/casino-game-tile'
import {
  CasinoJackpotsSkeleton,
  CasinoLiveSkeleton,
  casinoSkeletonForPath,
} from '@/components/lumen/casino-lobby-skeleton'
import { VipClaimToastHost, flashVipClaimToast } from '@/components/lumen/vip-claim-toast'
import { VipProgressCrown } from '@/components/lumen/vip-progress-crown'
import { AuthModal } from '@/components/site/auth-modal'
import { BetOnlineLoader } from '@/components/site/betonline-loader'
import { CashierSheet } from '@/components/site/cashier-sheet'
import { FullPageLoader } from '@/components/site/full-page-loader'
import { IntercomDesignLinks } from '@/components/site/intercom-fab'
import { NotificationsSheet } from '@/components/site/notifications-sheet'
import { ProfileGateModal } from '@/components/site/profile-gate-modal'
import { useShell } from '@/components/site/shell-context'
import { UbcSheet } from '@/components/site/shell-ubc'
import { VipHubSheet } from '@/components/site/vip-hub-sheet'
import { ORIGINALS_GAMES } from '@/lib/lumen/casino-lobby-catalog'
import {
  celebrateVipClaim,
  fireJoinWelcomeConfetti,
  flyRakebackCoinsToVip,
  originFromTileEl,
} from '@/lib/lumen/vip-celebrate'
import { cn } from '@/lib/utils'
import type { LibElement, Preview } from './library-types'

/**
 * V1 — the live site, broken down into elements. Built on the Lumen gallery stories (same renders
 * as /lumen) plus the overlays, motion and loaders that only exist on the running site. Overlays open
 * for real over this page; motion plays from a button; inline elements sit on the canvas.
 */

// ─── Hosts: the real sheets and modals, mounted once for the library ───

export function LibraryHosts() {
  const {
    cashierOpen,
    setCashierOpen,
    drawerOpen,
    setDrawerOpen,
    vipHubOpen,
    setVipHubOpen,
    notificationsOpen,
    setNotificationsOpen,
    dailySpinOpen,
    closeDailySpin,
    resolveDailySpin,
  } = useShell()
  return (
    <>
      <AuthModal />
      <CashierSheet open={cashierOpen} onClose={() => setCashierOpen(false)} />
      <UbcSheet open={drawerOpen} onClose={() => setDrawerOpen(false)} />
      <VipHubSheet open={vipHubOpen} onClose={() => setVipHubOpen(false)} />
      <NotificationsSheet open={notificationsOpen} onClose={() => setNotificationsOpen(false)} />
      <DailySpinModal open={dailySpinOpen} onClose={closeDailySpin} onResult={resolveDailySpin} />
      <ProfileGateModal />
      <VipClaimToastHost />
    </>
  )
}

// ─── Launchers ─────────────────────────────────────────────────

const BTN =
  'inline-flex h-10 items-center gap-2 rounded-xl border border-border bg-card px-4 text-sm font-semibold text-foreground transition-colors hover:bg-accent'

function Launcher({ buttons, note }: { buttons: { label: string; onClick: (el: HTMLButtonElement) => void; primary?: boolean }[]; note: string }) {
  return (
    <div className="flex flex-col items-start gap-3 rounded-2xl border border-dashed border-border p-5">
      <div className="flex flex-wrap gap-2">
        {buttons.map((b) => (
          <button
            key={b.label}
            type="button"
            onClick={(e) => b.onClick(e.currentTarget)}
            className={cn(BTN, b.primary && 'border-transparent bg-primary text-primary-foreground hover:bg-primary/90')}
          >
            <IconPlayerPlayFilled className="size-3" /> {b.label}
          </button>
        ))}
      </div>
      <p className="max-w-[520px] text-xs leading-5 text-muted-foreground">{note}</p>
    </div>
  )
}

function CashierLauncher() {
  const { setCashierOpen, openDepositFromLowBalance } = useShell()
  return (
    <Launcher
      note="Opens the real cashier over this page: deposit methods, crypto and card flows, the welcome offer."
      buttons={[
        { label: 'Open cashier', onClick: () => setCashierOpen(true), primary: true },
        { label: 'Low balance → deposit', onClick: () => openDepositFromLowBalance() },
      ]}
    />
  )
}

function AuthLauncher() {
  const { openAuth } = useShell()
  return (
    <Launcher
      note="The join and login modal, with its steps and validation."
      buttons={[
        { label: 'Join', onClick: () => openAuth('join'), primary: true },
        { label: 'Log in', onClick: () => openAuth('login') },
      ]}
    />
  )
}

function SheetLauncher({ which }: { which: 'vip' | 'ubc' | 'notifications' | 'spin' }) {
  const { setVipHubOpen, setDrawerOpen, setNotificationsOpen, openDailySpin } = useShell()
  const map = {
    vip: { label: 'Open VIP Hub', run: () => setVipHubOpen(true), note: 'Tier, progress and rewards to claim.' },
    ubc: { label: 'Open balance sheet', run: () => setDrawerOpen(true), note: 'Balances, bonuses and quick actions from the header balance.' },
    notifications: { label: 'Open notifications', run: () => setNotificationsOpen(true), note: 'Inbox with read, unread and dismiss.' },
    spin: { label: 'Open Daily Spin', run: () => openDailySpin(), note: 'The wheel, the spin animation and the prize reveal.' },
  }[which]
  return <Launcher note={map.note} buttons={[{ label: map.label, onClick: map.run, primary: true }]} />
}

function ProfileGateLauncher() {
  const { openProfileGate } = useShell()
  return (
    <Launcher
      note="Asks for the missing profile step before a sports bet."
      buttons={[
        { label: 'Needs a name', onClick: () => openProfileGate('sports-name'), primary: true },
        { label: 'Needs a level', onClick: () => openProfileGate('sports-level') },
      ]}
    />
  )
}

/** Closing a casino game: coins arc from the tile into the VIP crown, which shakes as they land. */
function RakebackStage() {
  const tileRef = useRef<HTMLDivElement>(null)
  const [amount, setAmount] = useState(0)
  const [pulse, setPulse] = useState(false)
  const game = ORIGINALS_GAMES[0]
  const play = () =>
    flyRakebackCoinsToVip({
      origin: originFromTileEl(tileRef.current),
      onImpact: () => {
        setAmount((a) => Number((a + 0.35).toFixed(2)))
        setPulse(true)
        window.setTimeout(() => setPulse(false), 260)
      },
    })
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-6 rounded-2xl border border-border bg-card p-5">
        <div ref={tileRef} className="pointer-events-none w-[124px] shrink-0">
          {game ? <CasinoGameTile game={game} hideTitle className="!h-[168px] !w-[124px]" /> : null}
        </div>
        <div className="flex flex-col items-center gap-2 text-center">
          {/* The flight targets [data-shell-vip] — the header crown on the site, this one here. */}
          <span data-shell-vip="" className={cn('inline-flex rounded-full bg-secondary p-3 transition-transform duration-200', pulse ? 'scale-125' : 'scale-100')}>
            <VipProgressCrown tone="bronze" size={40} />
          </span>
          <span className="text-xs text-muted-foreground">Rakeback</span>
          <span className="text-lg font-bold tabular-nums">${amount.toFixed(2)}</span>
        </div>
      </div>
      <Launcher note="Same function the site runs when you close a game (flyRakebackCoinsToVip)." buttons={[{ label: 'Close the game', onClick: play, primary: true }]} />
    </div>
  )
}

function ConfettiLauncher() {
  return (
    <Launcher
      note="canvas-confetti over the whole screen — the join “You’re in” burst and the VIP claim burst from the button you tap."
      buttons={[
        { label: 'Join welcome', onClick: () => fireJoinWelcomeConfetti(), primary: true },
        { label: 'Claim (from this button)', onClick: (el) => celebrateVipClaim(el) },
      ]}
    />
  )
}

function ClaimToastLauncher() {
  return <Launcher note="The toast after a VIP reward lands." buttons={[{ label: 'Claim $5.00', onClick: () => flashVipClaimToast(5), primary: true }]} />
}

function FullPageLoaderLauncher() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Launcher
        note="Covers the page while a route boots; closes itself here after 2.5s."
        buttons={[
          {
            label: 'Show for 2.5s',
            primary: true,
            onClick: () => {
              setOpen(true)
              window.setTimeout(() => setOpen(false), 2500)
            },
          },
        ]}
      />
      <FullPageLoader open={open} />
    </>
  )
}

function LoaderStage() {
  return (
    <div className="flex min-h-[220px] items-center justify-center rounded-2xl bg-background">
      <BetOnlineLoader width={260} />
    </div>
  )
}

// ─── Groups ────────────────────────────────────────────────────

export const V1_GROUPS = [
  'Overlays & modals',
  'Motion & celebrations',
  'Loaders',
  'Shell navigation',
  'Docks',
  'Promo & banners',
  'Casino',
  'Rewards',
  'Account',
  'Pages',
  'Actions',
  'Inputs',
  'System states',
  'Data display',
  'Navigation atoms',
  'Utilities',
  'Foundations',
  'Others',
] as const

/** Gallery story → V1 group. Shell stories split into navigation and docks; atoms keep their family. */
function groupFor(story: LumenStory): string {
  if (story.id === 'shell-mobile-dock') return 'Docks'
  if (story.id.startsWith('shell-')) return 'Shell navigation'
  if (story.id === 'sheets-primitive' || story.id === 'drawer-primitive') return 'Overlays & modals'
  if (story.id === 'util-spinner' || story.id === 'util-skeleton') return 'Loaders'
  if (story.id.startsWith('motion-')) return 'Motion & celebrations'
  if (story.id === 'icons-shell-full') return 'Foundations'
  const map: Record<string, string> = {
    'System States': 'System states',
    'Data Display': 'Data display',
    Navigation: 'Navigation atoms',
    'Sheets & drawers': 'Overlays & modals',
    Motion: 'Motion & celebrations',
    Shell: 'Shell navigation',
  }
  return map[story.group] ?? story.group
}

/* Replaced by finer elements below. */
const SKIP = new Set(['sheets-live', 'motion-confetti'])

const el = (id: string, group: string, preview: Preview, demoHref?: string): LibElement => ({
  id: `v1-${id}`,
  version: 'v1',
  group,
  preview,
  demoHref,
  changes: [],
})

const launcher = (render: () => ReactNode): Pick<Preview, 'render' | 'overlay'> => ({ render, overlay: true })

const SITE_ELEMENTS: LibElement[] = [
  el('cashier', 'Overlays & modals', {
    name: 'Cashier',
    file: 'components/site/cashier-sheet.tsx',
    note: 'The wallet: deposit, withdraw, crypto and card, the welcome offer.',
    code: `const { setCashierOpen } = useShell()\nsetCashierOpen(true)`,
    ...launcher(() => <CashierLauncher />),
  }, '/'),
  el('auth', 'Overlays & modals', {
    name: 'Join and log in',
    file: 'components/site/auth-modal.tsx',
    note: 'Auth modal with its steps.',
    code: `const { openAuth } = useShell()\nopenAuth('join') // or 'login'`,
    ...launcher(() => <AuthLauncher />),
  }, '/'),
  el('vip-hub', 'Overlays & modals', {
    name: 'VIP Hub',
    file: 'components/site/vip-hub-sheet.tsx',
    note: 'VIP sheet: tier, progress, rewards.',
    code: `const { setVipHubOpen } = useShell()\nsetVipHubOpen(true)`,
    ...launcher(() => <SheetLauncher which="vip" />),
  }, '/casino'),
  el('daily-spin', 'Overlays & modals', {
    name: 'Daily Spin',
    file: 'components/lumen/daily-spin-modal.tsx',
    note: 'Prize wheel modal.',
    code: `const { openDailySpin } = useShell()\nopenDailySpin()`,
    ...launcher(() => <SheetLauncher which="spin" />),
  }, '/'),
  el('notifications', 'Overlays & modals', {
    name: 'Notifications',
    file: 'components/site/notifications-sheet.tsx',
    note: 'Inbox sheet.',
    code: `const { setNotificationsOpen } = useShell()\nsetNotificationsOpen(true)`,
    ...launcher(() => <SheetLauncher which="notifications" />),
  }, '/'),
  el('balance-sheet', 'Overlays & modals', {
    name: 'Balance sheet (UBC)',
    file: 'components/site/shell-ubc.tsx',
    note: 'Opens from the header balance.',
    code: `const { setDrawerOpen } = useShell()\nsetDrawerOpen(true)`,
    ...launcher(() => <SheetLauncher which="ubc" />),
  }, '/'),
  el('profile-gate', 'Overlays & modals', {
    name: 'Profile gate',
    file: 'components/site/profile-gate-modal.tsx',
    note: 'Collects the missing profile step before betting.',
    code: `const { openProfileGate } = useShell()\nopenProfileGate('sports-name')`,
    ...launcher(() => <ProfileGateLauncher />),
  }, '/sports'),
  el('intercom-links', 'Overlays & modals', {
    name: 'Intercom · Design library links',
    file: 'components/site/intercom-fab.tsx',
    note: 'In Intercom’s Home tab, under Site version: Changelog and Journey maps.',
    code: `<IntercomDesignLinks onNavigate={() => setIntercomOpen(false)} />`,
    render: () => (
      <div className="flex w-[360px] max-w-full flex-col gap-2 rounded-2xl bg-white p-4 text-zinc-900 shadow-lg">
        <p className="text-xs font-semibold uppercase tracking-wide text-zinc-400">Design library</p>
        <IntercomDesignLinks />
      </div>
    ),
  }, '/'),
  el('rakeback-coins', 'Motion & celebrations', {
    name: 'Game close → coins into VIP',
    file: 'lib/lumen/vip-celebrate.ts',
    note: 'After a casino session, rakeback coins arc from the game tile into the VIP crown; the crown shakes as they land.',
    code: `import { flyRakebackCoinsToVip, originFromTileEl } from '@/lib/lumen/vip-celebrate'\n\nflyRakebackCoinsToVip({ origin: originFromTileEl(tileEl), onImpact: bumpRakeback })`,
    render: () => <RakebackStage />,
  }, '/casino'),
  el('claim-confetti', 'Motion & celebrations', {
    name: 'Claim confetti',
    file: 'lib/lumen/vip-celebrate.ts',
    note: 'Join welcome and VIP claim celebrations.',
    code: `import { celebrateVipClaim, fireJoinWelcomeConfetti } from '@/lib/lumen/vip-celebrate'\n\nfireJoinWelcomeConfetti()\ncelebrateVipClaim(buttonEl)`,
    ...launcher(() => <ConfettiLauncher />),
  }, '/'),
  el('claim-toast', 'Motion & celebrations', {
    name: 'VIP claim toast',
    file: 'components/lumen/vip-claim-toast.tsx',
    note: 'Toast after a reward is claimed.',
    code: `import { flashVipClaimToast } from '@/components/lumen/vip-claim-toast'\n\nflashVipClaimToast(5)`,
    ...launcher(() => <ClaimToastLauncher />),
  }, '/'),
  el('logo-loader', 'Loaders', {
    name: 'Logo loader',
    file: 'components/site/betonline-loader.tsx',
    note: 'The full-logo loader the site boots with.',
    code: `<BetOnlineLoader width={320} />`,
    render: () => <LoaderStage />,
  }, '/'),
  el('full-page-loader', 'Loaders', {
    name: 'Full-page loader',
    file: 'components/site/full-page-loader.tsx',
    note: 'Covers the page while a route loads.',
    code: `<FullPageLoader open={loading} />`,
    ...launcher(() => <FullPageLoaderLauncher />),
  }),
  el('casino-skeletons', 'Loaders', {
    name: 'Casino skeletons',
    file: 'components/lumen/casino-lobby-skeleton.tsx',
    note: 'What each casino page shows while it loads.',
    code: `casinoSkeletonForPath('/casino')\n<CasinoLiveSkeleton />\n<CasinoJackpotsSkeleton />`,
    variants: [
      { label: 'Lobby', render: () => <>{casinoSkeletonForPath('/casino')}</> },
      { label: 'Live casino', render: () => <CasinoLiveSkeleton /> },
      { label: 'Jackpots', render: () => <CasinoJackpotsSkeleton /> },
    ],
  }, '/casino'),
]

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

const STORY_ELEMENTS: LibElement[] = LUMEN_STORIES.filter((s) => !SKIP.has(s.id)).map((s) =>
  el(
    slug(s.id),
    groupFor(s),
    { name: s.title, file: s.importPath, note: s.description ?? '', render: s.render, code: s.code },
    s.demoHref,
  ),
)

export const V1_ELEMENTS: LibElement[] = [...SITE_ELEMENTS, ...STORY_ELEMENTS]
