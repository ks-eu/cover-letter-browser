import React from 'react'
import { afterEach, expect, test } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import App from './App'

afterEach(() => {
  cleanup()
  localStorage.clear()
})
const click = name => fireEvent.click(screen.getByRole('button', {name}))
const heading = name => screen.getByRole('heading', {name})

test('switch workspaces', () => {
  render(<App />)
  heading('Profiles')
  click('Cover Letter Builder')
  heading('Cover Letter Builder')
  click('Profiles')
  heading('Profiles')
})
