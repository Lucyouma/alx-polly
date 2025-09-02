import { describe, it, expect, vi, beforeEach } from 'vitest'
import { NextRequest } from 'next/server'
import { GET, POST } from '@/app/api/polls/[id]/route'

// Mock Supabase client
vi.mock('@/utils/supabase/server', () => ({
  createClient: vi.fn(() => ({
    from: vi.fn().mockReturnThis(),
    select: vi.fn().mockReturnThis(),
    eq: vi.fn().mockReturnThis(),
    insert: vi.fn().mockReturnThis(),
    single: vi.fn().mockReturnThis(),
  })),
}))

// Mock Next.js cookies
vi.mock('next/headers', () => ({
  cookies: vi.fn(() => ({
    get: vi.fn(),
  })),
}))

describe('Poll API Route', () => {
  const mockPoll = {
    id: 'poll-123',
    question: 'What is your favorite color?',
    options: [
      { id: 'option-1', text: 'Red' },
      { id: 'option-2', text: 'Blue' },
    ],
    created_by: 'user-123',
    created_at: '2023-01-01T00:00:00Z',
  }

  const mockSupabase = {
    from: vi.fn().mockReturnThis(),
    select: vi.fn().mockReturnThis(),
    eq: vi.fn().mockReturnThis(),
    insert: vi.fn().mockReturnThis(),
    single: vi.fn().mockReturnThis(),
  }

  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('GET handler', () => {
    it('should return poll data for valid poll ID', async () => {
      // Mock successful poll fetch
      mockSupabase.single.mockResolvedValue({
        data: mockPoll,
        error: null,
      })

      // Create mock request with params
      const request = new NextRequest('http://localhost:3000/api/polls/poll-123')
      const context = { params: { id: 'poll-123' } }

      const response = await GET(request, context)
      const responseData = await response.json()

      expect(response.status).toBe(200)
      expect(responseData).toEqual(mockPoll)
      expect(mockSupabase.from).toHaveBeenCalledWith('polls')
      expect(mockSupabase.eq).toHaveBeenCalledWith('id', 'poll-123')
    })

    it('should return 404 for non-existent poll', async () => {
      // Mock poll not found
      mockSupabase.single.mockResolvedValue({
        data: null,
        error: { message: 'Poll not found' },
      })

      const request = new NextRequest('http://localhost:3000/api/polls/non-existent')
      const context = { params: { id: 'non-existent' } }

      const response = await GET(request, context)

      expect(response.status).toBe(404)
      const responseData = await response.json()
      expect(responseData).toHaveProperty('error', 'Poll not found')
    })

    it('should handle server errors gracefully', async () => {
      // Mock server error
      mockSupabase.single.mockRejectedValue(new Error('Database connection failed'))

      const request = new NextRequest('http://localhost:3000/api/polls/poll-123')
      const context = { params: { id: 'poll-123' } }

      const response = await GET(request, context)

      expect(response.status).toBe(500)
      const responseData = await response.json()
      expect(responseData).toHaveProperty('error')
    })
  })

  describe('POST handler (for voting)', () => {
    it('should record a vote successfully', async () => {
      // Mock authentication check
      mockSupabase.from.mockImplementation((table) => {
        if (table === 'users') {
          return {
            select: vi.fn().mockReturnThis(),
            eq: vi.fn().mockResolvedValue({
              data: { id: 'user-123' },
              error: null,
            }),
          }
        }
        return mockSupabase
      })

      // Mock successful vote recording
      mockSupabase.insert.mockReturnThis()
      mockSupabase.select.mockResolvedValue({
        data: { id: 'vote-123', poll_id: 'poll-123', option_id: 'option-1' },
        error: null,
      })

      const request = new NextRequest(
        'http://localhost:3000/api/polls/poll-123',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ option_id: 'option-1' }),
        }
      )
      const context = { params: { id: 'poll-123' } }

      const response = await POST(request, context)
      const responseData = await response.json()

      expect(response.status).toBe(201)
      expect(responseData).toHaveProperty('id', 'vote-123')
      expect(mockSupabase.from).toHaveBeenCalledWith('votes')
      expect(mockSupabase.insert).toHaveBeenCalledWith(expect.objectContaining({
        poll_id: 'poll-123',
        option_id: 'option-1',
      }))
    })

    it('should reject votes without authentication', async () => {
      // Mock missing authentication
      mockSupabase.from.mockImplementation((table) => {
        if (table === 'users') {
          return {
            select: vi.fn().mockReturnThis(),
            eq: vi.fn().mockResolvedValue({
              data: null,
              error: { message: 'Not authenticated' },
            }),
          }
        }
        return mockSupabase
      })

      const request = new NextRequest(
        'http://localhost:3000/api/polls/poll-123',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ option_id: 'option-1' }),
        }
      )
      const context = { params: { id: 'poll-123' } }

      const response = await POST(request, context)

      expect(response.status).toBe(401)
      const responseData = await response.json()
      expect(responseData).toHaveProperty('error', 'Authentication required')
    })

    it('should validate required fields in request body', async () => {
      // Mock authentication check
      mockSupabase.from.mockImplementation((table) => {
        if (table === 'users') {
          return {
            select: vi.fn().mockReturnThis(),
            eq: vi.fn().mockResolvedValue({
              data: { id: 'user-123' },
              error: null,
            }),
          }
        }
        return mockSupabase
      })

      // Missing option_id in request body
      const request = new NextRequest(
        'http://localhost:3000/api/polls/poll-123',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({}),
        }
      )
      const context = { params: { id: 'poll-123' } }

      const response = await POST(request, context)

      expect(response.status).toBe(400)
      const responseData = await response.json()
      expect(responseData).toHaveProperty('error', 'option_id is required')
    })
  })
})