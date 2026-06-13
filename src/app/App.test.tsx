import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { clearAllData } from '../storage/database'
import { App } from './App'

describe('App', () => {
  beforeEach(clearAllData)

  it('加载首页并进入课程', async () => {
    render(<App />)
    await waitFor(() => expect(screen.getByText('小小画家')).toBeInTheDocument())
    await userEvent.click(screen.getByRole('button', { name: '开始小太阳' }))
    expect(await screen.findByText('第 1 / 4 步')).toBeInTheDocument()
  })
})
