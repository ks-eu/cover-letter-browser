import Builder from './Builder'
import Profiles from './Profiles'
import React, { useState, useEffect } from 'react'

const key = 'cover-letter-builder:v1'
function load() {
  const empty = {profiles: []}
  try {
    const raw = localStorage.getItem(key)
    if (raw === null) return empty
    const data = JSON.parse(raw)
    const strings = item => item && typeof item.id === 'string' &&
      Object.values(item).every(v => typeof v === 'string')
    const profile = p => strings(p) && p.label && p.name && p.background && p.closing
    if (['Profiles','Cover Letter Builder'].includes(data.page) &&
      Array.isArray(data.profiles) && data.profiles.every(profile) &&
      Array.isArray(data.letters) && data.letters.every(({profile:p,...rest}) => profile(p) && strings(rest)) &&
      (data.active === null || data.letters.some(l => l.id === data.active))) return data
  } catch {
    // Keep unreadable storage intact.
  }
  return {...empty, unreadable:true}
}

export default function App() {
  const [initial] = useState(load)
  const [page, setPage] = useState(initial.page || 'Profiles')
  const [letters, setLetters] = useState(initial.letters || [])
  const [active, select] = useState(initial.active || null)
  const [profiles, setProfiles] = useState(initial.profiles)
  const [saved, setSaved] = useState(!initial.unreadable)
  useEffect(() => {
    if (initial.unreadable) return
    try {
      localStorage.setItem(key, JSON.stringify({profiles, page, letters, active}))
      setSaved(true)
    } catch {
      setSaved(false)
    }
  }, [initial, profiles, page, letters, active])
  return <>
    <header>
      <strong>Cover Letter Builder</strong>
      <nav aria-label="Workspace">
        {['Profiles', 'Cover Letter Builder'].map(name =>
          <button key={name} aria-pressed={page === name} onClick={() => setPage(name)}>{name}</button>)}
      </nav>
      {saved ? <small>Saved in this browser</small> : <small role="alert">Unable to save locally. Changes may be lost.</small>}
    </header>
    <main>
      <h1>{page}</h1>
      <div hidden={page === "Profiles"}><Builder {...{profiles, letters, setLetters, active, select}} /></div>
      <div hidden={page !== "Profiles"}><Profiles profiles={profiles} setProfiles={setProfiles} /></div>
    </main>
  </>
}
