// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { setLanguageForTests } from '../language'
import { LanguagePicker } from './LanguagePicker'

/* The language on Settings (LANG-3 in wiki/language.md). */

afterEach(() => {
  cleanup()
  setLanguageForTests('en')
})

function checked(name: string) {
  return (screen.getByRole('radio', { name }) as HTMLInputElement).checked
}

describe('LanguagePicker', () => {
  it('offers the device’s language, English and Ukrainian, with the current one chosen', () => {
    render(<LanguagePicker choice={null} onChange={vi.fn()} />)

    expect(screen.getByRole('radiogroup', { name: 'Language' })).not.toBeNull()
    expect(screen.getAllByRole('radio').map((radio) => radio.getAttribute('value'))).toEqual(['device', 'en', 'uk'])
    expect(checked('Device')).toBe(true)
    expect(checked('Українська')).toBe(false)
  })

  it('picks a language with a click', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<LanguagePicker choice="en" onChange={onChange} />)

    await user.click(screen.getByText('Українська'))

    expect(onChange).toHaveBeenCalledExactlyOnceWith('uk')
  })

  it('goes back to the device’s language', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<LanguagePicker choice="uk" onChange={onChange} />)

    await user.click(screen.getByText('Device'))

    expect(onChange).toHaveBeenCalledExactlyOnceWith(null)
  })

  it('is said in Ukrainian on a page drawn in it, each language still by its own name (LANG-1)', () => {
    setLanguageForTests('uk')
    render(<LanguagePicker choice="uk" onChange={vi.fn()} />)

    expect(screen.getByRole('radiogroup', { name: 'Мова' })).not.toBeNull()
    expect(checked('Українська')).toBe(true)
    expect(screen.getByText('Як на пристрої')).not.toBeNull()
    expect(screen.getByText('English')).not.toBeNull()
  })
})
