import '@testing-library/jest-dom/vitest'
import { afterEach } from 'vitest'
import { cleanup } from '@testing-library/react'

// RTL only auto-cleans when test globals exist; we import explicitly instead.
afterEach(cleanup)
