import { useState } from 'react'
import styles from './demo-collection.module.css'
import { demoGames, statuses, type GameStatus } from './demo-games'

const pageSize = 24

export function DemoCollection() {
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState<GameStatus | 'Todos'>('Todos')
  const [limit, setLimit] = useState(pageSize)
  const term = query.trim().toLocaleLowerCase('pt-BR')
  const filtered = demoGames.filter((game) =>
    (status === 'Todos' || game.status === status) &&
    (!term || `${game.title} ${game.platform} ${game.format}`.toLocaleLowerCase('pt-BR').includes(term)),
  )
  const stats = [
    { label: 'Jogos no catálogo', value: demoGames.length },
    { label: 'Na coleção', value: demoGames.filter((g) => g.status !== 'Na wishlist').length },
    { label: 'Jogando', value: demoGames.filter((g) => g.status === 'Jogando').length },
    { label: 'Zerados', value: demoGames.filter((g) => g.status === 'Zerado').length },
    { label: 'Na wishlist', value: demoGames.filter((g) => g.status === 'Na wishlist').length },
  ]

  return (
    <section className={styles.collection} aria-labelledby="demo-collection-title">
      <header className={styles.heading}>
        <div>
          <p className="eyebrow">Biblioteca</p>
          <h2 id="demo-collection-title">Minha coleção</h2>
        </div>
        <span className={styles.demo}>Dados de demonstração</span>
      </header>
      <dl className={styles.stats}>
        {stats.map((item) => (
          <div key={item.label}><dt>{item.label}</dt><dd>{item.value}</dd></div>
        ))}
      </dl>
      <div className={styles.filters}>
        <label>Buscar jogo ou plataforma
          <input type="search" value={query} placeholder="Ex.: Hades ou Nintendo" onChange={(event) => {
            setQuery(event.target.value)
            setLimit(pageSize)
          }} />
        </label>
        <label>Status
          <select value={status} onChange={(event) => {
            setStatus(event.target.value as GameStatus | 'Todos')
            setLimit(pageSize)
          }}>
            <option>Todos</option>
            {statuses.map((item) => <option key={item}>{item}</option>)}
          </select>
        </label>
      </div>
      <p className={styles.count} role="status">
        Mostrando {Math.min(limit, filtered.length)} de {filtered.length} {filtered.length === 1 ? 'jogo' : 'jogos'}
      </p>
      {filtered.length === 0 && <p>Nenhum jogo encontrado com esses filtros.</p>}
      <ul className={styles.list}>
        {filtered.slice(0, limit).map((game) => (
          <li className={styles.item} key={game.id}>
            <div><strong>{game.title}</strong><p>{game.platform} · {game.format}</p></div>
            <span className={styles.status} data-tone={statuses.indexOf(game.status)}>{game.status}</span>
          </li>
        ))}
      </ul>
      {limit < filtered.length && (
        <button className={`secondary ${styles.more}`} type="button" onClick={() => setLimit((value) => value + pageSize)}>
          Mostrar mais jogos
        </button>
      )}
    </section>
  )
}
