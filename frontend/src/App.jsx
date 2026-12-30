import React, { useState } from 'react'

export default function App() {
  const [page, setPage] = useState('Profiles')
  return <>
    <header>
      <strong>Cover Letter Builder</strong>
      <nav aria-label="Workspace">
        {['Profiles', 'Cover Letter Builder'].map(name =>
          <button key={name} aria-pressed={page === name} onClick={() => setPage(name)}>{name}</button>)}
      </nav>
    </header>
    <main>
      <h1>{page}</h1>
    </main>
  </>
}
