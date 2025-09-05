'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';

/**
 * Mock poll data for development and testing.
 * 
 * What: Provides sample poll data for the UI.
 * Why: Allows development of the UI without backend integration.
 */
const mockPolls = {
  '1': {
    id: '1',
    question: 'What is your favorite programming language?',
    options: [
      { id: '1', text: 'JavaScript' },
      { id: '2', text: 'Python' },
      { id: '3', text: 'TypeScript' },
      { id: '4', text: 'Rust' },
    ],
  },
  '2': {
    id: '2',
    question: 'Which frontend framework do you prefer?',
    options: [
      { id: '1', text: 'React' },
      { id: '2', text: 'Vue' },
      { id: '3', text: 'Angular' },
      { id: '4', text: 'Svelte' },
    ],
  },
};

/**
 * Poll detail page component that displays a poll and allows voting.
 * 
 * What: Renders a poll with options and handles the voting process.
 * Why: Provides the core voting functionality of the application.
 * Side Effects: Logs vote data to console (would send to API in production)
 * 
 * @returns {JSX.Element} The poll detail page component
 */
export default function PollDetail() {
  const { id } = useParams();
  const [selectedOption, setSelectedOption] = useState('');
  const [hasVoted, setHasVoted] = useState(false);
  
  // Get poll data based on ID from route params
  const pollId = Array.isArray(id) ? id[0] : id;
  const poll = mockPolls[pollId as string] || {
    id: '0',
    question: 'Poll not found',
    options: [],
  };

  /**
   * Handles option selection change.
   * 
   * @param {React.ChangeEvent<HTMLInputElement>} e - The change event
   */
  const handleOptionChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSelectedOption(e.target.value);
  };

  /**
   * Handles form submission for voting.
   * 
   * What: Processes the vote submission.
   * Why: Captures the user's vote and updates the UI.
   * Side Effects: 
   *   - Prevents submission if no option selected
   *   - Updates UI to show thank you message
   *   - Would send vote to backend in production
   * 
   * @param {React.FormEvent} e - The form event
   */
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Prevent submission if no option is selected
    if (!selectedOption) return;
    
    // Here you would normally send the vote to your backend
    console.log('Submitted vote:', {
      pollId: poll.id,
      optionId: selectedOption,
    });
    
    // Show thank you message
    setHasVoted(true);
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      <div className="bg-white shadow rounded-lg p-6">
        <h1 className="text-2xl font-bold mb-6">{poll.question}</h1>
        
        {hasVoted ? (
          // Thank you message after voting
          <div className="text-center py-8">
            <h2 className="text-xl font-semibold text-green-600 mb-2">Thank you for voting!</h2>
            <p className="text-gray-600">Your response has been recorded.</p>
          </div>
        ) : (
          // Voting form
          <form onSubmit={handleSubmit}>
            <div className="space-y-4 mb-6">
              {poll.options.map((option) => (
                <div key={option.id} className="flex items-center">
                  <input
                    type="radio"
                    id={`option-${option.id}`}
                    name="poll-option"
                    value={option.id}
                    checked={selectedOption === option.id}
                    onChange={handleOptionChange}
                    className="h-4 w-4 text-indigo-600 focus:ring-indigo-500"
                  />
                  <label htmlFor={`option-${option.id}`} className="ml-3 block text-gray-700">
                    {option.text}
                  </label>
                </div>
              ))}
            </div>
            
            <button
              type="submit"
              disabled={!selectedOption}
              className="w-full bg-indigo-600 text-white py-2 px-4 rounded-md hover:bg-indigo-700 disabled:bg-indigo-300 disabled:cursor-not-allowed"
            >
              Submit Vote
            </button>
          </form>
        )}
      </div>
    </div>
  );
}