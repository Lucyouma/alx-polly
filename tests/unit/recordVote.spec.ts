import { describe, it, expect, vi, beforeEach } from 'vitest'
import { recordVote } from '@/lib/polls/recordVote'

// Mock Supabase client
vi.mock('@/utils/supabase/client', () => ({
  supabase: {
    from: vi.fn().mockReturnThis(),
    insert: vi.fn().mockReturnThis(),
    select: vi.fn().mockReturnThis(),
    eq: vi.fn().mockReturnThis(),
    single: vi.fn().mockReturnThis(),
  },
}))

describe('recordVote', () => {
  const mockVoteData = {
    poll_id: 'poll-123',
    option_id: 'option-456',
    voter_id: 'user-789',
  }

  const mockSupabase = {
    from: vi.fn().mockReturnThis(),
    insert: vi.fn().mockReturnThis(),
    select: vi.fn().mockReturnThis(),
    eq: vi.fn().mockReturnThis(),
    single: vi.fn().mockReturnThis(),
  }

  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should successfully record a vote with valid data', async () => {
    // Mock successful vote recording
    mockSupabase.insert.mockReturnThis()
    mockSupabase.select.mockResolvedValue({
      data: { id: 'vote-123', ...mockVoteData },
      error: null,
    })

    // Mock that the option exists in the poll
    mockSupabase.single.mockResolvedValue({
      data: { id: 'option-456', poll_id: 'poll-123' },
      error: null,
    })

    const result = await recordVote(mockVoteData)

    expect(mockSupabase.from).toHaveBeenCalledWith('poll_options')
    expect(mockSupabase.eq).toHaveBeenCalledWith('id', 'option-456')
    
    // Second call to check for existing votes
    expect(mockSupabase.from).toHaveBeenCalledWith('votes')
    
    // Third call to insert the vote
    expect(mockSupabase.from).toHaveBeenCalledWith('votes')
    expect(mockSupabase.insert).toHaveBeenCalledWith(mockVoteData)
    
    expect(result.data).toHaveProperty('id', 'vote-123')
    expect(result.error).toBeNull()
  })

  it('should prevent duplicate votes from the same user', async () => {
    // Mock that user has already voted
    mockSupabase.select.mockResolvedValue({
      data: [{ id: 'existing-vote' }],
      error: null,
    })

    const result = await recordVote(mockVoteData)

    expect(result.data).toBeNull()
    expect(result.error).toEqual(expect.objectContaining({
      message: expect.stringContaining('already voted')
    }))
    
    // Verify vote insertion was never called
    expect(mockSupabase.insert).not.toHaveBeenCalled()
  })

  it('should reject votes for non-existent options', async () => {
    // Mock that the option doesn't exist
    mockSupabase.single.mockResolvedValue({
      data: null,
      error: { message: 'Option not found' },
    })

    const result = await recordVote(mockVoteData)

    expect(result.data).toBeNull()
    expect(result.error).toEqual(expect.objectContaining({
      message: expect.stringContaining('Option not found')
    }))
    
    // Verify vote insertion was never called
    expect(mockSupabase.insert).not.toHaveBeenCalled()
  })

  it('should validate required fields', async () => {
    // Missing poll_id
    const invalidData = { 
      option_id: 'option-456', 
      voter_id: 'user-789' 
    }
    
    // @ts-ignore - intentionally passing invalid data for test
    const result = await recordVote(invalidData)
    
    expect(result.data).toBeNull()
    expect(result.error).toEqual(expect.objectContaining({
      message: expect.stringContaining('poll_id is required')
    }))
    
    // Verify Supabase was never called
    expect(mockSupabase.from).not.toHaveBeenCalled()
  })
})