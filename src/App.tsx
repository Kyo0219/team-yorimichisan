import { useEffect, useState } from 'react'
import { ArrowUp, Bookmark, CircleHelp, Compass, House, Stamp } from 'lucide-react'
import { APP_NAME, TEAM_NAME } from './config'
import { routeKey, sample } from './lib/route'
import { TripContext, useTripState } from './useTrip'
import { Welcome } from './components/Welcome'
import { Roulette } from './components/Roulette'
import { Explore, Saved } from './components/Explore'
import { Record } from './components/Record'
import { About, Credits } from './components/About'
import { RouteDialog } from './components/Route'
import { SpotDetail } from './components/SpotDetail'

const navigation = [
  { id: 'home', name: 'ホーム', icon: House },
  { id: 'search', name: 'さがす', icon: Compass },
  { id: 'saved', name: '行きたい', icon: Bookmark },
  { id: 'record', name: 'きろく', icon: Stamp },
] as const

export default function App() {
  const trip = useTripState()
  const [showTop, setShowTop] = useState(false)
  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 700)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  const { book, unavailable, page, navigate, show, overlay, toast } = trip
  const route = book.route
  const key = routeKey(route ?? sample)
  return (
    <TripContext.Provider value={trip}>
      <header className="topbar">
        <div className="wrap topbar-inner">
          <button className="brand" aria-label={`${APP_NAME} ホーム`} onClick={() => navigate('home')}>
            <img width="40" height="40" src={`${import.meta.env.BASE_URL}train.svg`} alt="" />{APP_NAME}
          </button>
          <nav className="navigation" aria-label="メインメニュー">
            {navigation.map(({ id, name, icon: Icon }) => (
              <a href={`#${id}`} key={id} aria-current={page === id ? 'page' : undefined}
                onClick={e => { e.preventDefault(); navigate(id) }}><Icon />{name}</a>
            ))}
          </nav>
          <button className="help-button" onClick={() => show('help')}><CircleHelp />使い方</button>
        </div>
      </header>
      <main className="wrap">
        {unavailable && <p role="alert" className="warning">このブラウザでは記録を保存できません。再読み込みで変更が消える場合があります。</p>}
        {route && <Roulette key={`${key}:${trip.date}`} />}
        {page === 'home' && !route && <Welcome />}
        {page === 'search' && <Explore key={key} />}
        {page === 'saved' && <Saved />}
        {page === 'record' && <Record />}
      </main>
      <footer className="wrap footer">
        <span>制作　{TEAM_NAME}</span>
        <button onClick={() => show('credits')}>出典とクレジット</button>
      </footer>
      {(overlay === 'route' || overlay === 'lines') && <RouteDialog startWithList={overlay === 'lines'} />}
      {overlay === 'help' && <About />}
      {overlay === 'credits' && <Credits />}
      {overlay && typeof overlay === 'object' && <SpotDetail spot={overlay} />}
      {!overlay && toast && <div className="toast" role="status">{toast.text}</div>}
      {!overlay && showTop && (page === 'search' || page === 'saved') && (
        <button className="back-to-top" aria-label="ページの先頭へ戻る"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}><ArrowUp />トップへ</button>
      )}
    </TripContext.Provider>
  )
}
