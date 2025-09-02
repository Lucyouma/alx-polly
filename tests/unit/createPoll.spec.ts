import { describe, it, expect, vi, beforeEach } from 'vitest'
import { createPoll } from '@/lib/polls/createPoll'

// Mock Supabase client
vi.mock('@/utils/supabase/client', () => ({
  supabase: {
    from: vi.fn().mockReturnThis(),
    insert: vi.fn().mockReturnThis(),
    select: vi.fn().mockReturnThis(),
  },
}))

describe('createPoll', () => {
  const mockPollData = {
    question: 'What is your favorite color?',
    options: ['Red', 'Blue', 'Green'],
    created_by: 'user-123',
  }

  const mockSupabase = {
    from: vi.fn().mockReturnThis(),
    insert: vi.fn().mockReturnThis(),
    select: vi.fn().mockReturnThis(),
  }

  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should successfully create a poll with valid data', async () => {
    // Mock successful poll creation
    mockSupabase.insert.mockReturnThis()
    mockSupabase.select.mockResolvedValue({
      data: [{ id: 'poll-123', ...mockPollData }],
      error: null,
    })

    const result = await createPoll(mockPollData)

    expect(mockSupabase.from).toHaveBeenCalledWith('polls')
    expect(mockSupabase.insert).toHaveBeenCalledWith({
      question: mockPollData.question,
      created_by: mockPollData.created_by,
    })
    expect(result.data).toHaveProperty('id', 'poll-123')
    expect(result.error).toBeNull()
  })

  it('should reject polls with missing required fields', async () => {
    // Test missing question
    const invalidData = { 
      options: ['Red', 'Blue'], 
      created_by: 'user-123' 
    }
    
    // @ts-ignore - intentionally passing invalid data for test
    const result = await createPoll(invalidData)
    
    expect(result.data).toBeNull()
    expect(result.error).toEqual(expect.objectContaining({
      message: expect.stringContaining('question is required')
    }))
    
    // Verify Supabase was never called
    expect(mockSupabase.from).not.toHaveBeenCalled()
  })

  it('should reject polls with fewer than 2 options', async () => {
    const invalidData = {
      question: 'Invalid poll',
      options: ['Only one option'],
      created_by: 'user-123',
    }
    
    const result = await createPoll(invalidData)
    
    expect(result.data).toBeNull()
    expect(result.error).toEqual(expect.objectContaining({
      message: expect.stringContaining('at least 2 options')
    }))
    
    // Verify Supabase was never called
    expect(mockSupabase.from).not.toHaveBeenCalled()
  })

  it('should handle database errors gracefully', async () => {
    // Mock a database error
    mockSupabase.insert.mockReturnThis()
    mockSupabase.select.mockResolvedValue({
      data: null,
      error: { message: 'Database connection error' },
    })

    const result = await createPoll(mockPollData)

    expect(result.data).toBeNull()
    expect(result.error).toEqual(expect.objectContaining({
      message: 'Database connection error'
    }))
  })
})