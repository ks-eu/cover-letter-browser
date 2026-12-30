import Builder from './Builder'
import Profiles from './Profiles'
import React, { useState, useEffect } from 'react'

const key = 'cover-letter-builder:v1'
function load() {
  return JSON.parse(localStorage.getItem(key)) || {profiles: []}
}

export default function App() {
  const [initial] = useState(load)
  const [page, setPage] = useState(initial.page || 'Profiles')
  const [letters, setLetters] = useState(initial.letters || [])
  const [active, select] = useState(initial.active || null)
  const [profiles, setProfiles] = useState(initial.profiles)
  useEffect(() => {
    localStorage.setItem(key, JSON.stringify({profiles, page, letters, active}))
  }, [profiles, page, letters, active])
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
      <div hidden={page === "Profiles"}><Builder {...{profiles, letters, setLetters, active, select}} /></div>
      <div hidden={page !== "Profiles"}><Profiles profiles={profiles} setProfiles={setProfiles} /></div>
    </main>
  </>
}
