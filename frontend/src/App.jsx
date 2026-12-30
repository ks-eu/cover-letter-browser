import Profiles from './Profiles'
import React, { useState } from 'react'

export default function App() {
  const [page, setPage] = useState('Profiles')
  const [profiles, setProfiles] = useState([])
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
      <div hidden={page !== "Profiles"}><Profiles profiles={profiles} setProfiles={setProfiles} /></div>
    </main>
  </>
}
