import { render, screen } from '@testing-library/react'
import { RecordFields, Status } from './shared'

it('distinguishes a zero observation from missing data and unverified from verified status', () => {
  const { container } = render(<><RecordFields fields={{ Patrons: 0, Source: '' }} /><Status value="Unverified" /><Status value="Not eligible" /><Status value="Verified" /></>)
  expect(screen.getByText('0')).toBeInTheDocument()
  expect(screen.getByText('Not recorded')).toBeInTheDocument()
  expect(container.querySelectorAll('.positive')).toHaveLength(1)
  expect(container.querySelector('.positive')).toHaveTextContent('Verified')
})
