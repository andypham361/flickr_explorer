import { useState } from 'react'
import type { FormEvent } from 'react'

interface SearchFormProps {
  onSearch: (term: string) => void
}

export function SearchForm({ onSearch }: SearchFormProps) {
  const [term, setTerm] = useState('')

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    onSearch(term)
  }

  return (
    <form className="search-form" onSubmit={handleSubmit}>
      <label className="search-form__label" htmlFor="search-input">
        Search Flickr photos
      </label>
      <div className="search-form__row">
        <input
          id="search-input"
          type="search"
          className="search-form__input"
          placeholder="e.g. flowers"
          value={term}
          onChange={(event) => setTerm(event.target.value)}
        />
        <button type="submit" className="search-form__submit">
          Search
        </button>
      </div>
    </form>
  )
}
